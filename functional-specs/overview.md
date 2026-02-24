# Overview

## 1.1 System Overview

대규모 공연장(스포츠 경기장, 콘서트 홀 등)을 위한 실시간 좌석 예약 시스템입니다. 수십만 명의 동시 사용자를 지원하며, 선착순 예약 방식과 실시간 좌석 상태 동기화를 핵심 기능으로 제공합니다.

## 1.2 Key Requirements Summary

| 항목 | 내용 |
|-----|------|
| 타겟 도메인 | 대규모 홀 (스포츠 경기, 뮤지컬, 콘서트) |
| 타겟 사용자 | 일반 대중 (B2C 티켓팅) |
| 좌석 선택 | 개별 좌석 직접 선택 |
| 예약 방식 | 선착순 예약 (경쟁적 예약) |
| 동시성 제어 | Redis 분산 락 + DB 낙관적 락 |
| 결제 타이머 | 10분 내 결제 |
| 실시간 연동 | WebSocket/SSE |

## 1.3 Terminology

| 용어 | 정의 |
|-----|------|
| 공연(Performance) | 공연 정보 자체 (제목, 카테고리, 기간 등) |
| 회차(Schedule) | 특정 날짜/시간의 공연 (공연 ID + 일시) |
| 구역(Section) | 공연장 내 좌석 구역 (VIP, R, S석 등) |
| 좌석(Seat) | 개별 좌석 (행, 열, 가격, 상태) |
| 예약(Reservation) | 사용자의 좌석 예약 정보 |
| 예약 코드 | 예약 식별용 고유 코드 (사용자 노출용) |
| 잠금(Lock) | 좌석 선택 시 다른 사용자가 선택 못하도록 잠금 |
| 만료(Expiration) | 결제 타이머 만료로 인한 예약 자동 취소 |

## 1.4 Document Structure

This functional specification is organized by domain:

1. **Domain Architecture** - 도메인 간 관계, 컨텍스트 맵
2. **User Domain** - 회원가입, 로그인, 본인 확인, 마이페이지
3. **Performance Domain** - 공연/회차 조회, 인기 구역
4. **Seat Domain** - 좌석 조회, 잠금/해제, 실시간 동기화
5. **Reservation Domain** - 예약 생성/조회/취소, 자동 취소
6. **Payment Domain** - 결제 준비/확정, 환불
7. **Ticket Domain** - QR 티켓 발급, 검증, 입장
8. **Notification Domain** - 각종 알림 발송
9. **Cross-Domain Scenarios** - 전체 사용자 흐름
10. **Technical Specifications** - API 공통 사항, 에러 코드
11. **Appendix** - 용어 사전, 참고 문서
