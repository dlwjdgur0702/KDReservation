package com.team_tree.urmole.domain.match.service.interfaces;

import com.team_tree.urmole.domain.match.model.Match;
import com.team_tree.urmole.interfaces.dto.request.match.MatchCreateDTO;
import com.team_tree.urmole.interfaces.dto.request.match.MatchUpdateDTO;

public interface MatchService {
    public Match findById(Long id);

    public Match findByTeamsAndStadiumOrCreate(Long homeTeamId, Long awayTeamId, Long stadiumId);
    
    public Match create(MatchCreateDTO dto);

    public Match update(Long id, MatchUpdateDTO dto);

    public void delete(Long id);
}
