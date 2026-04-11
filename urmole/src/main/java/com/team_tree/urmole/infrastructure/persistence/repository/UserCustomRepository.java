package com.team_tree.urmole.infrastructure.persistence.repository;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;

public interface UserCustomRepository {
    Page<UsersEntity> search(UserSearchDTO dto, Pageable pageable);

}
