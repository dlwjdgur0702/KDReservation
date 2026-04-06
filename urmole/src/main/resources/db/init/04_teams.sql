-- TeamEntity 초기 데이터
-- KBO 10개 팀

INSERT IGNORE INTO tbl_team (id, name, foundation_date, team_logo_id, my_team, del_flag, created_at, updated_at)
VALUES
    (1, '두산 베어스', '1982-01-01', 1, false, false, NOW(), NOW()),
    (2, '한화 이글스', '1985-03-01', 2, false, false, NOW(), NOW()),
    (3, 'KIA 타이거즈', '1982-01-01', 3, false, false, NOW(), NOW()),
    (4, '키움 히어로즈', '2008-03-11', 4, false, false, NOW(), NOW()),
    (5, 'KT 위즈', '2013-05-01', 5, false, false, NOW(), NOW()),
    (6, 'LG 트윈스', '1982-01-01', 6, false, false, NOW(), NOW()),
    (7, '롯데 자이언츠', '1975-01-01', 7, false, false, NOW(), NOW()),
    (8, 'NC 다이노스', '2011-05-01', 8, false, false, NOW(), NOW()),
    (9, '삼성 라이온즈', '1982-02-03', 9, true, false, NOW(), NOW()),
    (10, 'SSG 랜더스', '2000-05-01', 10, false, false, NOW(), NOW());
