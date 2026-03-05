package com.team_tree.urmole.domain.team.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateDTO;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public TeamRespDTO create(TeamCreateDTO dto) {
        LocalDateTime now = LocalDateTime.now();
        
        Team team = Team.builder()
            .name(dto.getName())
            .foundationDate(dto.getFoundationDate())
            .createAt(now)
            .updateAt(now)
            .build();

        if (team == null) { throw TeamRuntimeException.initError(); }

        Team saved = teamRepository.save(team);

        return modelMapper.map(saved, TeamRespDTO.class);
    }

    @Override
    public TeamRespDTO findById(Long id) {
        Team team = getTeam(id);
        return modelMapper.map(team, TeamRespDTO.class);
    }

    @Override
    public PageResponseDTO<TeamRespDTO> findAll(PageRequestDTO dto) {
        Pageable pageable = PageRequest.of(dto.getPage() - 1, dto.getSize(),
                        Sort.by(Sort.Direction.DESC, "id"));

        Page<Team> result = teamRepository.findAll(pageable);

        List<TeamRespDTO> dtoList = result
            .map(data -> modelMapper.map(data, TeamRespDTO.class))
            .toList();
        
        return new PageResponseDTO<>(dtoList, dto, result.getNumberOfElements());
    }

    @Override
    @Transactional
    public TeamRespDTO update(Long id, TeamUpdateDTO dto) {
        Team team = getTeam(id);

        modelMapper.map(dto, team);
        Team updatedTeam = teamRepository.save(team);

        return modelMapper.map(updatedTeam, TeamRespDTO.class);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Team team = getTeam(id);
        teamRepository.delete(team);
    }

    private Team getTeam(Long id) {
        if (id == null) { throw TeamRuntimeException.noId(); }
        return teamRepository.findById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }
}
