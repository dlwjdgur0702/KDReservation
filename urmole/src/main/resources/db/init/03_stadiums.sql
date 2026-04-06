-- StadiumEntity 초기 데이터
-- KBO 10개 구장

INSERT IGNORE INTO tbl_stadium (id, name, address, total_seats, created_at, updated_at, del_flag)
VALUES
    (1, '잠실야구장', '서울 송파구 올림픽로 25', 25000, NOW(), NOW(), false),
    (2, '대전한화생명이글스파크', '대전 중구 대종로480번길 20', 13000, NOW(), NOW(), false),
    (3, '광주-기아 챔피언스 필드', '광주 북구 장동로 35', 20500, NOW(), NOW(), false),
    (4, '고척스카이돔', '서울 구로구 경인로 560', 16744, NOW(), NOW(), false),
    (5, '수원kt위즈파크', '경기 수원시 영통구 매영로 214', 20000, NOW(), NOW(), false),
    (6, '사직야구장', '부산 동래구 사직로 55', 24500, NOW(), NOW(), false),
    (7, '창원NC파크', '경남 창원시 성산구 삼정로 39', 22112, NOW(), NOW(), false),
    (8, '대구삼성라이온즈파크', '대구 수성구 황금로 33', 24000, NOW(), NOW(), false),
    (9, '인천SSG랜더스필드', '인천 남구 문학경기로 30', 23000, NOW(), NOW(), false);
