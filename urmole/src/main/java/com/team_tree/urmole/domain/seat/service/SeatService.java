package com.team_tree.urmole.domain.seat.service;

import java.util.List;

import com.team_tree.urmole.interfaces.dto.request.seat.SeatRequestDTO;
import com.team_tree.urmole.interfaces.dto.request.seat.SeatRowRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.seat.SeatResponseDTO;

public interface SeatService {
    
    public SeatResponseDTO create(SeatRequestDTO dto);  //좌석 1개 생성
    public List<SeatResponseDTO> createRowSeats(SeatRowRequestDTO dto); //열 좌석 여러개 생성

    public SeatResponseDTO update(Long id, SeatRequestDTO dto); //좌석 1개 수정
    public List<SeatResponseDTO> updateRowSeats(Long id, SeatRowRequestDTO dto); //열 좌석 여러개 생성

    public SeatResponseDTO findById(Long id);   //좌석 1개 찾기

    public void delete(Long id);    //좌석 1개 삭제
    public void deleteRowSeats(String rowName, Long sectionId); //열 전체 좌석 삭제

    public List<SeatResponseDTO> findAll();     //전체 좌석 찾기

    public List<SeatResponseDTO> findBySectionAllSeatId(Long sectionID);   //열에 해당하는 좌석 찾기

}
