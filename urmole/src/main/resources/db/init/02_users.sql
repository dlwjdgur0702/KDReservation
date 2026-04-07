-- UsersEntity 초기 데이터
-- 관리자 및 일반 사용자
-- Note: roles는 @ElementCollection으로 별도 테이블 관리되어 SQL 초기화에서 제외

-- INSERT IGNORE INTO tbl_user (id, email, name, password, phone, phone_verified, provider, provider_id, created_at, updated_at)
-- VALUES
--     (1, 'admin@urmall.com', '관리자', '$2a$10$placeholderHash', '010-0000-0001', true, NULL, NULL, NOW(), NOW()),
--     (2, 'user@urmall.com', '테스트유저', '$2a$10$placeholderHash', '010-0000-0002', true, NULL, NULL, NOW(), NOW());
