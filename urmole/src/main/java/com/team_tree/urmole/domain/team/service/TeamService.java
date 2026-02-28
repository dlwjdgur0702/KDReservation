package com.team_tree.urmole.domain.team.service;

import java.time.LocalDateTime;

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
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamService {

    private final TeamRepository teamRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public TeamRespDTO create(TeamCreateReqDTO dto) {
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

    public TeamRespDTO findById(Long id) {
        Team team = getTeam(id);
        return modelMapper.map(team, TeamRespDTO.class);
    }

    public Page<TeamRespDTO> findAll(int page, int size) {
        Pageable pageable =
                PageRequest.of(page, size,
                        Sort.by(Sort.Direction.DESC, "id"));

        return teamRepository.findAll(pageable)
                .map(data -> modelMapper.map(data, TeamRespDTO.class));
    }

    @Transactional
    public TeamRespDTO update(Long id, TeamUpdateReqDTO dto) {

        Team team = getTeam(id);

        if (dto.getName() != null) {
            team.updateName(dto.getName());
        }

        return modelMapper.map(team, TeamRespDTO.class);
    }

    @Transactional
    public void delete(Long id) {

        Team team = getTeam(id);

        teamRepository.delete(team);
    }

    private Team getTeam(Long id) {
        return teamRepository.findById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());
    }
}
