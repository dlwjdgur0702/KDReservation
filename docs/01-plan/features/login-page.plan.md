# Plan: 로그인 페이지 기능

## Executive Summary

| 항목 | 내용 |
|------|------|
| **Feature** | 로그인 페이지 (Email Login) |
| **작성일** | 2026-03-19 |
| **예상 기간** | 1-2일 |
| **담당자** | - |

### 1.3 Value Delivered

| 관점 | 내용 |
|------|------|
| **Problem** | 현재 프로젝트에 로그인 기능이 구현되어 있지 않아 사용자 인증이 불가능하고, 백엔드 API와 연결이 필요함 |
| **Solution** | React Hook Form + Zustand 기반 로그인 페이지 구축 및 백엔드 Email Login API 연동, 쿠키 기반 토큰 저장 |
| **Function UX Effect** | 이메일/비밀번호 입력 폼 제공, 유효성 검사, 로딩 상태 표시, 에러 메시지 표시, 로그인 성공 후 메인 페이지로 리다이렉트 |
| **Core Value** | 백엔드 인증 API와 연결하여 보안된 로그인 기능 제공, Zustand로 인증 상태 관리, 프로젝트 테마와 일치하는 UI |

---

## 1. Overview

### 1.1 Background
- 현재 프로젝트에 로그인 페이지가 기본 템플릿만 존재하는 상태
- 백엔드에는 Email Login API가 이미 구현되어 있음
- 프론트엔드에서 API 호출 및 토큰 저장(쿠키)이 필요함

### 1.2 Objectives
1. 이메일/비밀번호 로그인 폼 구현
2. React Hook Form을 사용한 폼 관리
3. Zustand를 사용한 인증 상태 관리
4. 프로젝트 테마와 일치하는 UI/UX 구현
5. 백엔드 API 연동 및 쿠키에 토큰 저장

### 1.3 Scope
**In Scope:**
- 이메일 로그인 기능
- React Hook Form 기반 폼 검증
- Zustand 인증 Store 생성
- 백엔드 API 연동 (POST /api/auth/login)
- 쿠키에 토큰 저장
- 에러 처리 및 로딩 상태 표시

**Out of Scope:**
- 소셜 로그인 (Google, GitHub 등)
- 회원가입 페이지
- 비밀번호 찾기/재설정
- 로그아웃 기능 (별도 기능으로 구현)

---

## 2. Requirements

### 2.1 Functional Requirements

| ID | 요구사항 | 상세 |
|----|----------|------|
| FR-01 | 이메일 입력 | 이메일 형식 검증 포함 |
| FR-02 | 비밀번호 입력 | 최소 8자 이상, 입력 시 마스킹 처리 |
| FR-03 | 폼 검증 | React Hook Form을 사용한 실시간 검증 |
| FR-04 | API 연동 | 백엔드 Email Login API 호출 |
| FR-05 | 토큰 저장 | 로그인 성공 시 쿠키에 토큰 저장 |
| FR-06 | 리다이렉트 | 로그인 성공 후 메인 페이지로 이동 |
| FR-07 | 에러 처리 | 로그인 실패 시 에러 메시지 표시 |

### 2.2 Non-Functional Requirements

| ID | 요구사항 | 상세 |
|----|----------|------|
| NFR-01 | 테마 일치 | 프로젝트 테마 색상/스타일 적용 |
| NFR-02 | 반응형 | 모바일/태블릿/데스크톱 지원 |
| NFR-03 | 접근성 | 키보드 네비게이션 지원 |
| NFR-04 | 보안 | 비밀번호 입력 마스킹, HTTPS 통신 |

### 2.3 UI/UX Requirements

**테마 적용:**
- Primary Color: #84B179 (연두색)
- Dark Background: #0F172A
- Dark Surface: #1E293B
- Border Radius: 0.75rem (xl)
- Font: system-ui

**컴포넌트 구조:**
- 중앙 정렬된 카드 형태 로그인 박스
- 이메일/비밀번호 입력 필드
- 로그인 버튼 (Primary 스타일)
- 에러 메시지 영역
- 로딩 스피너 (요청 중)

---

## 3. Architecture & Design

### 3.1 Component Structure

```
src/
├── pages/
│   └── admin/
│       └── LoginPage.jsx          # 로그인 페이지 컴포넌트
├── components/
│   └── auth/
│       ├── LoginForm.jsx          # 로그인 폼 컴포넌트
│       └── index.jsx              # auth 컴포넌트 export
├── store/
│   └── auth/
│       ├── index.ts               # Auth Store (Zustand)
│       ├── actions.ts             # Auth Actions
│       ├── selectors.ts           # Auth Selectors
│       └── types.ts               # Auth Types
└── apis/
    └── auth.js                    # Auth API 호출 함수
```

