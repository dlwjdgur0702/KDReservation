package com.team_tree.urmole.domain.seat.model;

<<<<<<< HEAD
import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
=======
import java.time.LocalDateTime;
>>>>>>> ljh

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Table
@Builder
public class Seat {
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Id
    private Long id;
    private String rowName;

    private Integer seatNumber;

    @Setter
    private SeatStatus seatStatus;

<<<<<<< HEAD
    private Integer version;
    
    @ManyToOne
    private MatchScheduleEntity schedule;

=======
>>>>>>> ljh
    @ManyToOne
    private SeatSection section;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    //좌석 뷰 나중에 추가
}