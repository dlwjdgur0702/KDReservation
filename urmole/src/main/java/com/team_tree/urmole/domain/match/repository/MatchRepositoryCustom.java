package com.team_tree.urmole.domain.match.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import com.team_tree.urmole.domain.match.model.Match;

public interface MatchRepositoryCustom {
    Page<Match> searchWithFilters(Specification<Match> spec, Pageable pageable);
}