### 3.2 State Management (Zustand)

**Auth Store 구조:**
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}
```

### 3.3 Form Validation (React Hook Form)

**검증 규칙:**
```javascript
{
  email: {
    required: "이메일을 입력해주세요",
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: "올바른 이메일 형식이 아닙니다"
    }
  },
  password: {
    required: "비밀번호를 입력해주세요",
    minLength: {
      value: 8,
      message: "비밀번호는 8자 이상이어야 합니다"
    }
  }
}
```

### 3.4 API Integration

**API 명세:**
- **Endpoint:** `POST /api/auth/login`
- **Request:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response (성공):**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "User Name"
    }
  }
  ```
- **Response (실패):**
  ```json
  {
    "message": "이메일 또는 비밀번호가 올바르지 않습니다"
  }
  ```

**토큰 저장 (쿠키):**
```javascript
// 로그인 성공 시
document.cookie = `token=${response.data.token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Strict`;
```

---

## 4. Implementation Plan

### 4.1 Implementation Order

1. **Step 1: Auth Store 생성** (Zustand)
   - `src/store/auth/index.ts`
   - `src/store/auth/types.ts`
   - `src/store/auth/actions.ts`
   - `src/store/auth/selectors.ts`

2. **Step 2: Auth API 생성**
   - `src/apis/auth.js`
   - login 함수 구현

3. **Step 3: LoginForm 컴포넌트 생성**
   - `src/components/auth/LoginForm.jsx`
   - React Hook Form 적용
   - 테마 스타일 적용

4. **Step 4: LoginPage 업데이트**
   - `src/pages/admin/LoginPage.jsx`
   - LoginForm 통합

5. **Step 5: Axios 인터셉터 업데이트**
   - 쿠키에서 토큰 읽기
   - 401 에러 시 로그아웃 처리

### 4.2 Dependencies 확인
- ✅ `react-hook-form`: ^7.71.2 (이미 설치됨)
- ✅ `zustand`: ^5.0.11 (이미 설치됨)
- ✅ `axios`: ^1.13.6 (이미 설치됨)
- ⚠️ 쿠키 관련: `js-cookie` 패키지 추가 고려

### 4.3 Route 설정
- 기존: `/admin/login` → LoginPage
- 유지: 로그인 성공 후 `/admin`으로 리다이렉트

---

## 5. Testing Strategy

### 5.1 Unit Testing
- [ ] Auth Store 액션 테스트
- [ ] LoginForm 컴포넌트 테스트
- [ ] Form Validation 테스트

### 5.2 Integration Testing
- [ ] 로그인 API 호출 테스트
- [ ] 쿠키 저장 확인
- [ ] 리다이렉트 확인

### 5.3 E2E Testing
- [ ] 정상 로그인 시나리오
- [ ] 실패 로그인 시나리오
- [ ] 유효성 검사 테스트

---

## 6. Acceptance Criteria

| ID | 조건 | 확인 방법 |
|----|------|-----------|
| AC-01 | 이메일 형식 검증 | 올바르지 않은 이메일 입력 시 에러 표시 |
| AC-02 | 비밀번호 길이 검증 | 8자 미만 입력 시 에러 표시 |
| AC-03 | 로그인 성공 | 올바른 정보 입력 시 메인 페이지로 이동 |
| AC-04 | 토큰 저장 | 로그인 성공 후 쿠키에 토큰 저장 확인 |
| AC-05 | 에러 처리 | 로그인 실패 시 에러 메시지 표시 |
| AC-06 | 로딩 상태 | API 요청 중 로딩 스피너 표시 |
| AC-07 | 테마 일치 | 프로젝트 테마 색상/스타일 적용 확인 |

---

## 7. Dependencies & Risks

### 7.1 Dependencies
| 항목 | 내용 |
|------|------|
| 백엔드 API | Email Login API가 정상 동작해야 함 |
| 쿠키 정책 | SameSite 설정 필요 |

### 7.2 Risks
| ID | 위험 | 대응 |
|----|------|------|
| R-01 | 백엔드 API 명세 변경 | API 명세 확인 후 구현 |
| R-02 | 쿠키 저장 보안 이슈 | httpOnly, Secure 옵션 고려 |

---

## 8. Notes

- 현재 `axios.js`에서 localStorage에 토큰을 저장 중 → 쿠키로 변경 필요
- 프로젝트에서 이미 `BaseForm`, `LabelTextInput` 컴포넌트를 사용 중 → 이를 참고하여 `LoginForm` 구현
- 로그아웃 기능은 별도 기능으로 추후 구현

---

**문서 버전:** 1.0
**마지막 수정:** 2026-03-19
