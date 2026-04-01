package com.team_tree.urmole.infrastructure.persistence.entity;

import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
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
    private MatchScheduleEntity marchSchedule;

    @ManyToOne
    private UsersEntity users;

    @ManyToOne
    private SeatSectionEntity seatSection;

    @ManyToOne
    private SeatEntity seat;

    private boolean isLocked;
}
