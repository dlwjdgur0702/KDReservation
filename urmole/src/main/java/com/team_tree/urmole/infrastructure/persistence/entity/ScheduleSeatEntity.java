package com.team_tree.urmole.infrastructure.persistence.entity;

import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import com.team_tree.urmole.global.error.exception.GlobalRuntimeException;

import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "tbl_schedule_seat")
@Builder
@EntityListeners(AuditingEntityListener.class)
public class ScheduleSeatEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private MatchScheduleEntity matchSchedule;

    @ManyToOne
    private UsersEntity users;

    @ManyToOne
    private SeatEntity seat;

    @ManyToOne
    private ReservationEntity reservation;

    // 예약과 유저 정보를 동시에 업데이트.
    public void assignToReservation(ReservationEntity reservation, UsersEntity user) {
        if (reservation == null || user == null) {
            throw GlobalRuntimeException.ENTITY_NOT_FOUND();
        }
        this.reservation = reservation;
        this.users = user;
    }

    // 예약 취소 시 유저 정보도 함께 null 처리
    public void cancelReservation() {
        this.reservation = null;
        this.users = null;
    }
}
