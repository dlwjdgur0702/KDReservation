---
template: plan
version: 1.2
description: PDCA Plan phase document for Admin Login Page
variables:
  - feature: admin-login-page
  - date: 2026-03-19
  - author: Claude
  - project: KDReservation
  - version: 0.0.0
---

# Admin Login Page Planning Document

> **Summary**: `/admin/login` 경로의 관리자 로그인 페이지 구현 - 이메일 로그인 + 이메일/휴대폰 인증
>
> **Project**: KDReservation
> **Version**: 0.0.0
> **Author**: Claude
> **Date**: 2026-03-19
> **Status**: Draft

---

## Executive Summary

| Perspective | Content |
|-------------|---------|
| **Problem** | 현재 `/admin/login` 페이지가 플레이스홀더만 존재하여 실제 로그인/인증 기능이 없음 |
| **Solution** | 이메일 로그인 후 이메일/휴대폰 2차 인증流程 구현 및 화면 이동 |
| **Function/UX Effect** | 1) 이메일 입력 → 2) 인증 수단 선택 (이메일/휴대폰) → 3) 인증 코드 입력 → 4) 인증 완료 후 대시보드 이동 |
| **Core Value** | 2단계 인증을 통한 보안 강화 및 관리자 페이지 안전한 진입 |

---

## 1. Overview

### 1.1 Purpose

현재 플레이스홀더 상태인 관리자 로그인 페이지([LoginPage.jsx](main_view/src/pages/admin/LoginPage.jsx))를 실제 사용 가능한 로그인 페이지로 구현합니다. 이메일 로그인 후 이메일 또는 휴대폰 인증을 통한 2단계 인증 프로세스를 제공합니다.

### 1.2 Background

