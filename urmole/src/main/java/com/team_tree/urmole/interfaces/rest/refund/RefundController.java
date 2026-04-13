// package com.team_tree.urmole.interfaces.rest.refund;

// import com.team_tree.urmole.domain.refund.model.RefundInfo;
// import com.team_tree.urmole.domain.refund.service.interfaces.RefundService;
// import com.team_tree.urmole.infrastructure.persistence.entity.RefundEntity;
// // import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity; // TODO: 보안 병합 후 주석 해제
// import lombok.RequiredArgsConstructor;
// import org.springframework.http.ResponseEntity;
// // import org.springframework.security.core.annotation.AuthenticationPrincipal; // TODO: 보안 병합 후 주석 해제
// import org.springframework.web.bind.annotation.*;

// import java.util.Map;

// @RestController
// @RequestMapping("/api/v1/refunds")
// @RequiredArgsConstructor
// public class RefundController {

//     private final RefundService refundService;

//     /**
//      * 환불 미리보기 (예상 수수료 및 환불액 확인)
//      */
//     @GetMapping("/preview/{reservationId}")
//     public ResponseEntity<RefundInfo> getRefundPreview(
//             // @AuthenticationPrincipal UsersEntity user, // TODO: 보안 병합 후 주석 해제 및 아래 파라미터 수정
//             @RequestParam(value = "userId", required = false) Long userId, // 테스트를 위해 임시로 파라미터로 받음
//             @PathVariable Long reservationId) {
        
//         // TODO: 실제 병합 후에는 user.getId()를 사용해야 합니다.
//         Long targetUserId = (userId != null) ? userId : 1L; // 임시 기본값 1L
        
//         return ResponseEntity.ok(refundService.getRefundPreview(reservationId, targetUserId));
//     }

//     /**
//      * 환불 실행
//      */
//     @PostMapping("/{reservationId}")
//     public ResponseEntity<RefundEntity> refund(
//             // @AuthenticationPrincipal UsersEntity user, // TODO: 보안 병합 후 주석 해제 및 아래 파라미터 수정
//             @PathVariable Long reservationId,
//             @RequestBody Map<String, Object> request) {
        
//         String reason = (String) request.getOrDefault("reason", "고객 변심");
        
//         // TODO: 실제 병합 후에는 user.getId()를 사용해야 합니다.
//         Long userIdFromRequest = request.get("userId") != null ? Long.valueOf(request.get("userId").toString()) : 1L;
        
//         return ResponseEntity.ok(refundService.refund(reservationId, userIdFromRequest, reason));
//     }
// }
