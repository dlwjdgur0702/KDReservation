package com.team_tree.urmole.interfaces.dto.response.stadium;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StadiumResponseDTO {

    private Long id;

    private String name;

    private String address;

    private Integer totalSeats;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
<<<<<<< HEAD

    // TODO: 왜 있는 겁니까?
    // private String teamName;
=======
>>>>>>> ljh
    
}

