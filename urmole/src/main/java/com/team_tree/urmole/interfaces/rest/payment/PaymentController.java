package com.team_tree.urmole.interfaces.rest.payment;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.team_tree.urmole.domain.payment.model.Payment;
import com.team_tree.urmole.domain.payment.service.interfaces.PaymentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping("/{merchantUid}")
    public ResponseEntity<Payment> getPaymentByMerchantUid(@PathVariable("merchantUid")String merchantUid){
        
        Payment payment = paymentService.getPaymentByMerchantUid(merchantUid);

        return ResponseEntity.ok(payment);

    }

    @PostMapping("/update-status")
    public ResponseEntity<Void> updatePaymentStatus(

        @RequestParam String merchantUid,
        @RequestParam String impUid,
        @RequestParam String payMethod,
        @RequestParam String status){

            paymentService.updateStatus(merchantUid, impUid, payMethod, status);
            return ResponseEntity.ok().build();
        
    }

    @PostMapping("/{reservationId}/refund")
    public ResponseEntity<Void> refundPayment(@PathVariable("reservationId") Long reservationId) {
        paymentService.refund(reservationId);
        return ResponseEntity.ok().build();
    }


}
