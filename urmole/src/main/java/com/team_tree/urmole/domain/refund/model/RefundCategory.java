package com.team_tree.urmole.domain.refund.model;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum RefundCategory {
    GENERAL("일반 취소/환불"),
    RAIN("우천 취소"),
    MATCH_CANCELLED("경기 취소(주최측 사정)");

    private final String description;
}
