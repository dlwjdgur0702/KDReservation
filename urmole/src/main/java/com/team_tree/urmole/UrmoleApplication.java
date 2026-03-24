package com.team_tree.urmole;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class UrmoleApplication {

	public static void main(String[] args) {
		SpringApplication.run(UrmoleApplication.class, args);
	}
}
