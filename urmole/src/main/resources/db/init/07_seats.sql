-- SeatEntity 초기 데이터
-- 섹션별 좌석

INSERT IGNORE INTO tbl_seat (id, row_name, seat_number, col_x, row_y, interrupted_sight, seat_type, section_id, created_at, updated_at)
VALUES
    (1, 'A', 1, 1, 1, false, 'REGULAR', 1, NOW(), NOW()),
    (2, 'A', 2, 2, 1, false, 'REGULAR', 1, NOW(), NOW()),
    (3, 'A', 1, 1, 1, false, 'REGULAR', 2, NOW(), NOW()),
    (4, 'A', 2, 2, 1, false, 'REGULAR', 2, NOW(), NOW());
