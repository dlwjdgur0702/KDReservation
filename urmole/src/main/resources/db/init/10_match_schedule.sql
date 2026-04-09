-- 2026-04-09 14:47:23.000000
-- MatchScheduleEntity 초기 데이터
-- 매치 경기 일정

INSERT IGNORE INTO tbl_match_schedule (id, title, match_id, match_date, status, del_flag, created_at, updated_at)
VALUES
    (1, '1번째 매치', 1, '2026-04-12 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (2, '2번째 매치', 2, '2026-04-13 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (3, '3번째 매치', 3, '2026-04-14 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (4, '4번째 매치', 4, '2026-04-15 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (5, '5번째 매치', 5, '2026-04-16 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (6, '6번째 매치', 6, '2026-04-17 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (7, '7번째 매치', 7, '2026-04-18 18:30:00.000000', 'playBefore', false, NOW(), NOW()),
    (8, '8번째 매치', 8, '2026-04-19 18:30:00.000000', 'playBefore', false, NOW(), NOW());

    
    