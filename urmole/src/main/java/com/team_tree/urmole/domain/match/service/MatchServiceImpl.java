package com.team_tree.urmole.domain.match.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.match.exception.MatchRuntimeException;
import com.team_tree.urmole.domain.match.specification.MatchSpecification;
import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.interfaces.MatchService;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchSearchRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MatchServiceImpl implements MatchService {
    private final MatchRepository matchRepository;
    private final ModelMapper modelMapper;

    @Override
    public PageResponseDTO<MatchRespDTO> findAll(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage(), dto.getSize());
        Page<Match> result = matchRepository.findAll(pageable);
        List<MatchRespDTO> dtoList = result
            .map(data -> modelMapper.map(data, MatchRespDTO.class))
            .toList();

        return new PageResponseDTO<>(dtoList, dto, result.getNumberOfElements());

    }

    @Override
    public PageResponseDTO<MatchRespDTO> search(MatchSearchRequestDTO searchDTO, PageRequestDTO pageDTO) {
        // 1. 날짜 범위 검증
        if (searchDTO.getCreatedAfter() != null && searchDTO.getCreatedBefore() != null) {
            if (searchDTO.getCreatedAfter().isAfter(searchDTO.getCreatedBefore())) {
                throw MatchRuntimeException.invalidDateRange();
            }
        }

        // 2. Specification 조립
        Specification<Match> spec = (root, query, cb) -> cb.conjunction();

        if (searchDTO.getKeyword() != null && !searchDTO.getKeyword().isBlank()) {
            spec = spec.and(MatchSpecification.withKeyword(searchDTO.getKeyword()));
        } else {
            // 개별 필드 검색 (keyword가 없을 때만 적용)
            if (searchDTO.getTitle() != null && !searchDTO.getTitle().isBlank()) {
                spec = spec.and(MatchSpecification.withTitle(searchDTO.getTitle()));
            }
            if (searchDTO.getHomeTeamId() != null) {
                spec = spec.and(MatchSpecification.withHomeTeamId(searchDTO.getHomeTeamId()));
            }
            if (searchDTO.getAwayTeamId() != null) {
                spec = spec.and(MatchSpecification.withAwayTeamId(searchDTO.getAwayTeamId()));
            }
            if (searchDTO.getStadiumId() != null) {
                spec = spec.and(MatchSpecification.withStadiumId(searchDTO.getStadiumId()));
            }
        }

        // 날짜 범위 필터
        spec = spec.and(MatchSpecification.createdBetween(
            searchDTO.getCreatedAfter(),
            searchDTO.getCreatedBefore()
        ));

        // 3. Pageable 생성 (page는 1부터 시작하므로 -1 보정)
        Pageable pageable = PageRequest.of(pageDTO.getPage() - 1, pageDTO.getSize());

        // 4. 검색 실행
        Page<Match> result = matchRepository.searchWithFilters(spec, pageable);

        // 5. DTO 변환
        List<MatchRespDTO> dtoList = result.getContent().stream()
            .map(match -> modelMapper.map(match, MatchRespDTO.class))
            .toList();

        return new PageResponseDTO<>(dtoList, pageDTO, result.getTotalElements());
    }

    @Override
    public MatchRespDTO findById(Long id) {
        Match match = getOne(id);
        return modelMapper.map(match, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public MatchRespDTO create(MatchCreateDTO dto) {
        LocalDateTime now = LocalDateTime.now();
        Match match = Match.builder()
            .title(dto.getTitle())
            .homeTeam(dto.getHomeTeam())
            .awayTeam(dto.getAwayTeam())
            .stadium(dto.getStadium())
            .createdAt(now)
            .updatedAt(now)
            .build();

        Match savedMatch = matchRepository.save(match);

        return modelMapper.map(savedMatch, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public MatchRespDTO update(Long id, MatchUpdateDTO dto) {
        Match match = getOne(id);

        modelMapper.map(dto, match);

        Match updatedMatch = matchRepository.save(match);
        
        return modelMapper.map(updatedMatch, MatchRespDTO.class);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Match match = getOne(id);
        matchRepository.delete(match);
    }

    private Match getOne(Long id) {
        if (id == null) { throw MatchRuntimeException.noId(); }
        Match match = matchRepository.findById(id)
                .orElseThrow(() ->
                        MatchRuntimeException.noEntityInDatabase());
        return match;
    }
}
