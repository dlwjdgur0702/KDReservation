package com.team_tree.urmole.interfaces.dto.request.seat;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeatDTO {
    private Long id;
    
    @JsonProperty("active")
    private boolean active;
    
    private List<MultipartFile> file;
}
