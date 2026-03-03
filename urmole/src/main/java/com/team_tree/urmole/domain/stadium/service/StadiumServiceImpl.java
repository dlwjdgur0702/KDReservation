// package com.team_tree.urmole.domain.stadium.service;

// import org.modelmapper.ModelMapper;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;

// import com.team_tree.urmole.domain.stadium.model.Stadium;
// import com.team_tree.urmole.domain.stadium.repository.StadiumRepository;
// import com.team_tree.urmole.domain.team.repository.TeamRepository;
// import com.team_tree.urmole.interfaces.dto.request.Stadium.StadiumRequestDTO;
// import com.team_tree.urmole.interfaces.dto.response.Stadium.StadiumResponseDTO;

// import lombok.RequiredArgsConstructor;

// @Service
// @RequiredArgsConstructor
// @Transactional(readOnly = true)
// public class StadiumServiceImpl implements StadiumService{

//     private final StadiumRepository stadiumRepository;  //경기장 불러오기
//     private final TeamRepository teamRepository;        //팀 불러오기
//     private final ModelMapper modelMapper;
    
//     @Transactional
//     public StadiumResponseDTO create(StadiumRequestDTO dto){

//         try {
//           teamRepository.findById(dto.getTeam_Id());
//         } catch (RuntimeException e) {
//             System.out.println("팀 없음");
//         } 

//         Stadium stadium = Stadium.builder()
//             .name(dto.getName())
//             .
        

//     }
// }
