package com.team_tree.urmole.domain.stadium.service;

import java.time.LocalDateTime;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.domain.team.model.Team;
import com.team_tree.urmole.domain.team.repository.TeamRepository;
import com.team_tree.urmole.interfaces.dto.request.Stadium.StadiumRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.Stadium.StadiumResponseDTO;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StadiumServiceImpl implements StadiumService{

    private final StadiumRepository stadiumRepository;  //경기장 불러오기
    private final TeamRepository teamRepository;        //팀 불러오기
    private final ModelMapper modelMapper;
    
    @Transactional
    public StadiumResponseDTO create(StadiumRequestDTO dto){

        Team team = teamRepository.findById(dto.getTeam_Id())
                            .orElseThrow( ()-> new RuntimeException("해당 팀을 찾을 수 없습니다."));

        Stadium stadium = Stadium.builder()
            .name(dto.getName())
            .address(dto.getAddress())
            .totalSeats(dto.getTotalSeats())
            .team(team)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        Stadium stadiumSaved = stadiumRepository.save(stadium);

        return modelMapper.map(stadiumSaved, StadiumResponseDTO.class);
    }

    public StadiumResponseDTO findById(Long id){

        Stadium stadium = stadiumRepository.findById(id)
                            .orElseThrow( ()-> new RuntimeException("해당 팀을 찾을 수 없습니다."));
                            
        StadiumResponseDTO responseDTO = modelMapper.map(stadium, StadiumResponseDTO.class);

        if(stadium.getTeam() != null){
            responseDTO.setTeamName(stadium.getTeam().getName());
        }

        return responseDTO;
    }

    @Transactional
    public StadiumResponseDTO update(Long id, StadiumRequestDTO dto){

        Stadium stadium = stadiumRepository.findById(id)
                            .orElseThrow( () -> new RuntimeException("수정할 경기장이 없습니다."));
        
        Team team = teamRepository.findById(dto.getTeam_Id())
                            .orElseThrow( () -> new RuntimeException("해당 팀을 찾을 수 없습니다."));

        stadium = Stadium.builder()
            .id(id)
            .name(dto.getName())
            .address(dto.getAddress())
            .totalSeats(dto.getTotalSeats())
            .team(team)
            .createdAt(stadium.getCreatedAt())
            .updatedAt(LocalDateTime.now())
            .build();

        Stadium updateStadium = stadiumRepository.save(stadium);
        return modelMapper.map(updateStadium, StadiumResponseDTO.class);
    }

    @Transactional
    public void delete(Long id){
        stadiumRepository.deleteById(id);
    }
}
