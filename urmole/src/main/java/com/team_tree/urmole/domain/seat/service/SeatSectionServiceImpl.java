package com.team_tree.urmole.domain.seat.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.repository.SeatSectionRepository;
import com.team_tree.urmole.domain.stadium.model.Stadium;
import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;

import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatSectionServiceImpl implements SeatSectionService {

    private final SeatSectionRepository seatSectionRepository;
    private final StadiumRepository stadiumRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public SeatSectionResponseDTO create(SeatSectionRepuestDTO dto) {

        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
            .orElseThrow(() -> new RuntimeException("해당 경기장을 찾을 수 없습니다."));

        SeatSection section = SeatSection.builder()
        .name(dto.getName())
        .floor(dto.getFloor())
        .priceMultiplier(dto.getPriceMultiplier())
        .price(dto.getPrice())
        .status(dto.getStatus())
        .stadium(stadium)
        .build();

        SeatSection sectionSaved = seatSectionRepository.save(section);

        return modelMapper.map(sectionSaved, SeatSectionResponseDTO.class);
        
    }

    @Transactional
    public SeatSectionResponseDTO update(Long id, SeatSectionRepuestDTO dto) {

        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
            .orElseThrow(() -> new RuntimeException("해당 경기장을 찾을 수 없습니다."));

        SeatSection section = SeatSection.builder()
        .id(id)
        .name(dto.getName())
        .floor(dto.getFloor())
        .priceMultiplier(dto.getPriceMultiplier())
        .price(dto.getPrice())
        .status(dto.getStatus())
        .stadium(stadium)
        .build();

        SeatSection updSeatSection = seatSectionRepository.save(section);
        return modelMapper.map(updSeatSection, SeatSectionResponseDTO.class);

    }

    public SeatSectionResponseDTO findById(Long id) {

        SeatSection section = seatSectionRepository.findById(id)
                            .orElseThrow( ()-> new RuntimeException("해당 섹션을 찾을 수 없음"));
        
        SeatSectionResponseDTO responseDTO = modelMapper.map(section, SeatSectionResponseDTO.class);

        return responseDTO;
    }

    public List<SeatSectionResponseDTO> findAll() {

        List<SeatSectionResponseDTO> sections = seatSectionRepository.findAll().stream().map(section -> modelMapper.map(section, SeatSectionResponseDTO.class)).toList();

        return sections;
    }

    @Transactional
    public void delete(Long id) {

        seatSectionRepository.deleteById(id);
    }

    
    public List<SeatSectionResponseDTO> findByStadiumId(Long stadiumID){

        List<SeatSection> sections = seatSectionRepository.findByStadiumId(stadiumID);

        List<SeatSectionResponseDTO> responseDTO = sections.stream()
        .map(section -> modelMapper.map(section, SeatSectionResponseDTO.class))
        .collect(Collectors.toList());

        return responseDTO;
    }
}