-- SeatSectionEntity 초기 데이터
-- 대구삼성라이온즈파크(8) 예시 섹션

INSERT IGNORE INTO tbl_seat_section (id, name, proper_name, floor, price_multiplier, capacity, status, color, stadium_id, created_at, updated_at)
VALUES
    (1, '1루 지정석', '1열', '1층', 1.5, 100, 'ACTIVE', '#FF5733', 8, NOW(), NOW()),
    (2, '3루 프리', 'A구역', '1층', 1.0, 200, 'ACTIVE', '#33FF57', 8, NOW(), NOW());
