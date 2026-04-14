// package com.team_tree.urmole.domain.seat.model;

// import com.fasterxml.jackson.annotation.JsonCreator;

// import java.util.stream.Stream;

// public enum SeatStatus {
//     vacant("Vacant"),   //빈 좌석
//     booking("Booking"), //예약 중
//     booked("Booked");   //판매 완료

//     private final String label;

//     SeatStatus(String label) {
//         this.label = label;
//     }

//     public String label() {
//         return this.label;
//     }

//     // 역직렬화(JSON이 Enum으로 들어올 때) 대소문자 무시 로직
//     @JsonCreator
//     public static SeatStatus parsing(String inputValue) {
//         return Stream.of(SeatStatus.values())
//                 .filter(status -> status.name().equalsIgnoreCase(inputValue))
//                 .findFirst()
//                 .orElse(null); // 혹은 에러를 던지도록 설정 가능
//     }
// }
