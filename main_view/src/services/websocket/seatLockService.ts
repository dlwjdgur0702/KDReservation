// src/services/websocket/seatLockService.ts

import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import type { StompSubscription, Message } from "@stomp/stompjs";
import { useSeatSelectionStore } from "@/store/seatSelection";
import { useLoginStore } from "@/store/login";
// @ts-expect-error - .js file import
import { lockSeat as lock } from "../../apis/seat.js";
import { type Seat } from "@/store/index.js";

/**
 * 좌석 락 WebSocket 서비스 (STOMP)
 *
 * - 연결: ws://localhost:8080/ws
 * - 구독: /topic/stadium/{scheduleId}/section/{sectionId}
 * - 발행: /app/{userId}/schedules/{scheduleId}/sections/{sectionId}/lock/{seatId}
 */

export class SeatLockService {
    private client: Client | null = null;
    private connected = false;
    private currentScheduleId: number | null = null;
    private currentSectionId: number | null = null;
    private subscriptions: StompSubscription[] = [];

    /**
     * WebSocket 연결
     */
    connect(scheduleId: number) {
        if (this.connected && this.currentScheduleId === scheduleId) {
            console.log(
                "[SeatLockService] Already connected to schedule:",
                scheduleId,
            );
            return;
        }

        this.disconnect(); // 기존 연결 해제

        console.log("[SeatLockService] Connecting to schedule:", scheduleId);

        const socket = new SockJS("http://localhost:8080/ws");
        this.client = new Client({
            webSocketFactory: () => socket,
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
            debug: (str) => {
                if (str.includes(">>> SEND") || str.includes("<<< RECEIVE")) {
                    console.log("[STOMP]", str);
                }
            },
        });

        this.client.onConnect = () => {
            console.log("[SeatLockService] Connected to WebSocket");
            this.connected = true;
            this.currentScheduleId = scheduleId;
        };

        this.client.onDisconnect = () => {
            console.log("[SeatLockService] Disconnected from WebSocket");
            this.connected = false;
            this.currentScheduleId = null;
            this.currentSectionId = null;
            this.subscriptions = [];
        };

        this.client.onStompError = (frame) => {
            console.error("[SeatLockService] STOMP error:", frame);
            this.connected = false;
        };

        this.client.activate();
    }

    /**
     * 섹션 구독
     */
    subscribeSection(sectionId: number) {
        if (!this.connected || !this.client) {
            console.warn(
                "[SeatLockService] Not connected, cannot subscribe to section:",
                sectionId,
            );
            return;
        }

        // 이미 같은 섹션을 구독 중이면 무시
        if (this.currentSectionId === sectionId) {
            console.log(
                "[SeatLockService] Already subscribed to section:",
                sectionId,
            );
            return;
        }

        // 이전 구독 해제
        this.unsubscribeSection();

        const scheduleId = this.currentScheduleId;
        if (!scheduleId) {
            console.error("[SeatLockService] No schedule ID, cannot subscribe");
            return;
        }

        // 실시간 업데이트를 위한 topic 구독
        const topicSub = this.client.subscribe(
            `/topic/stadium/${scheduleId}/section/${sectionId}`,
            (message) => this.handleSeatUpdate(message),
        );
        this.subscriptions.push(topicSub);

        this.currentSectionId = sectionId;
        console.log(
            `[SeatLockService] Subscribed to /app & /topic/stadium/${scheduleId}/section/${sectionId}`,
        );
    }

    /**
     * 섹션 구독 해제
     */
    unsubscribeSection() {
        this.subscriptions.forEach((sub) => sub.unsubscribe());
        this.subscriptions = [];
        this.currentSectionId = null;
        console.log("[SeatLockService] Unsubscribed from section");
    }

    /**
     * WebSocket 연결 해제
     */
    disconnect() {
        this.unsubscribeSection();
        if (this.client) {
            console.log("[SeatLockService] Disconnecting...");
            this.client.deactivate();
            this.client = null;
            this.connected = false;
            this.currentScheduleId = null;
        }
    }

    /**
     * 좌석 락 업데이트 메시지 처리
     */
    private handleSeatUpdate(message: Message) {
        try {
            const data = JSON.parse(message.body);
            // 실시간 업데이트: 단일 객체
            const { scheduleId, sectionId, seatId, userId } = data;

            const currentUser = useLoginStore.getState();
            const currentUserId = currentUser.user?.id;

            if (
                this.currentScheduleId != scheduleId ||
                this.currentSectionId != sectionId ||
                userId === currentUserId
            ) {
                return;
            }

            console.log("[SeatLockService] Received seat update:", data);

            useSeatSelectionStore.getState().addLockedSeat(seatId);

            // 다른 사용자의 락인 경우
            // 선택된 좌석이 다른 사용자에 의해 락된 경우 제거
            const selectedSeats = useSeatSelectionStore.getState().selectedSeats;
            const lockedSeat = selectedSeats.find((s: import("@/store/dto/Seat").Seat) => s.id === seatId);

            if (lockedSeat) {
                console.log(
                    "[SeatLockService] Selected seat locked by another user:",
                    seatId,
                );
                useSeatSelectionStore.getState().removeSelectedSeat(seatId);
            }
        } catch (error) {
            console.error(
                "[SeatLockService] Error handling seat update:",
                error,
            );
        }
    }

    /**
     * 좌석 락 요청
     */
    lockSeat(
        seat: Seat,
        scheduleId: number,
        sectionId: number,
        seatId: number,
        userId: number,
    ): Promise<{ success: boolean; status: string }> {
        return new Promise((resolve, reject) => {
            if (!this.client || !this.connected) {
                const error = "WebSocket not connected";
                console.error("[SeatLockService] Lock failed:", error);
                useSeatSelectionStore.getState().setError("lock", error);
                reject(new Error(error));
                return;
            }

            console.log(
                `[SeatLockService] Locking seat: scheduleId=${scheduleId}, sectionId=${sectionId}, seatId=${seatId}, userId=${userId}`,
            );
            lock({ scheduleId, sectionId, seatId, userId })
                .then((data: string) => {
                    switch (data) {
                        case "LOCK":
                            this.client?.publish({
                                destination: `/app/${userId}/schedules/${scheduleId}/sections/${sectionId}/lock/${seatId}`,
                            });
                            resolve({ success: true, status: "LOCK" });
                            break;
                        case "LOCKED_BY_ANY":
                            resolve({ success: false, status: "LOCKED_BY_ANY" });
                            break;
                        case "LOCKED_BY_ME":
                            useSeatSelectionStore.getState().addSelectedSeat(seat);
                            resolve({ success: true, status: "LOCKED_BY_ME" });
                            break;
                        default:
                            resolve({ success: false, status: "UNKNOWN" });
                            break;
                    }
                })
                .catch((error: unknown) => {
                    console.error("[SeatLockService] Lock API error:", error);
                    resolve({ success: false, status: "ERROR" });
                });
        });
    }

    /**
     * 연결 상태 확인
     */
    isConnected(): boolean {
        return this.connected;
    }

    /**
     * 현재 연결된 스케줄 ID 확인
     */
    getCurrentScheduleId(): number | null {
        return this.currentScheduleId;
    }

    /**
     * 현재 구독된 섹션 ID 확인
     */
    getCurrentSectionId(): number | null {
        return this.currentSectionId;
    }
}

// 싱글톤 인스턴스
export const seatLockService = new SeatLockService();
