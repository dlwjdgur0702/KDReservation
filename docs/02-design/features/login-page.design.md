# Design: 로그인 페이지 기능

## Executive Summary

| 항목 | 내용 |
|------|------|
| **Feature** | 로그인 페이지 (Email Login) |
| **작성일** | 2026-03-19 |
| **참조 문서** | `docs/01-plan/features/login-page.plan.md` |

### 1.3 Value Delivered

| 관점 | 내용 |
|------|------|
| **Problem** | 현재 프로젝트에 로그인 기능이 구현되어 있지 않아 사용자 인증이 불가능하고, 백엔드 API와 연결이 필요함 |
| **Solution** | React Hook Form + Zustand 기반 로그인 페이지 구축 및 백엔드 Email Login API 연동, 쿠키 기반 토큰 저장 |
| **Function UX Effect** | 이메일/비밀번호 입력 폼 제공, 유효성 검사, 로딩 상태 표시, 에러 메시지 표시, 로그인 성공 후 메인 페이지로 리다이렉트 |
| **Core Value** | 백엔드 인증 API와 연결하여 보안된 로그인 기능 제공, Zustand로 인증 상태 관리, 프로젝트 테마와 일치하는 UI |

---

## 1. UI/UX Design

### 1.1 Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    [Login Card]                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │           KD Reservation                       │  │  │
│  │  │           관리자 로그인                         │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │ 이메일                                         │  │  │
│  │  │ [____________________________________________]│  │  │
│  │  │ └─ 에러 메시지 영역 (필요 시)                  │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │ 비밀번호                                       │  │  │
│  │  │ [____________________________________________]│  │  │
│  │  │ └─ 에러 메시지 영역 (필요 시)                  │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │            [로그인]                             │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                                                       │  │
│  │  └─ 전체 에러 메시지 영역 (필요 시)                 │  │
│  │                                                       │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Visual Design Specifications

#### Color Palette
```css
/* Primary Colors */
--primary: #84B179;
--primary-hover: #6E9F64;
--primary-light: #A2CB8B;
--primary-lighter: #C7EABB;
--primary-accent: #E8F6BD;

/* Dark Theme */
--dark-bg: #0F172A;
--dark-surface: #1E293B;
--dark-border: #334155;

/* Semantic Colors */
--error: #EF4444;
--error-bg: rgba(239, 68, 68, 0.1);
--error-border: rgba(239, 68, 68, 0.3);
--success: #84B179;
```

#### Typography
```css
/* Font Family */
font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;      /* 12px - 에러 메시지 */
--text-sm: 0.875rem;     /* 14px - 라벨 */
--text-base: 1rem;       /* 16px - 본문 */
--text-lg: 1.125rem;     /* 18px - 제목 */
--text-xl: 1.25rem;      /* 20px - 대제목 */
--text-2xl: 1.5rem;      /* 24px - 페이지 제목 */
```

#### Border Radius
```css
--radius-lg: 0.5rem;     /* 8px - 입력 필드 */
--radius-xl: 0.75rem;    /* 12px - 카드, 버튼 */
```

#### Spacing
```css
--space-1: 0.25rem;      /* 4px */
--space-2: 0.5rem;       /* 8px */
--space-3: 0.75rem;      /* 12px */
--space-4: 1rem;         /* 16px */
--space-6: 1.5rem;       /* 24px */
--space-8: 2rem;         /* 32px */
```

### 1.3 Component Styling

#### Login Card
```jsx
<div className="
  min-h-screen
  bg-gradient-to-br
  from-slate-900
  via-slate-800
  to-slate-900
  flex
  items-center
  justify-center
  p-6
">
  <div className="
    w-full
    max-w-md
    bg-dark-surface
    rounded-xl
    shadow-2xl
    p-8
    animate-fade-in-up
  ">
    {/* Form Content */}
  </div>
</div>
```

#### Input Field
```jsx
<input className="
  w-full
  px-4
  py-3
  bg-dark-bg/50
  border
  rounded-xl
  text-white
  placeholder-gray-500
  transition-all
  outline-none

  /* Default */
  border-dark-border

  /* Focus */
  focus:border-primary
  focus:ring-2
  focus:ring-primary/20

  /* Error */
  border-red-500/50
  focus:border-red-500
  focus:ring-red-500/20
" />
```

#### Button
```jsx
<button className="
  w-full
  flex
  items-center
  justify-center
  gap-2
  px-6
  py-3
  bg-gradient-to-r
  from-primary
  to-primary-hover
  text-white
  rounded-xl
  font-medium
  transition-all

  /* Hover */
  hover:shadow-lg
  hover:shadow-primary/25

  /* Disabled */
  disabled:opacity-50
  disabled:cursor-not-allowed
">
  {/* Button Content */}
</button>
```

