package com.team_tree.urmole.infrastructure.persistence.repository;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration
@EntityScan(basePackages = "com.team_tree.urmole.infrastructure.persistence.entity")
@EnableJpaRepositories(basePackages = "com.team_tree.urmole.infrastructure.persistence.repository",
    includeFilters = {
        @org.springframework.context.annotation.ComponentScan.Filter(
            type = org.springframework.context.annotation.FilterType.REGEX,
            pattern = ".*ReservationRepository"
        )
    })
public class RepositoryTestConfig {
}
