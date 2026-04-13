package com.team_tree.urmole.domain.user.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;

import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQuery;
import com.querydsl.jpa.impl.JPAQueryFactory;
import com.team_tree.urmole.domain.user.model.UserStatus;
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

        // 1.실제 데이터 가져오기
        List<UsersEntity> content = queryFactory
                .selectFrom(user)
                .where(
                        StringUtils.hasText(dto.getKeyword())
                            ? user.email.containsIgnoreCase(dto.getKeyword())
                                .or(user.name.containsIgnoreCase(dto.getKeyword()))
                                .or(user.phone.containsIgnoreCase(dto.getKeyword()))
                            : null,
                        dto.getCreatedAfter() != null
                            ? user.createdAt.goe(dto.getCreatedAfter())
                            : null,
                        dto.getCreatedBefore() != null
                            ? user.createdAt.loe(dto.getCreatedBefore())
                            : null,
                        // searchCondition(user, dto), // 검색 조건 (email, name, phone)
                        providerEq(user, dto.getProvider()), // 로그인 방식 필터 (구글, 카카오 등)
                        statusEq(user, dto.getStatus()) //상태 여부 필터
                )
                .offset(pageable.getOffset())
                .limit(pageable.getPageSize())
                .orderBy(user.createdAt.desc()) // 가입일 최신순 정렬
                .fetch();

        // 2.전체 개수 쿼리 (count)
        JPAQuery<Long> countQuery = queryFactory
                .select(user.count())
                .from(user)
                .where( 
                        StringUtils.hasText(dto.getKeyword())
                            ? user.email.containsIgnoreCase(dto.getKeyword())
                                .or(user.name.containsIgnoreCase(dto.getKeyword()))
                                .or(user.phone.containsIgnoreCase(dto.getKeyword()))
                            : null,
                        dto.getCreatedAfter() != null
                            ? user.createdAt.goe(dto.getCreatedAfter())
                            : null,
                        dto.getCreatedBefore() != null
                            ? user.createdAt.loe(dto.getCreatedBefore())
                            : null,
                        // searchCondition(user, dto),
                        providerEq(user, dto.getProvider()),
                        statusEq(user, dto.getStatus())
                    );
                        
        // pageableExeutionUtils를 사용 시 첫 페이지, 마지막 페이지일 때 count 쿼리를 생략
        return PageableExecutionUtils.getPage(content, pageable, countQuery::fetchOne);
    }

    // private BooleanExpression searchCondition(QUsersEntity user, UserSearchDTO dto) {
    //     String keyword = dto.getKeyword();
    //     if (keyword == null || keyword.isBlank() || dto.getOptions() == null) {
    //         return null; // 검색 조건이 없다면 무시
    //     }
    //     // DTO에 정의된 enum에 따라 분기 처리
    //     switch (dto.getOptions()) {
    //         case EMAIL: return user.email.containsIgnoreCase(keyword);
    //         case NAME: return user.name.containsIgnoreCase(keyword);
    //         case PHONE: return user.phone.containsIgnoreCase(keyword);
    //         default : return null;
    //     }
    // }

    // [필터]로그인 방식 일치 여부 (일반, 카카오, 구글)
    private BooleanExpression providerEq(QUsersEntity user, String provider) {
        // return (provider != null && !provider.isBlank()) ? user.provider.eq(provider) : null;
        if(provider == null || provider.isBlank()) {
            return null; //전체 조회
        }
        if("LOCAL".equalsIgnoreCase(provider)) {
            return user.provider.equalsIgnoreCase("LOCAL")
                    .or(user.provider.isNull())
                    .or(user.provider.eq(""));
        }
    
    return user.provider.equalsIgnoreCase(provider);
}

    // [필터] 계정 상태 (활동, 휴먼, 탈퇴)
    private BooleanExpression statusEq(QUsersEntity user, String status) {
        if(status == null || status.isBlank()) {
            return null; // 전체 조회
        }
        return user.status.eq(UserStatus.valueOf(status));
    }

};
