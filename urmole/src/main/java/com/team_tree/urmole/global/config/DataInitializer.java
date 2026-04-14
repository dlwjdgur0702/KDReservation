package com.team_tree.urmole.global.config;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.infrastructure.persistence.entity.MatchScheduleEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.ScheduleSeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatSectionEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.MatchScheduleRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.ScheduleSeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatSectionRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;

@Component
@RequiredArgsConstructor
@Log4j2
public class DataInitializer implements CommandLineRunner {

    private final MatchScheduleRepository matchScheduleRepository;
    private final ScheduleSeatRepository scheduleSeatRepository;
    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        log.info("데이터 초기화 확인 중: 누락된 경기 좌석 생성...");
        
        List<MatchScheduleEntity> schedules = matchScheduleRepository.findAll();
        
        for (MatchScheduleEntity schedule : schedules) {
            long seatCount = scheduleSeatRepository.countByMatchScheduleId(schedule.getId());
            
            if (seatCount == 0) {
                log.info("경기 ID {} 에 대한 좌석이 없습니다. 좌석 생성을 시작합니다.", schedule.getId());
                
                Long stadiumId = schedule.getMatch().getStadium().getId();
                List<SeatSectionEntity> sections = seatSectionRepository.findByStadiumId(stadiumId);
                
                for (SeatSectionEntity section : sections) {
                    List<SeatEntity> seats = seatRepository.findBySectionIdOrderByRowYAscColXAsc(section.getId());
                    List<ScheduleSeatEntity> scheduleSeats = seats.stream()
                            .map(seat -> ScheduleSeatEntity.builder()
                                    .matchSchedule(schedule)
                                    .seat(seat)
                                    .build())
                            .collect(Collectors.toList());
                    scheduleSeatRepository.saveAll(scheduleSeats);
                }
                log.info("경기 ID {} 에 대한 좌석 생성 완료 ({} 구역)", schedule.getId(), sections.size());
            }
        }
    }
}
