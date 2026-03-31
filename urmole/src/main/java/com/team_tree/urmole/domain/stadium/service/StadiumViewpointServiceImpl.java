package com.team_tree.urmole.domain.stadium.service;

import java.time.LocalDateTime;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.team_tree.urmole.domain.stadium.model.StadiumViewpoint;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumViewpointService;
import com.team_tree.urmole.infrastructure.persistence.entity.SeatEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumViewpointEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumViewpointRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumViewpointServiceImpl implements StadiumViewpointService {

        private final StadiumViewpointRepository stadiumViewpointRepository;
        private final SeatRepository seatRepository;

        @Override
        @Transactional
        public StadiumViewpoint create(StadiumViewpoint stadiumViewpoint) {

                SeatEntity seat = seatRepository.findById(stadiumViewpoint.getSeat().getId())
                                .orElseThrow(() -> new IllegalArgumentException("해당 좌석을 찾을 수 없습니다."));

                seat.setHasViewpoint(true);

                StadiumViewpointEntity entity = StadiumViewpointEntity.builder()
                                .image_url(stadiumViewpoint.getImage_url())
                                .interruptedSight(stadiumViewpoint.isInterruptedSight())
                                .seat(seat)
                                .created_at(LocalDateTime.now())
                                .updated_at(LocalDateTime.now())
                                .build();

                StadiumViewpointEntity savedStadiumViewpoint = stadiumViewpointRepository.save(entity);
                return StadiumViewpoint.fromEntity(savedStadiumViewpoint);
        }

        public StadiumViewpoint findById(Long id) {

                StadiumViewpointEntity entity = stadiumViewpointRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("해당 뷰포인트를 찾을 수 없습니다."));
                return StadiumViewpoint.fromEntity(entity);

        }

        @Override
        @Transactional
        public StadiumViewpoint update(Long id, StadiumViewpoint stadiumViewpoint) {

                StadiumViewpointEntity existingEntity = stadiumViewpointRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("수정할 뷰포인트를 찾을 수 없습니다."));

                SeatEntity seat = seatRepository.findById(stadiumViewpoint.getSeat().getId())
                                .orElseThrow(() -> new IllegalArgumentException("해당 좌석을 찾을 수 없습니다."));

                StadiumViewpointEntity entity = StadiumViewpointEntity.builder()
                                .id(id)
                                .image_url(stadiumViewpoint.getImage_url())
                                .interruptedSight(stadiumViewpoint.isInterruptedSight())
                                .seat(seat)
                                .created_at(existingEntity.getCreated_at())
                                .updated_at(LocalDateTime.now())
                                .build();

                StadiumViewpointEntity savedStadiumViewpoint = stadiumViewpointRepository.save(entity);
                return StadiumViewpoint.fromEntity(savedStadiumViewpoint);

        }

        @Override
        @Transactional
        public void delete(Long id) {

                StadiumViewpointEntity viewpointEntity = stadiumViewpointRepository.findById(id)
                                .orElseThrow(() -> new IllegalArgumentException("해당 뷰포인트를 찾을 수 없습니다."));

                SeatEntity seat = viewpointEntity.getSeat();

                stadiumViewpointRepository.delete(viewpointEntity);

                boolean hasOtherViewpoints = stadiumViewpointRepository.existsBySeatId(seat.getId());
                if (!hasOtherViewpoints) {
                        seat.setHasViewpoint(false);
                }

        }
}