- 프로젝트는 React + Vite + Tailwind CSS 기반 프론트엔드 구조
- `/admin/login` 라우팅은 이미 설정됨 ([router/index.jsx:26-28](main_view/src/router/index.jsx#L26-L28))
- 기존 컴포넌트 스타일 시스템 활용 가능 ([index.css](main_view/src/index.css))
- react-hook-form, axios 등 필요한 라이브러리 설치됨

### 1.3 Related Documents

- 라우팅 구조: [main_view/src/router/index.jsx](main_view/src/router/index.jsx)
- 테마 스타일: [main_view/src/index.css](main_view/src/index.css)
- 기존 LoginPage: [main_view/src/pages/admin/LoginPage.jsx](main_view/src/pages/admin/LoginPage.jsx)

---

## 2. Scope

### 2.1 In Scope

- [ ] 이메일 로그인 단계 컴포넌트
- [ ] 인증 수단 선택 (이메일 / 휴대폰)
- [ ] 이메일 인증 코드 입력 UI
- [ ] 휴대폰 인증 코드 입력 UI
- [ ] 입력 유효성 검사 (이메일 형식, 휴대폰 번호, 인증 코드)
- [ ] 타이머 기능 (인증 코드 유효시간)
- [ ] 재발송 기능
- [ ] 인증 완료 후 화면 이동 (대시보드)
- [ ] 각 단계별 상태 관리
- [ ] 기존 프로젝트 테마와 디자인 일치

### 2.2 Out of Scope

- 실제 백엔드 API 연동 (UI/UX만 구현, Mock 데이터 사용)
- 세션/토큰 관리
- 소셜 로그인
- 비밀번호 찾기 기능
- 회원가입 기능
- 실제 이메일/문자 발송

---

## 3. Requirements

### 3.1 Functional Requirements

#### 3.1.1 인증 플로우

| 단계 | 설명 | Priority |
|------|------|----------|
| **Step 1** | 이메일 입력 및 "로그인" 버튼 클릭 | High |
| **Step 2** | 인증 수단 선택 (이메일 / 휴대폰) | High |
| **Step 3** | 인증 코드 6자리 입력 | High |
| **Step 4** | 인증 완료 후 `/admin/dashboard` 이동 | High |

#### 3.1.2 상세 기능 요구사항

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | 이메일 입력 폼 및 유효성 검사 (이메일 형식) | High | Pending |
| FR-02 | 인증 수단 선택 UI (이메일/휴대폰 선택) | High | Pending |
| FR-03 | 이메일 인증: 인증 코드 6자리 입력 폼 | High | Pending |
| FR-04 | 휴대폰 인증: 휴대폰 번호 입력 + 인증 코드 6자리 | High | Pending |
| FR-05 | 인증 코드 타이머 (예: 5분, 3분) | Medium | Pending |
| FR-06 | 인증 코드 재발송 기능 | Medium | Pending |
| FR-07 | 각 단계별 에러 메시지 표시 | High | Pending |
| FR-08 | 로딩 상태 표시 (버튼 비활성화 + 스피너) | Medium | Pending |
| FR-09 | 인증 완료 후 리다이렉트 (/admin/dashboard) | High | Pending |
| FR-10 | 기존 프로젝트 스타일 (Tailwind) 적용 | Medium | Pending |
| FR-11 | 반응형 디자인 지원 | Low | Pending |

### 3.2 Non-Functional Requirements

| Category | Criteria | Measurement Method |
|----------|----------|-------------------|
| Performance | 폼 렌더링 < 100ms | Lighthouse |
| Accessibility | 키보드 네비게이션 지원 | Manual testing |
| Browser | Chrome, Firefox, Safari 최신 2버전 | Cross-browser testing |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] 모든 기능 요구사항 구현 완료 (FR-01 ~ FR-11)
- [ ] 이메일 → 인증 수단 선택 → 인증 코드 입력 플로우 완성
- [ ] 입력 유효성 검사 정상 작동
- [ ] 타이머 및 재발송 기능 작동
- [ ] 인증 완료 후 화면 이동 구현
- [ ] 기존 프로젝트 테마와 스타일 일치
- [ ] `/admin/login` 경로 접속 시 페이지 정상 표시

### 4.2 Quality Criteria

- [ ] ESLint 에러 없음
- [ ] TypeScript 타입 안전성 확보
- [ ] 접근성 기본 준수 (label, aria-XXX)
- [ ] 모든 인증 단계가 자연스럽게 연결
- [ ] 에러 상황에서 적절한 피드백 제공

---

## 5. Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| 기존 스타일과 불일치 | Medium | Low | 기존 컴포넌트 스타일 참조 (card, input-field 등) |
| 인증 플로우 상태 관리 복잡성 | Medium | Medium | 단계별 상태 머신 패턴 적용, 상태 명확히 정의 |
| 휴대폰 번호 유효성 검사 오류 가능성 | Medium | Low | libphonenumber-js 라이브러리 고려 또는 간단한 정규식 |
| 타이머 정확성 문제 | Low | Low | setInterval 사용, 컴포넌트 언마운트 시 정리 |
| 반응형 디자인 누락 | Low | Low | Tailwind 반응형 클래스 사용 |

---

## 6. Architecture Considerations

### 6.1 Project Level Selection

| Level | Characteristics | Recommended For | Selected |
|-------|-----------------|-----------------|:--------:|
| **Starter** | Simple structure (`components/`, `lib/`, `types/`) | Static sites, portfolios | ☑️ |
| **Dynamic** | Feature-based modules, BaaS integration | Web apps with backend | ☐ |
| **Enterprise** | Strict layer separation, DI, microservices | High-traffic systems | ☐ |

**Rationale**: 현재 프로젝트는 React + Vite 기반의 간단한 SPA 구조를 가지며, 복잡한 계층 구조 없이 components/pages 폴더 구조를 따릅니다.

### 6.2 Key Architectural Decisions

| Decision | Options | Selected | Rationale |
|----------|---------|----------|-----------|
| Framework | React (already set) | React | 프로젝트 기존 설정 |
| State Management | Context / Zustand / Redux | Local State | 로그인 폼은 컴포넌트 내 상태로 충분 |
| Form Handling | react-hook-form / formik / native | react-hook-form | 이미 설치됨, 좋은 유효성 검사 지원 |
| Styling | Tailwind (already set) | Tailwind | 프로젝트 기존 설정, 커스텀 클래스 활용 |
| API Client | axios / fetch | axios | 이미 설치됨, 추후 API 연동 시 사용 |

### 6.3 Clean Architecture Approach

```
Selected Level: Starter

Folder Structure:
┌──────────────────────────────────────────────────────────────────┐
│ src/                                                              │
│   components/auth/                                                │
│     ├── EmailLoginForm.jsx (new) - 이메일 입력 단계              │
│     ├── AuthMethodSelector.jsx (new) - 인증 수단 선택            │
│     ├── EmailVerificationForm.jsx (new) - 이메일 인증            │
│     ├── PhoneVerificationForm.jsx (new) - 휴대폰 인증            │
│     ├── AuthTimer.jsx (new) - 인증 타이머                        │
│     └── ResendButton.jsx (new) - 재발송 버튼                     │
│   pages/admin/                                                    │
│     └── LoginPage.jsx (modify) - 전체 플로우 관리                │
│   lib/                                                            │
│     └── validation.js (new) - 이메일, 휴대폰 유효성 검사         │
│   types/                                                          │
│     └── auth.ts (new) - 인증 관련 타입 정의                      │
└──────────────────────────────────────────────────────────────────┘
```

---

## 7. Convention Prerequisites

### 7.1 Existing Project Conventions

Check which conventions already exist in the project:

- [x] `CLAUDE.md` has coding conventions section (exists)
- [ ] `docs/01-plan/conventions.md` exists (Phase 2 output)
- [ ] `CONVENTIONS.md` exists at project root
- [x] ESLint configuration (`.eslintrc.*`)
- [x] TypeScript configuration (`tsconfig.json`)

### 7.2 Conventions to Define/Verify

| Category | Current State | To Define | Priority |
|----------|---------------|-----------|:--------:|
| **Naming** | CamelCase for components | 로그인 관련 컴포넌트 네이밍 | Medium |
| **Folder structure** | components/, pages/ | auth 컴포넌트 위치 | Medium |
| **Import order** | Not documented | React → third-party → local | Low |
| **Error handling** | ErrorMessage 컴포넌트 존재 | 폼 에러 표시 패턴 | Medium |

### 7.3 Environment Variables Needed

| Variable | Purpose | Scope | To Be Created |
|----------|---------|-------|:-------------:|
| N/A | 이 기능은 환경변수 불필요 | - | - |

### 7.4 Pipeline Integration

현재 9-phase Development Pipeline 사용하지 않음.

---

## 8. Next Steps

1. [x] Plan 문서 작성 완료
2. [ ] Design 문서 작성 (`/pdca design admin-login-page`)
3. [ ] 구현 시작 (`/pdca do admin-login-page`)

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-19 | Initial draft | Claude |
| 0.2 | 2026-03-19 | 이메일/휴대폰 2단계 인증 플로우 추가 | Claude |