#### Error Message
```jsx
<div className="
  mb-4
  p-4
  bg-red-500/10
  border
  border-red-500/30
  rounded-xl
  animate-fade-in
">
  <p className="text-red-400 text-sm">
    {errorMessage}
  </p>
</div>
```

---

## 2. Component Architecture

### 2.1 Component Tree

```
LoginPage
└── LoginForm
    ├── FormHeader (타이틀, 설명)
    ├── EmailInput
    │   ├── Label
    │   ├── Input (react-hook-form register)
    │   └── ErrorMessage
    ├── PasswordInput
    │   ├── Label
    │   ├── Input (react-hook-form register, type="password")
    │   └── ErrorMessage
    ├── FormError (전체 폼 에러)
    ├── SubmitButton
    │   ├── Button Label
    │   └── LoadingSpinner (로딩 중)
    └── Footer (선택사항)
```

### 2.2 Component Specifications

#### LoginPage (`src/pages/admin/LoginPage.jsx`)
```jsx
interface LoginPageProps {
  // No props - 상위 레벨 페이지
}

function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="flex items-center justify-center p-6">
        <LoginForm />
      </div>
    </div>
  );
}
```

#### LoginForm (`src/components/auth/LoginForm.jsx`)
```jsx
interface LoginFormProps {
  onSuccess?: () => void;  // 로그인 성공 시 콜백
}

function LoginForm({ onSuccess }: LoginFormProps) {
  // react-hook-form
  const { register, handleSubmit, formState, setError } = useForm();
  const { errors, isSubmitting } = formState;

  // zustand auth store
  const { login, loading, error, clearError } = useAuthStore();

  // onSubmit handler
  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password);
      onSuccess?.();
      // redirect to /admin
    } catch (err) {
      setError('root', { type: 'manual', message: err.message });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form Content */}
    </form>
  );
}
```

---

## 3. State Management Design

### 3.1 Zustand Auth Store

#### State Structure (`src/store/auth/types.ts`)
```typescript
export interface User {
  id: number;
  email: string;
  name: string;
  role?: 'admin' | 'user';
}

export interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface AuthActions {
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
}

export type AuthStore = AuthState & AuthActions;
```

#### Store Implementation (`src/store/auth/index.ts`)
```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { AuthStore, User } from './types';

interface AuthStateWithActions extends AuthStore {}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const useAuthStore = create<AuthStateWithActions>()(
  devtools(
    (set, get) => ({
      ...initialState,

      login: async (email: string, password: string) => {
        const { setLoading, setError, setToken, setUser } = get();
        try {
          setLoading(true);
          setError(null);

          // API call
          const response = await loginApi({ email, password });

          // Set token in cookie
          setTokenInCookie(response.token);

          // Update state
          setToken(response.token);
          setUser(response.user);
          set({ isAuthenticated: true });
        } catch (err) {
          const message = err instanceof Error ? err.message : '로그인에 실패했습니다';
          setError(message);
          throw err;
        } finally {
          setLoading(false);
        }
      },

      logout: () => {
        removeTokenFromCookie();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      setLoading: (loading: boolean) => set({ loading }),
      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null }),
      setUser: (user: User | null) => set({ user }),
      setToken: (token: string | null) => set({ token }),
    }),
    { name: 'AuthStore' }
  )
);
```

#### Selectors (`src/store/auth/selectors.ts`)
```typescript
import { useAuthStore } from './index';

export const authSelectors = {
  useUser: () => useAuthStore((state) => state.user),
  useToken: () => useAuthStore((state) => state.token),
  useIsAuthenticated: () => useAuthStore((state) => state.isAuthenticated),
  useLoading: () => useAuthStore((state) => state.loading),
  useError: () => useAuthStore((state) => state.error),
};
```

#### Actions (`src/store/auth/actions.ts`)
```typescript
import { useAuthStore } from './index';
import { authSelectors } from './selectors';

export const authActions = {
  login: (email: string, password: string) =>
    useAuthStore.getState().login(email, password),

  logout: () => useAuthStore.getState().logout(),

  clearError: () => useAuthStore.getState().clearError(),
};

export { authSelectors };
```

---

## 4. Form Validation Design

### 4.1 Validation Schema

#### React Hook Form Configuration
```jsx
const {
  register,
  handleSubmit,
  formState: { errors, isSubmitting },
  setError,
  clearErrors,
} = useForm({
  mode: 'onChange',      // 실시간 검증
  defaultValues: {
    email: '',
    password: '',
  },
});
```

#### Field Validations
```jsx
// Email Validation
register('email', {
  required: '이메일을 입력해주세요',
  pattern: {
    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    message: '올바른 이메일 형식이 아닙니다',
  },
})

// Password Validation
register('password', {
  required: '비밀번호를 입력해주세요',
  minLength: {
    value: 8,
    message: '비밀번호는 8자 이상이어야 합니다',
  },
})
```

