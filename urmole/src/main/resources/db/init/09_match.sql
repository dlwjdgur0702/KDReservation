-- MatchEntity 초기 데이터
-- 팀과 팀의 매치를 매치 구장과 함께 생성

INSERT IGNORE INTO tbl_match (id, home_team_id, away_team_id, stadium_id, del_flag, created_at, updated_at)
VALUES
    (1, 10, 1, 9, false, NOW(), NOW()),
    (2, 10, 2, 9, false, NOW(), NOW()),
    (3, 10, 3, 9, false, NOW(), NOW()),
    (4, 10, 4, 9, false, NOW(), NOW()),
    (5, 10, 5, 9, false, NOW(), NOW()),
    (6, 10, 6, 9, false, NOW(), NOW()),
    (7, 10, 7, 9, false, NOW(), NOW()),
    (8, 10, 8, 9, false, NOW(), NOW()),
    (9, 10, 9, 9, false, NOW(), NOW());
    
