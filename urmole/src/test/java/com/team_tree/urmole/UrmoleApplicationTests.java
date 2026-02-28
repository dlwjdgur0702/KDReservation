package com.team_tree.urmole;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.MatchServiceImpl;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;


@SpringBootTest
class UrmoleApplicationTests {
	// @Autowired
	// private MatchRepository matchRepository;

	@Autowired
	private MatchServiceImpl matchService;

	@Test
	void contextLoads() {
		// Create Tests
		// for (int i = 1; i < 100; i++) {
		// 	Match value = new Match(
		// 		null,  // ID는 자동 생성되도록 null 설정
		// 		"Test value " + i + "번",
		// 		java.time.LocalDateTime.now(),
		// 		java.time.LocalDateTime.now(),
		// 		java.time.LocalDateTime.now(),
		// 		null,
		// 		null,
		// 		null
		// 	);

		// 	matchRepository.save(value);
		// }

		// Read Paging Tests
		PageResponseDTO<MatchRespDTO> dto = matchService.findAll(new PageRequestDTO(0, 10));
		System.out.println(dto);
	}

}