### 4.2 Error Display Strategy

```
┌─ Error Display Priority ─────────────────────────────┐
│                                                       │
│  1. Field-level Errors (실시간)                        │
│     - Email format error                              │
│     - Password length error                           │
│                                                       │
│  2. Form-level Errors (제출 후)                        │
│     - Invalid credentials (401)                       │
│     - Server error (500)                              │
│     - Network error                                   │
│                                                       │
│  3. Display Location                                  │
│     - Field errors: 해당 입력 필드 아래                │
│     - Form errors: 폼 상단 (alert box)                │
│                                                       │
└───────────────────────────────────────────────────────┘
```

---

## 5. API Integration Design

### 5.1 API Module (`src/apis/auth.js`)

```javascript
import api from './axios';

/**
 * 로그인 API
 * @param {string} email - 이메일
 * @param {string} password - 비밀번호
 * @returns {Promise<{token: string, user: User}>}
 */
export const login = async (email, password) => {
  const response = await api.post('/auth/login', {
    email,
    password,
  });
  return response.data;
};

/**
 * 로그아웃 API
 * @returns {Promise<void>}
 */
export const logout = async () => {
  await api.post('/auth/logout');
};

/**
 * 토큰 갱신 API
 * @param {string} refreshToken - 리프레시 토큰
 * @returns {Promise<{token: string}>}
 */
export const refreshToken = async (refreshToken) => {
  const response = await api.post('/auth/refresh', {
    refreshToken,
  });
  return response.data;
};

/**
 * 현재 사용자 정보 조회
 * @returns {Promise<User>}
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};
```

### 5.2 Cookie Management

```javascript
// src/utils/cookie.js

const COOKIE_NAME = 'token';
const COOKIE_OPTIONS = {
  path: '/',
  maxAge: 7 * 24 * 60 * 60,  // 7 days
  SameSite: 'Strict',
  Secure: process.env.NODE_ENV === 'production',
};

export const setTokenInCookie = (token) => {
  const options = Object.entries(COOKIE_OPTIONS)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
  document.cookie = `${COOKIE_NAME}=${token}; ${options}`;
};

export const getTokenFromCookie = () => {
  const name = `${COOKIE_NAME}=`;
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length);
    }
  }
  return null;
};

export const removeTokenFromCookie = () => {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
};
```

### 5.3 Axios Interceptor Update

```javascript
// src/apis/axios.js (수정 필요)

import { getTokenFromCookie } from '@/utils/cookie';

// 요청 인터셉터 - 쿠키에서 토큰 읽기
api.interceptors.request.use(
  (config) => {
    const token = getTokenFromCookie();  // localStorage → cookie 변경
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 응답 인터셉터 - 401 에러 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 인증 실패 처리
      removeTokenFromCookie();
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);
```

---

## 6. State Flow Diagram

### 6.1 Login Flow

```
┌────────────────────────────────────────────────────────────┐
│                       Login Flow                           │
└────────────────────────────────────────────────────────────┘

  User Input
      │
      ▼
┌─────────────────┐
│  Form Submit    │
│  (handleSubmit) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────┐
│  Validate Form  │────▶│  Field Error │
│  (rhf)          │     │  Display     │
└────────┬────────┘     └──────────────┘
         │ Valid
         ▼
┌─────────────────┐
│  Set Loading    │
│  (true)         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Call API       │
│  /auth/login    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌──────┐  ┌──────────┐
│ 200  │  │  401/500 │
│ OK   │  │  Error   │
└──┬───┘  └─────┬────┘
   │            │
   ▼            ▼
┌──────┐   ┌──────────┐
│ Set  │   │ Set Error│
│ Token│   │ Message  │
│ User │   └──────────┘
│ Auth │
│=true │
└──┬───┘
   │
   ▼
┌──────────┐
│ Redirect │
│ /admin   │
└──────────┘
```

### 6.2 State Transitions

```
┌─────────────────────────────────────────────────────────────┐
│                    Auth State Transitions                   │
└─────────────────────────────────────────────────────────────┘

  [IDLE]──────┐
      │       │
      │       ▼ Initial Load
      │  ┌──────────┐
      │  │ LOADING  │◀─────┐
      │  └────┬─────┘      │
      │       │            │ Retry
      │       ▼            │
      │  ┌──────────┐      │
      │  │ SUCCESS  │──────┘
      │  └──────────┘
      │       │
      │       ▼
      │  ┌──────────┐
      └─▶│ AUTHED   │
         └────┬─────┘
              │
              ▼
         ┌─────────┐
         │ LOGOUT  │
         └────┬────┘
              │
              ▼
         [IDLE]
              │
              ▼
         ┌──────────┐
         │  ERROR   │
         └──────────┘
```

---

## 7. Error Handling Design

### 7.1 Error Types

