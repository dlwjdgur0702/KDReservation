// package com.team_tree.urmole.domain.seat.service;

// import java.util.List;

// import org.modelmapper.ModelMapper;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import com.team_tree.urmole.domain.seat.model.SeatSection;
// import com.team_tree.urmole.domain.seat.repository.SeatSectionRepository;
// import com.team_tree.urmole.domain.stadium.model.Stadium;
// import com.team_tree.urmole.interfaces.dto.request.seat.SeatSectionRepuestDTO;
// import com.team_tree.urmole.interfaces.dto.response.seat.SeatSectionResponseDTO;

// import lombok.RequiredArgsConstructor;

// @Service
// @RequiredArgsConstructor
// @Transactional(readOnly = true)
// public class SeatSectionServiceImpl implements SeatSectionService{
    
//     private final SeatSectionRepository seatSectionRepository;
//     private final ModelMapper modelMapper;

//     @Transactional
//     public SeatSectionResponseDTO create(SeatSectionRepuestDTO dto){

//         SeatSection seatSection = SeatSection.builder()
//         .name(dto.getName())
//         .floor(dto.getFloor())
//         .priceMultiplier(dto.getPriceMultiplier())
//         .price(dto.getPrice())
        

        
//     }
    
//     public SeatSectionResponseDTO upate(Long id, SeatSectionRepuestDTO dto){

//     }

//     public SeatSectionResponseDTO findById(Long id){

//     }

//     public List<SeatSectionResponseDTO> findAll(){
        
//     }

//     public void delete(Long id){

//     }
// }
