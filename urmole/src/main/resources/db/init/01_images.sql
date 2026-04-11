-- ImageEntity 초기 데이터
-- KBO 10개 팀 로고 및 뷰포인트 이미지

INSERT IGNORE INTO tbl_images (id, original_file_name, stored_name, url, size, created_at, updated_at)
VALUES
    -- 팀 로고 (1-10)
    (1, 'doosan_bears_logo.png', 'doosan_bears_logo.png', '/logo_images/doosan_bears_logo.png', 10240, NOW(), NOW()),
    (2, 'hanwha_eagles_logo.png', 'hanwha_eagles_logo.png', '/logo_images/hanwha_eagles_logo.png', 10240, NOW(), NOW()),
    (3, 'kia_tigers_logo.png', 'kia_tigers_logo.png', '/logo_images/kia_tigers_logo.png', 10240, NOW(), NOW()),
    (4, 'kiwoom_heroes_logo.png', 'kiwoom_heroes_logo.png', '/logo_images/kiwoom_heroes_logo.png', 10240, NOW(), NOW()),
    (5, 'kt_wiz_logo.png', 'kt_wiz_logo.png', '/logo_images/kt_wiz_logo.png', 10240, NOW(), NOW()),
    (6, 'lg_twins_logo.png', 'lg_twins_logo.png', '/logo_images/lg_twins_logo.png', 10240, NOW(), NOW()),
    (7, 'lotte_giants_logo.png', 'lotte_giants_logo.png', '/logo_images/lotte_giants_logo.png', 10240, NOW(), NOW()),
    (8, 'nc_dinos_logo.png', 'nc_dinos_logo.png', '/logo_images/nc_dinos_logo.png', 10240, NOW(), NOW()),
    (9, 'samsung_lions_logo.png', 'samsung_lions_logo.png', '/logo_images/samsung_lions_logo.png', 10240, NOW(), NOW()),
    (10, 'ssg_landers_logo.png', 'ssg_landers_logo.png', '/logo_images/ssg_landers_logo.png', 10240, NOW(), NOW()),
    -- 뷰포인트 이미지 (11-12)
    (11, 'viewpoint_1.jpg', 'viewpoint_1.jpg', '/images/viewpoint_1.jpg', 20480, NOW(), NOW()),
    (12, 'viewpoint_2.jpg', 'viewpoint_2.jpg', '/images/viewpoint_2.jpg', 20480, NOW(), NOW());
