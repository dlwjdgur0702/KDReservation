-- UsersEntity 초기 데이터
-- 관리자 및 일반 사용자
-- Note: roles는 @ElementCollection으로 별도 테이블 관리되어 SQL 초기화에서 제외
-- 패스워드: 'qwer1234QWER!@#$'
INSERT IGNORE INTO tbl_user (id, email, name, password, phone, phone_verified, provider, provider_id, created_at, updated_at, status)
VALUES
    (1, 'admin@kd.com', '관리자', '$2a$10$msnfKYf.9IaFNOGPejn50.zcMTr0iIYHg34EhehOVbCBpsi2HMnnC', '010-0000-0001', true, 'LOCAL', NULL, NOW(), NOW(), 'ACTIVE'),
    (2, 'user@kd.com', '테스트유저', '$2a$10$msnfKYf.9IaFNOGPejn50.zcMTr0iIYHg34EhehOVbCBpsi2HMnnC', NULL, false, 'LOCAL', NULL, NOW(), NOW(), 'ACTIVE');

-- INSERT IGNORE INTO users_entity_roles (users_entity_id, roles)
-- VALUES
--     (1, 'ADMIN'),
--     (1, 'USER'),
--     (2, 'USER');
