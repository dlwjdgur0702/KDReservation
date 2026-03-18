package com.team_tree.urmole.domain.seat.service;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.team_tree.urmole.domain.seat.model.Seat;
import com.team_tree.urmole.domain.seat.model.SeatSection;
import com.team_tree.urmole.domain.seat.model.SeatStatus;
import com.team_tree.urmole.domain.seat.repository.SeatRepository;
import com.team_tree.urmole.domain.seat.repository.SeatSectionRepository;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRowRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;

import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SeatServiceImpl implements SeatService {

    private final SeatRepository seatRepository;
    private final SeatSectionRepository seatSectionRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public SeatResponseDTO create(SeatRequestDTO dto) {

        SeatSection section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        Seat seat = Seat.builder()
                .rowName(dto.getRowName())
                .seatNumber(dto.getSeatNumber())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .seatStatus(SeatStatus.valueOf(dto.getStatus().toLowerCase()))
                .section(section)
                .build();

        Seat seatSaved = seatRepository.save(seat);

        SeatResponseDTO response = modelMapper.map(seatSaved, SeatResponseDTO.class);
        
        return response;
    }

    @Transactional
    public List<SeatResponseDTO> createRowSeats(SeatRowRequestDTO dto) {

        SeatSection section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));

        List<Seat> seats = new ArrayList<>();

        for (int i = 1; i <= dto.getSeatCount(); i++) {

            Seat seat = Seat.builder()
                    .rowName(dto.getRowName())
                    .seatNumber(i)
                    .seatStatus(SeatStatus.vacant)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .section(section)
                    .build();

            seats.add(seat);
        }

        List<Seat> savedSeats = seatRepository.saveAll(seats);

        return savedSeats.stream().map(s -> {
            SeatResponseDTO res = modelMapper.map(s, SeatResponseDTO.class);
            
            return res;
        }).toList();
    }

    @Transactional
    public SeatResponseDTO update(Long id, SeatRequestDTO dto) {

        SeatSection section = seatSectionRepository.findById(dto.getSectionId())
                .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));
        
        Seat seats = seatRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("해당 섹션을 찾을 수 없습니다."));   

        Seat seat = Seat.builder()
                .id(id)
                .rowName(dto.getRowName())
                .seatNumber(dto.getSeatNumber())
                .seatStatus(SeatStatus.valueOf(dto.getStatus().toLowerCase()))
                .createdAt(seats.getCreatedAt())
                .updatedAt(LocalDateTime.now())
                .section(section)
                .build();

        Seat updateSeat = seatRepository.save(seat);
        SeatResponseDTO response = modelMapper.map(updateSeat, SeatResponseDTO.class);
        
        return response;
    }

    @Transactional
    public List<SeatResponseDTO> updateRowSeats(Long id, SeatRowRequestDTO dto){

        List<Seat> seats = seatRepository.findBySectionId(dto.getSectionId());

        for(Seat seat : seats){

            seat.setSeatStatus(SeatStatus.valueOf(dto.getStatus().toLowerCase()));
        }

        List<SeatResponseDTO> responseList = new ArrayList<>();
        for (Seat s : seats) {
            responseList.add(modelMapper.map(s, SeatResponseDTO.class));
        }

        return responseList;
    }

    
    public SeatResponseDTO findById(Long id) {

        Seat seat = seatRepository.findById(id)
                    .orElseThrow( ()-> new RuntimeException("해당 좌석을 찾을 수 없습니다."));
        
        SeatResponseDTO responseDTO = modelMapper.map(seat, SeatResponseDTO.class);

        if (seat.getSection() != null) {
        SeatSectionResponseDTO sectionDto = modelMapper.map(seat.getSection(), SeatSectionResponseDTO.class);
        responseDTO.setSection(sectionDto);
    }
        
        return responseDTO;
    }

    
    public List<SeatResponseDTO> findAll() {

        return seatRepository.findAll().stream().map(seat -> {
            SeatResponseDTO dto = modelMapper.map(seat, SeatResponseDTO.class);
            
            return dto;
        }).toList();

    }

    @Transactional
    public void delete(Long id) {

        seatRepository.deleteById(id);
    }

    @Transactional
    public void deleteRowSeats(String rowName, Long sectionId){

        seatRepository.deleteByRowNameAndSectionId(rowName, sectionId);
    }


    public List<SeatResponseDTO> findBySectionAllSeatId(Long sectionID){

        List<Seat> seats = seatRepository.findBySectionId(sectionID);

       return seats.stream().map(seat -> {
            SeatResponseDTO dto = modelMapper.map(seat, SeatResponseDTO.class);
            
            return dto;
        }).toList();

    }
}