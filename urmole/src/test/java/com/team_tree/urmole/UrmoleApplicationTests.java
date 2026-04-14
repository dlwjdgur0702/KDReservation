package com.team_tree.urmole;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;


@SpringBootTest
@ActiveProfiles("test")
class UrmoleApplicationTests {

	@MockBean
	private com.team_tree.urmole.application.scheduler.ReservationCleanupScheduler reservationCleanupScheduler;

	@Test
	void contextLoads() {

	}

}
