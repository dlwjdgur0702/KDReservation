// src/services/websocket/seatLockService.ts

import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import type { StompSubscription, Message } from "@stomp/stompjs";
import { toast } from "react-toastify";
import { useLoginStore } from "@/store/login";
// @ts-expect-error - .js file import
import { lockSeat as lock } from "../../apis/seat.js";
import { useSeatManagerStore, useSeatSectionStore, type Seat } from "@/store";

/**
 * 좌석 락 WebSocket 서비스 (STOMP)
 *
 * - 연결: ws://localhost:8080/ws
 * - 구독: /topic/stadium/{scheduleId}/section/{sectionId}
 * - 발행: /app/{userId}/schedules/{scheduleId}/sections/{sectionId}/lock/{seatId}
 */

interface SeatReservedMessage {
    scheduleId: number;
    sectionId: number;
    seatId: number;
    status: 'reserved';
}

export class SeatLockService {
    private client: Client | null = null;
    private connected = false;
    private currentScheduleId: number | null = null;
    private currentSectionId: number | null = null;
    private subscriptions: StompSubscription[] = [];
    private connectionStateListeners: ((connected: boolean) => void)[] = [];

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
            this.notifyConnectionStateListeners(true);
        };

        this.client.onDisconnect = () => {
            console.log("[SeatLockService] Disconnected from WebSocket");
            this.connected = false;
            this.currentScheduleId = null;
            this.currentSectionId = null;
            this.subscriptions = [];
            this.notifyConnectionStateListeners(false);
        };

        this.client.onStompError = (frame) => {
            console.error("[SeatLockService] STOMP error:", frame);
            this.connected = false;
            this.notifyConnectionStateListeners(false);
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
            const { scheduleId, sectionId, seatId, userId, status } = data;

            // 결제 완료 메시지 처리
            if (status === 'reserved' && seatId) {
                this.handleReservedMessage(data);
                return;
            }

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
            useSeatManagerStore.getState().setLockSeats(new Set([seatId]))

            // !!!!!!!!!!! Deprecated !!!!!!!!!!!!
            // useSeatSelectionStore.getState().addLockedSeat(seatId);

            // 다른 사용자의 락인 경우
            // 선택된 좌석이 다른 사용자에 의해 락된 경우 제거
            // const selectedSeats = useSeatSelectionStore.getState().selectedSeats;
            // const lockedSeat = selectedSeats.find((s: import("@/store/dto/Seat").Seat) => s.id === seatId);

            // if (lockedSeat) {
            //     console.log(
            //         "[SeatLockService] Selected seat locked by another user:",
            //         seatId,
            //     );
            //     useSeatSelectionStore.getState().removeSelectedSeat(seatId);
            // }
        } catch (error) {
            console.error(
                "[SeatLockService] Error handling seat update:",
                error,
            );
        }
    }

    /**
     * 좌석 예매 완료 메시지 처리
     */
    private handleReservedMessage(message: SeatReservedMessage) {
        const { seatId, scheduleId, sectionId } = message;

        console.log('[WebSocket] Received seat reserved:', message);

        // 현재 보고 있는 섹션과 같은 섹션인 경우에만 처리
        const currentSection = useSeatSectionStore.getState().section;
        if (currentSection?.id !== sectionId) {
            return;
        }

        // store의 setReservedSeats 메서드 사용
        const { setReservedSeats, reservedSeats } = useSeatManagerStore.getState();
        const currentReserved = reservedSeats || new Set();
        setReservedSeats(new Set([...currentReserved, seatId]));

        toast.info('다른 사용자가 예매를 완료한 좌석입니다.');
    }

    /**
     * 좌석 락 요청
     */
    lockSeat(
        seat: Seat,
        scheduleId: number,
        sectionId: number,
        userId: number,
    ): Promise<{ success: boolean; status: string }> {
        return new Promise((resolve, reject) => {
            console.log(
                `[SeatLockService] Locking seat: scheduleId=${scheduleId}, sectionId=${sectionId}, seatId=${seat.id}, userId=${userId}`,
            );
            lock({ scheduleId, sectionId, seatId: seat.id, userId })
                .then((data: string) => {
                    switch (data) {
                        case "LOCK":
                            if (!this.client || !this.connected) {
                                const error = "WebSocket not connected";
                                console.error("[SeatLockService] Lock failed:", error);
                                useSeatManagerStore.getState().setError(error)
                                resolve({ success: true, status: "LOCK" });
                                return;
                            }
                            this.client?.publish({
                                destination: `/app/${userId}/schedules/${scheduleId}/sections/${sectionId}/lock/${seat.id}`,
                            });
                            resolve({ success: true, status: "LOCK" });
                            break;
                        case "LOCKED_BY_ANY":
                            resolve({ success: false, status: "LOCKED_BY_ANY" });
                            break;
                        case "LOCKED_BY_ME":
                            resolve({ success: true, status: "LOCKED_BY_ME" });
                            break;
                        default:
                            reject(new Error(`Unknown lock status: ${data}`));
                            break;
                    }
                })
                .catch((error: unknown) => {
                    console.error("[SeatLockService] Lock API error:", error);
                    reject(error);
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

    /**
     * 연결 상태 리스너 등록
     */
    onConnectionStateChange(callback: (connected: boolean) => void): () => void {
        this.connectionStateListeners.push(callback);
        // 등록 해제 함수 반환
        return () => {
            const index = this.connectionStateListeners.indexOf(callback);
            if (index > -1) {
                this.connectionStateListeners.splice(index, 1);
            }
        };
    }

    /**
     * 연결 상태 리스너들에게 알림
     */
    private notifyConnectionStateListeners(connected: boolean): void {
        this.connectionStateListeners.forEach((listener) => {
            try {
                listener(connected);
            } catch (error) {
                console.error("[SeatLockService] Error in connection state listener:", error);
            }
        });
    }
}

// 싱글톤 인스턴스
export const seatLockService = new SeatLockService();
