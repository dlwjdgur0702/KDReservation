package com.team_tree.urmole.domain.user.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;

import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.infrastructure.persistence.entity.QUsersEntity;
import com.team_tree.urmole.infrastructure.persistence.entity.UsersEntity;
import com.team_tree.urmole.infrastructure.persistence.repository.UserCustomRepository;
import com.team_tree.urmole.interfaces.dto.request.user.UserSearchDTO;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class UsersRepositoryImpl implements UserCustomRepository {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<UsersEntity> search(UserSearchDTO dto, Pageable pageable) {
        QUsersEntity user = QUsersEntity.usersEntity;
        String email = dto.getEmail();
        String name = dto.getName();
        String phone = dto.getPhone();
        String provider = dto.getProvider();
        Boolean isDeleted = dto.getIsDeleted();

        List<UsersEntity> content = queryFactory
                    .selectFrom(user)
                    .where(
                        // TODO: user.delFlag.eq(false), 추후 추가
                        
                        name != null ? user.name.containsIgnoreCase(name) : null,
                        email != null ? user.email.containsIgnoreCase(email) : null,
                        phone != null ? user.phone.containsIgnoreCase(phone) : null,
                        provider != null ? user.provider.containsIgnoreCase(provider) : null
                    )
                    .offset(pageable.getOffset())
                    .limit(pageable.getPageSize())
                    .orderBy(user.createdAt.desc())
                    .fetch();

        Long total = queryFactory
                    .select(user.count())
                    .from(user)
                    .where(
                        // user.delFlag.eq(false), 추후 추가

                        name != null ? user.name.containsIgnoreCase(name) : null,
                        email != null ? user.email.containsIgnoreCase(email) : null,
                        phone != null ? user.phone.containsIgnoreCase(phone) : null,
                        provider != null ? user.provider.containsIgnoreCase(provider) : null
                    )            
                    .fetchOne();

                    return PageableExecutionUtils.getPage(content, pageable, () -> total != null ? total : 0L);
    }                       //페이징 처리

}
