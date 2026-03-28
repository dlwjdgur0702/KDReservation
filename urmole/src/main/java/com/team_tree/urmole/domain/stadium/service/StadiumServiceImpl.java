package com.team_tree.urmole.domain.stadium.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.service.interfaces.StadiumService;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.StadiumTeamEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.TeamEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.SeatRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.StadiumRepository;
import com.team_tree.urmole.infrastructure.persistence.repository.TeamRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumServiceImpl implements StadiumService {

    private final StadiumRepository stadiumRepository;
    private final TeamRepository teamRepository;
    private final SeatRepository seatRepository;

    @Override
    @Transactional
    public Long registerStadium(Stadium stadium) {
        StadiumEntity entity = stadium.toEntity();
        StadiumEntity savedStadium = stadiumRepository.save(entity);

        // 수정 필요
        if (stadium.isHome()) {
            TeamEntity myTeam = teamRepository.findByIsMyTeamTrue()
                    .orElseThrow(() -> new IllegalArgumentException("마이팀이 설정되어 있지 않습니다."));

            StadiumTeamEntity stadiumTeam = StadiumTeamEntity.builder()
                    .team(myTeam)
                    .stadium(savedStadium)
                    .isHome(true)
                    .priority(1) // 제 1구장 (우선순위 1)
                    .build();

            myTeam.addStadiumTeam(stadiumTeam);
            teamRepository.save(myTeam); // 연결 관계 저장
        }

        return savedStadium.getId();
    }

    @Override
public List<Stadium> getAllStadiums() {
    return stadiumRepository.findAllByIsDeletedFalse().stream()
            .map(entity -> {
                // 1. 먼저 엔티티로부터 기본 정보를 가져옵니다.
                Stadium stadium = Stadium.fromEntity(entity);
                
                // 2. 해당 구장의 실제 좌석 수를 DB에서 직접 셉니다.
                int actualSeatCount = (int) seatRepository.countByStadiumId(entity.getId());
                
                // 3. 기존 정보 + 실제 좌석 수로 새로운 Stadium 객체를 빌드해서 반환합니다.
                // (기존 필드값이 누락되지 않도록 모두 넣어줍니다)
                return Stadium.builder()
                        .id(stadium.getId())
                        .name(stadium.getName())
                        .address(stadium.getAddress())
                        .totalSeats(actualSeatCount) // 👈 여기서 실제 값을 꽂아줍니다!
                        .createdAt(stadium.getCreatedAt())
                        .updatedAt(stadium.getUpdatedAt())
                        .isDeleted(stadium.isDeleted())
                        .build();
            })
            .collect(Collectors.toList());
}

    @Override
public Stadium getStadiumById(Long id) {
    StadiumEntity entity = stadiumRepository.findByIdAndIsDeletedFalse(id)
            .orElseThrow(() -> new IllegalArgumentException("해당 구장을 찾을 수 없습니다."));
    
    Stadium domain = Stadium.fromEntity(entity);
    int realCount = (int) seatRepository.countByStadiumId(id);
    
    // totalSeats를 실시간 값으로 교체해서 반환
    return Stadium.builder()
            .id(domain.getId())
            .name(domain.getName())
            .address(domain.getAddress())
            .totalSeats(realCount)
            .createdAt(domain.getCreatedAt())
            .updatedAt(domain.getUpdatedAt())
            .isDeleted(domain.isDeleted())
            .build();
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
        int seatCount = (int)seatRepository.countByStadiumId(stadiumId);
        stadium.updateTotalSeats(seatCount);
    }

    @Override
    public Stadium getMyTeamDefaultStadium() {
        TeamEntity myTeam = teamRepository.findByIsMyTeamTrue()
                .orElseThrow(() -> new IllegalArgumentException("마이팀이 설정되어 있지 않습니다."));

        return myTeam.getStadiumTeams().stream()
                .filter(st -> st.getPriority() != null && st.getPriority() == 1)
                .map(st -> {
                    Stadium stadium = Stadium.fromEntity(st.getStadium());
                    return Stadium.builder()
                            .id(stadium.getId())
                            .name(stadium.getName())
                            .address(stadium.getAddress())
                            .totalSeats(stadium.getTotalSeats())
                            .priority(st.getPriority()) // 우선순위 추가
                            .createdAt(stadium.getCreatedAt())
                            .updatedAt(stadium.getUpdatedAt())
                            .isDeleted(stadium.isDeleted())
                            .build();
                })
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("마이팀의 제 1구장(우선순위 1)이 설정되어 있지 않습니다."));
    }

    public List<Stadium> getMyTeamAllStadiums() {
        
        TeamEntity myTeam = teamRepository.findByIsMyTeamTrue()
                .orElseThrow(() -> new IllegalArgumentException("마이팀이 설정되어 있지 않습니다."));

        // 2. 연결된 모든 구장 정보를 Stream으로 변환 및 매핑
        return myTeam.getStadiumTeams().stream()
                .map(st -> {
                    Stadium stadium = Stadium.fromEntity(st.getStadium());
                    return Stadium.builder()
                            .id(stadium.getId())
                            .name(stadium.getName())
                            .address(stadium.getAddress())
                            .totalSeats(stadium.getTotalSeats())
                            .priority(st.getPriority()) // 해당 구장의 우선순위 포함
                            .createdAt(stadium.getCreatedAt())
                            .updatedAt(stadium.getUpdatedAt())
                            .isDeleted(stadium.isDeleted())
                            .build();
                })
                .collect(Collectors.toList()); // 모든 결과를 리스트로 반환
    }
}
