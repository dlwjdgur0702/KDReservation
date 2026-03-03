package com.team_tree.urmole;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.domain.match.repository.MatchRepository;
import com.team_tree.urmole.domain.match.service.MatchServiceImpl;
import com.team_tree.urmole.interfaces.dto.response.PageRequestDTO;
import com.team_tree.urmole.interfaces.dto.response.PageResponseDTO;
import com.team_tree.urmole.interfaces.dto.response.match.MatchRespDTO;


@SpringBootTest
class UrmoleApplicationTests {
	@Autowired
	private MatchRepository matchRepository;

	@Autowired
	private MatchServiceImpl matchService;

	@Test
	void contextLoads() {
		// Create Tests
		// LocalDateTime now = LocalDateTime.now();
		// for (int i = 1; i < 100; i++) {
		// 	Match value = Match.builder()
		// 		.title("TestTime")
		// 		.createdAt(now)
		// 		.updatedAt(now)
		// 		.homeTeam(null)
		// 		.awayTeam(null)
		// 		.venue(null)
		// 		.build();

		// 	matchRepository.save(value);
		// }

		// Read Paging Tests
		// PageResponseDTO<MatchRespDTO> dto = matchService.findAll(new PageRequestDTO(0, 10));
		// System.out.println(dto);
	}

}
