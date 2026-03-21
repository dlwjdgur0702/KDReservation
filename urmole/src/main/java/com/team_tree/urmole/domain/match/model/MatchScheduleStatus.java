package com.team_tree.urmole.domain.match.model;

import lombok.Getter;

@Getter
public enum MatchScheduleStatus {
    cencel("경기 취소"),
    playBefore("경기 전"),
    playing("경기 중"),
    endPlaying("경기 종료");

    private final String label;

    MatchScheduleStatus(String label) {
        this.label = label;
    }
}
