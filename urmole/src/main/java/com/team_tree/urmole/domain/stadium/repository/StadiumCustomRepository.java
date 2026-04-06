package com.team_tree.urmole.domain.stadium.repository;



public interface StadiumCustomRepository {
    Integer findTotalSeatCount(Long stadiumId);
}
