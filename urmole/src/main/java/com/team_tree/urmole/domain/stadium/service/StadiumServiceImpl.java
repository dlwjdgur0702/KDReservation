package com.team_tree.urmole.domain.stadium.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumService;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumServiceImpl implements StadiumService {

    private final StadiumRepository stadiumRepository;

    @Override
    @Transactional
    public Long registerStadium(Stadium stadium) {
        StadiumEntity entity = stadium.toEntity();
        return stadiumRepository.save(entity).getId();
    }

    @Override
    public List<Stadium> getAllStadiums() {
        return stadiumRepository.findAllByIsDeletedFalse().stream()
                .map(Stadium::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public Stadium getStadiumById(Long id) {
        StadiumEntity entity = stadiumRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new IllegalArgumentException("해당 구장을 찾을 수 없습니다. ID: " + id));
        return Stadium.fromEntity(entity);
    }

    @Override
    @Transactional
    public void updateStadium(Long id, Stadium stadium) {
        StadiumEntity entity = stadiumRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new IllegalArgumentException("수정할 구장이 없습니다."));

        // 엔티티의 비즈니스 로직 메서드 호출
        entity.updateStadiumInfo(stadium.getName(), stadium.getAddress(), stadium.getTotalSeats());
    }

    @Override
    @Transactional
    public void deleteStadium(Long id) {
        StadiumEntity entity = stadiumRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new IllegalArgumentException("삭제할 구장이 없습니다."));
        entity.markAsDeleted(); // Soft Delete 처리
    }

    @Override
    @Transactional
    public void refreshTotalSeats(Long stadiumId) {
        StadiumEntity stadium = stadiumRepository.findById(stadiumId)
                .orElseThrow(() -> new IllegalArgumentException("구장을 찾을 수 없습니다."));

        // 🚨 실제 좌석 테이블에서 해당 구장의 좌석 수를 카운트해서 업데이트
        // int seatCount = seatRepository.countByStadiumId(stadiumId);
        // stadium.updateTotalSeats(seatCount);
    }
}
