-- SeatEntity 초기 데이터
-- 섹션별 좌석

INSERT IGNORE INTO tbl_seat (id, row_name, seat_number, col_x, row_y, interrupted_sight, seat_type, section_id, created_at, updated_at)
VALUES
    (1, 'A', NULL, 1, 65, false, 'aisle', 1, NOW(), NOW()),
    (2, 'A', 4, 2, 65, true, 'REGULAR', 1, NOW(), NOW()),
    (3, 'A', 3, 3, 65, false, 'REGULAR', 1, NOW(), NOW()),
    (4, 'A', 2, 4, 65, false, 'REGULAR', 1, NOW(), NOW()),
    (5, 'A', 1, 5, 65, true, 'REGULAR', 1, NOW(), NOW()),
    (6, 'B', 5, 1, 66, false, 'REGULAR', 1, NOW(), NOW()),
    (7, 'B', 4, 2, 66, false, 'REGULAR', 1, NOW(), NOW()),
    (8, 'B', 3, 3, 66, false, 'REGULAR', 1, NOW(), NOW()),
    (9, 'B', 2, 4, 66, false, 'REGULAR', 1, NOW(), NOW()),
    (10, 'B', 1, 5, 66, false, 'REGULAR', 1, NOW(), NOW()),
    (11, 'C', 5, 1, 67, false, 'REGULAR', 1, NOW(), NOW()),
    (12, 'C', 4, 2, 67, false, 'REGULAR', 1, NOW(), NOW()),
    (13, 'C', 3, 3, 67, false, 'REGULAR', 1, NOW(), NOW()),
    (14, 'C', 2, 4, 67, false, 'REGULAR', 1, NOW(), NOW()),
    (15, 'C', 1, 5, 67, false, 'REGULAR', 1, NOW(), NOW()),
    (16, 'D', 5, 1, 68, false, 'REGULAR', 1, NOW(), NOW()),
    (17, 'D', 4, 2, 68, false, 'REGULAR', 1, NOW(), NOW()),
    (18, 'D', 3, 3, 68, false, 'REGULAR', 1, NOW(), NOW()),
    (19, 'D', 2, 4, 68, false, 'REGULAR', 1, NOW(), NOW()),
    (20, 'D', 1, 5, 68, false, 'REGULAR', 1, NOW(), NOW()),
    (21, 'E', 5, 1, 69, false, 'REGULAR', 1, NOW(), NOW()),
    (22, 'E', 4, 2, 69, false, 'REGULAR', 1, NOW(), NOW()),
    (23, 'E', 3, 3, 69, false, 'REGULAR', 1, NOW(), NOW()),
    (24, 'E', 2, 4, 69, false, 'REGULAR', 1, NOW(), NOW()),
    (25, 'E', 1, 5, 69, false, 'REGULAR', 1, NOW(), NOW()),
    (26, 'F', NULL, 1, 70, false, 'aisle', 1, NOW(), NOW()),
    (27, 'F', 4, 2, 70, false, 'REGULAR', 1, NOW(), NOW()),
    (28, 'F', 3, 3, 70, false, 'REGULAR', 1, NOW(), NOW()),
    (29, 'F', 2, 4, 70, false, 'REGULAR', 1, NOW(), NOW()),
    (30, 'F', 1, 5, 70, false, 'REGULAR', 1, NOW(), NOW());
    
    