| Error Type | HTTP Code | User Message | Action |
|------------|-----------|--------------|--------|
| Invalid Credentials | 401 | "이메일 또는 비밀번호가 올바르지 않습니다" | 재시도 |
| Network Error | - | "네트워크 연결을 확인해주세요" | 재시도 |
| Server Error | 500 | "서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요" | 재시도 |
| Validation Error | 400 | 필드별 에러 메시지 | 입력 수정 |

### 7.2 Error Display UI

```jsx
// Form-level Error (alert box)
{errors.root && (
  <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
    <div className="flex items-start gap-3">
      <svg className="w-5 h-5 text-red-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
      </svg>
      <p className="text-red-400 text-sm">{errors.root.message}</p>
    </div>
  </div>
)}

// Field-level Error
{errors.email && (
  <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
)}
```

---

## 8. Security Considerations

### 8.1 Security Checklist

| 항목 | 구현 | 상세 |
|------|------|------|
| 비밀번호 마스킹 | ✅ | `type="password"` |
| HTTPS 통신 | ✅ | 프로덕션 환경 |
| 쿠키 보안 | ✅ | `SameSite=Strict`, `Secure` (프로덕션) |
| 토큰 만료 | ✅ | 7일 (서버 설정과 일치) |
| XSS 방지 | ✅ | React 자동 이스케이프 |
| CSRF 방지 | ✅ | SameSite 쿠키 |

### 8.2 Password Input Security

```jsx
<input
  type="password"
  autoComplete="current-password"
  {...register('password', {
    required: '비밀번호를 입력해주세요',
    minLength: {
      value: 8,
      message: '비밀번호는 8자 이상이어야 합니다',
    },
  })}
/>
```

---

## 9. Accessibility

### 9.1 A11y Checklist

| 항목 | 구현 |
|------|------|
| 키보드 네비게이션 | ✅ Tab 이동 |
| 포커스 표시 | ✅ focus:ring |
| 라벨 연결 | ✅ htmlFor + id |
| 에러 알림 | ✅ aria-invalid, aria-describedby |
| 로딩 상태 | ✅ aria-busy |

### 9.2 A11y Implementation

```jsx
<form onSubmit={handleSubmit(onSubmit)} aria-labelledby="login-heading">
  <h2 id="login-heading" className="sr-only">로그인 폼</h2>

  <div>
    <label htmlFor="email" className="...">이메일</label>
    <input
      id="email"
      type="email"
      aria-invalid={errors.email ? 'true' : 'false'}
      aria-describedby={errors.email ? 'email-error' : undefined}
      {...register('email')}
    />
    {errors.email && (
      <span id="email-error" role="alert" className="...">
        {errors.email.message}
      </span>
    )}
  </div>
</form>
```

---

## 10. Responsive Design

### 10.1 Breakpoints

```css
/* Mobile First */
@media (min-width: 640px)  { /* sm */ }
@media (min-width: 768px)  { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
```

### 10.2 Layout Variations

```
Mobile (< 640px):
┌─────────────────┐
│   Login Card    │
│  (width: 100%)  │
└─────────────────┘

Tablet (≥ 640px):
┌─────────────────┐
│   Login Card    │
│  (max-w-md)     │
└─────────────────┘

Desktop (≥ 1024px):
┌─────────────────┐
│   Login Card    │
│  (max-w-md)     │
│  (centered)     │
└─────────────────┘
```

---

## 11. Animation & Transitions

### 11.1 Page Entry Animation

```css
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.5s ease-out forwards;
}
```

### 11.2 State Transitions

```css
/* Input Focus */
input {
  transition: all 0.2s ease-in-out;
}

/* Button Hover */
button {
  transition: all 0.2s ease-in-out;
}

/* Error Fade In */
.error-message {
  animation: fadeIn 0.3s ease-out;
}
```

---

## 12. Implementation Checklist

### Phase 1: Store & API
- [ ] `src/store/auth/types.ts` 생성
- [ ] `src/store/auth/index.ts` 생성
- [ ] `src/store/auth/selectors.ts` 생성
- [ ] `src/store/auth/actions.ts` 생성
- [ ] `src/store/index.ts` export 추가
- [ ] `src/apis/auth.js` 생성
- [ ] `src/utils/cookie.js` 생성

### Phase 2: Components
- [ ] `src/components/auth/LoginForm.jsx` 생성
- [ ] `src/components/auth/index.jsx` 생성
- [ ] `src/components/index.ts` export 추가

### Phase 3: Page Update
- [ ] `src/pages/admin/LoginPage.jsx` 업데이트

### Phase 4: Axios Update
- [ ] `src/apis/axios.js` 쿠키 기반 토큰 읽기로 변경

---

**문서 버전:** 1.0
**마지막 수정:** 2026-03-19
**참조:** `docs/01-plan/features/login-page.plan.md`
