package com.team_tree.urmole.domain.team.service;

import java.time.LocalDateTime;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium_team.model.StadiumTeam;
import com.team_tree.urmole.domain.team.exception.TeamRuntimeException;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.domain.team.service.interfaces.TeamService;
import com.team_tree.urmole.interfaces.dto.request.team.TeamCreateReqDTO;
import com.team_tree.urmole.interfaces.dto.request.team.TeamUpdateReqDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium.StadiumResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.stadium_team.StadiumTeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamRespDTO;
import com.team_tree.urmole.interfaces.dto.response.team.TeamWithStadiumRespDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TeamServiceImpl implements TeamService {

    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public TeamRespDTO create(TeamCreateReqDTO dto) {
        LocalDateTime now = LocalDateTime.now();
        Stadium stadium = Stadium.builder()
            .name(dto.getStadium().getName())
            .address(dto.getStadium().getAddress())
            .totalSeats(dto.getStadium().getTotalSeats())
            .build();

        Stadium savedStadium = stadiumRepository.save(stadium);

        Team team = Team.builder()
            .name(dto.getName())
            .foundationDate(dto.getFoundationDate())
            .createdAt(now)
            .updatedAt(now)
            .build();

        StadiumTeam stadiumTeam = StadiumTeam.builder()
            .stadium(savedStadium)
            .team(team)
            .isHome(dto.isHome())
            .priority(dto.getPriority())
            .build();

        team.addStadiumTeam(stadiumTeam);
        savedStadium.addStadiumTeam(stadiumTeam);

        Team saved = teamRepository.save(team);

        return modelMapper.map(saved, TeamRespDTO.class);
    }

    @Override
    public TeamRespDTO findById(Long id) {
        Team team = getTeam(id);
        return modelMapper.map(team, TeamRespDTO.class);
    }

    @Override
    @Transactional
    public TeamWithStadiumRespDTO findWithStadiumById(Long id) {
        Team team = teamRepository.findWithStadiumById(id)
                .orElseThrow(() -> TeamRuntimeException.noEntityInDatabase());

        List<StadiumTeamRespDTO> stadiumTeamDTOs = team.getStadiumTeams().stream()
            .map(st -> StadiumTeamRespDTO.builder()
                .id(st.getId())
                .isHome(st.isHome())
                .priority(st.getPriority())
                .stadium(StadiumResponseDTO.builder()
                    .id(st.getStadium().getId())
                    .name(st.getStadium().getName())
                    .address(st.getStadium().getAddress())
                    .totalSeats(st.getStadium().getTotalSeats())
                    .createdAt(st.getStadium().getCreatedAt())
                    .updatedAt(st.getStadium().getUpdatedAt())
                    .build())
                .build())
            .toList();

        return TeamWithStadiumRespDTO.builder()
            .id(team.getId())
            .name(team.getName())
            .foundationDate(team.getFoundationDate())
            .stadiumTeams(stadiumTeamDTOs)
            .createdAt(team.getCreatedAt())
            .updatedAt(team.getUpdatedAt())
            .build();
    }

    @Override
    @Transactional
    public List<TeamWithStadiumRespDTO> findAll() {
        List<Team> result = teamRepository.findAllWithStadiums();

        return result.stream()
            .map(team -> {
                List<StadiumTeamRespDTO> stadiumTeamDTOs = team.getStadiumTeams().stream()
                    .map(st -> StadiumTeamRespDTO.builder()
                        .id(st.getId())
                        .isHome(st.isHome())
                        .priority(st.getPriority())
                        .stadium(StadiumResponseDTO.builder()
                            .id(st.getStadium().getId())
                            .name(st.getStadium().getName())
                            .address(st.getStadium().getAddress())
                            .totalSeats(st.getStadium().getTotalSeats())
                            .createdAt(st.getStadium().getCreatedAt())
                            .updatedAt(st.getStadium().getUpdatedAt())
                            .build())
                        .build())
                    .toList();

                return TeamWithStadiumRespDTO.builder()
                    .id(team.getId())
                    .name(team.getName())
                    .foundationDate(team.getFoundationDate())
                    .stadiumTeams(stadiumTeamDTOs)
                    .createdAt(team.getCreatedAt())
                    .updatedAt(team.getUpdatedAt())
                    .build();
            })
            .toList();
    }

    @Override
    @Transactional
    public TeamRespDTO update(Long id, TeamUpdateReqDTO dto) {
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
