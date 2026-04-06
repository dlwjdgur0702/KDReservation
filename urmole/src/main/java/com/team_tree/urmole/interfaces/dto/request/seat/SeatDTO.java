package com.team_tree.urmole.interfaces.dto.request.seat;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.team_tree.urmole.domain.seat.model.SeatType;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatDTO {
    private Long id;
    
    private SeatType seatType;
    
    private List<MultipartFile> file;
}
