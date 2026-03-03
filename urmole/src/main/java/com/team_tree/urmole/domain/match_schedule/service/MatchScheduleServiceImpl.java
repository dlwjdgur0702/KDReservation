package com.team_tree.urmole.domain.match_schedule.service;

import org.springframework.stereotype.Service;

import com.team_tree.urmole.domain.match_schedule.repository.MatchScheduleRepository;

import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class MatchScheduleServiceImpl implements MatchScheduleService {
    private final MatchScheduleRepository matchScheduleRepository;

    
}
