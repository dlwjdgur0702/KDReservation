---
template: design
version: 1.2
description: PDCA Design phase document for Admin Login Page
variables:
  - feature: admin-login-page
  - date: 2026-03-19
  - author: Claude
  - project: KDReservation
  - version: 0.0.0
---

# Admin Login Page Design Document

> **Summary**: 이메일 로그인 후 이메일/휴대폰 2단계 인증 UI/UX 설계
>
> **Project**: KDReservation
> **Version**: 0.0.0
> **Author**: Claude
> **Date**: 2026-03-19
> **Status**: Draft
> **Planning Doc**: [admin-login-page.plan.md](../01-plan/features/admin-login-page.plan.md)

---

## 1. Overview

### 1.1 Design Goals

1. **간결한 사용자 경험**: 4단계 인증 플로우를 직관적으로 구현
2. **기존 스타일 일치**: 프로젝트의 Tailwind CSS + 커스텀 클래스 활용
3. **재사용 가능한 컴포넌트**: 각 인증 단계를 독립 컴포넌트로 분리
4. **확장성**: 추후 소셜 로그인, 비밀번호 찾기 등 추가 기능 대비

### 1.2 Design Principles

- **Single Responsibility Principle**: 각 컴포넌트는 하나의 인증 단계만 담당
- **Composition over Inheritance**: 작은 컴포넌트를 조합하여 전체 플로우 구성
- **Fail-Fast**: 입력 유효성 검사는 즉시 피드백 제공
- **Accessibility**: 키보드 네비게이션, screen reader 지원

---

## 2. Architecture

### 2.1 Component Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                              LoginPage                                   │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                    State Management (useState)                     │  │
│  │  currentStep: 'email' | 'method-select' | 'email-auth' | 'phone-auth'│  │
│  └────────────────────────────────────────────────────────────────────┘  │
│                                                                           │
│  ┌──────────────────────┐  ┌──────────────────────┐                     │
│  │  EmailLoginForm      │  │  AuthMethodSelector  │                     │
│  │  (Step 1)            │  │  (Step 2)            │                     │
│  └──────────────────────┘  └──────────────────────┘                     │
│                                                                           │
│  ┌──────────────────────┐  ┌──────────────────────┐                     │
│  │ EmailVerificationForm│  │ PhoneVerificationForm│                     │
│  │ (Step 3-Email)       │  │ (Step 3-Phone)       │                     │
│  │ ┌──────────────────┐ │  │ ┌──────────────────┐ │                     │
│  │ │   AuthTimer      │ │  │ │   AuthTimer      │ │                     │
│  │ └──────────────────┘ │  │ └──────────────────┘ │                     │
│  │ ┌──────────────────┐ │  │ ┌──────────────────┐ │                     │
│  │ │  ResendButton    │ │  │ │  ResendButton    │ │                     │
│  │ └──────────────────┘ │  │ └──────────────────┘ │                     │
│  └──────────────────────┘  └──────────────────────┘                     │
└──────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Data Flow

```
User Input → Component State → Validation Error?
                                    │
                         No         │         Yes
                          ──────────┴──────────
                                    ↓
                          Update Step/Show Error
                                    ↓
                           Mock API Call (setTimeout)
                                    ↓
                          Next Step / Dashboard Redirect
```

### 2.3 Dependencies

| Component | Depends On | Purpose |
|-----------|-----------|---------|
| `EmailLoginForm` | `LabelTextInput`, `Button` | 이메일 입력 폼 |
| `AuthMethodSelector` | `Button` | 인증 수단 선택 |
| `EmailVerificationForm` | `LabelTextInput`, `AuthTimer`, `ResendButton` | 이메일 인증 |
| `PhoneVerificationForm` | `LabelTextInput`, `AuthTimer`, `ResendButton` | 휴대폰 인증 |
| `AuthTimer` | - | 카운트다운 타이머 |
| `ResendButton` | - | 재발송 버튼 |
| `LoginPage` | All above | 플로우 관리 |

---

## 3. Data Model

### 3.1 Type Definitions

```typescript
// src/types/auth.ts

export type AuthStep =
  | 'email'
  | 'method-select'
  | 'email-auth'
  | 'phone-auth'
  | 'success';

export interface EmailFormState {
  email: string;
  error: string;
}

export interface VerificationFormState {
  code: string;
  error: string;
  remainingTime: number;
}

export interface PhoneFormState extends VerificationFormState {
  phoneNumber: string;
  phoneError: string;
}

export interface AuthState {
  currentStep: AuthStep;
  email: string;
  selectedMethod: 'email' | 'phone' | null;
  verificationCode: string;
  phoneNumber: string;
}

export type AuthAction =
  | { type: 'SET_EMAIL'; payload: string }
  | { type: 'SET_METHOD'; payload: 'email' | 'phone' }
  | { type: 'SET_CODE'; payload: string }
  | { type: 'SET_PHONE'; payload: string }
  | { type: 'NEXT_STEP' }
  | { type: 'RESET' };
```

### 3.2 Validation Rules

```typescript
// src/lib/validation.ts

export const validateEmail = (email: string): string | null => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return '이메일을 입력해주세요.';
  if (!emailRegex.test(email)) return '올바른 이메일 형식이 아닙니다.';
  return null;
};

export const validatePhone = (phone: string): string | null => {
  const phoneRegex = /^01[0-9]-?\d{3,4}-?\d{4}$/;
  if (!phone) return '휴대폰 번호를 입력해주세요.';
  if (!phoneRegex.test(phone)) return '올바른 휴대폰 번호가 아닙니다.';
  return null;
};

export const verifyAuthCode = (code: string): string | null => {
  const codeRegex = /^\d{6}$/;
  if (!code) return '인증 코드를 입력해주세요.';
  if (!codeRegex.test(code)) return '6자리 숫자로 입력해주세요.';
  return null;
};
```

---

## 4. UI/UX Design

### 4.1 Screen Layout

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                     ┌─────────────────────────┐                 │
│                     │                         │                 │
│                     │    [로고 또는 타이틀]    │                 │
│                     │    관리자 로그인        │                 │
│                     │                         │                 │
│                     └─────────────────────────┘                 │
│                                                                 │
│                     ┌─────────────────────────┐                 │
│                     │                         │                 │
│                     │   [컴포넌트 영역]        │                 │
│                     │   - 이메일 입력         │                 │
│                     │   - 인증 수단 선택      │                 │
│                     │   - 인증 코드 입력      │                 │
│                     │                         │                 │
│                     └─────────────────────────┘                 │
│                                                                 │
│                     [진행 상태 표시]                             │
│                     ● ─ ─ ● ─ ─ ● ─ ─ ●                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 User Flow

```
┌─────────┐    ┌──────────────────┐    ┌────────────────────────┐
│  Start  │───▶│ 이메일 입력       │───▶│ 인증 수단 선택          │
└─────────┘    └──────────────────┘    │ (이메일/휴대폰)         │
                                       └────────────────────────┘
                                                 │
                    ┌────────────────────────────┴────────────────┐
                    ↓                                             ↓
          ┌───────────────────┐                     ┌───────────────────┐
          │ 이메일 인증 코드  │                     │ 휴대폰 인증 코드  │
          │ 입력              │                     │ 입력              │
          └───────────────────┘                     └───────────────────┘
                    │                                             │
                    └────────────────────┬────────────────────────┘
                                         ↓
                               ┌───────────────────┐
                               │ 인증 완료         │
                               │ /admin/dashboard  │
                               └───────────────────┘
```

### 4.3 Component List

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `LoginPage` | `src/pages/admin/LoginPage.jsx` | 전체 플로우 상태 관리 |
| `EmailLoginForm` | `src/components/auth/EmailLoginForm.jsx` | 이메일 입력 UI |
| `AuthMethodSelector` | `src/components/auth/AuthMethodSelector.jsx` | 인증 수단 선택 |
| `EmailVerificationForm` | `src/components/auth/EmailVerificationForm.jsx` | 이메일 인증 코드 입력 |
| `PhoneVerificationForm` | `src/components/auth/PhoneVerificationForm.jsx` | 휴대폰 번호 + 인증 코드 입력 |
| `AuthTimer` | `src/components/auth/AuthTimer.jsx` | 카운트다운 (분:초) |
| `ResendButton` | `src/components/auth/ResendButton.jsx` | 재발송 기능 |
| `validation.ts` | `src/lib/validation.ts` | 유효성 검사 유틸리티 |

### 4.4 Style Guide (기존 프로젝트 참조)

```css
/* 기존 index.css 참조 */
.card { bg-white rounded-xl shadow-sm border border-gray-100 p-6 }
.input-field { w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary }
.btn-primary { bg-primary hover:bg-primary-hover text-white rounded-lg px-6 py-3 }

/* 추가: 인증 관련 */
.auth-container { max-w-md mx-auto py-12 }
.auth-title { text-2xl font-bold text-center mb-8 }
.progress-dots { flex justify-center gap-2 my-6 }
.progress-dot { w-2 h-2 rounded-full bg-gray-300 }
.progress-dot.active { bg-primary }
.auth-code-input { text-center letter-spacing-4 }
```

---

## 5. State Management

### 5.1 State Structure (useState)

```javascript
// LoginPage.jsx
const [currentStep, setCurrentStep] = useState('email');
const [email, setEmail] = useState('');
const [selectedMethod, setSelectedMethod] = useState(null);
const [authCode, setAuthCode] = useState('');
const [phoneNumber, setPhoneNumber] = useState('');
const [errors, setErrors] = useState({});
const [isLoading, setIsLoading] = useState(false);
```

### 5.2 State Transitions

```
email ──[이메일 유효성 통과]──▶ method-select
                                  │
                ┌─────────────────┴─────────────────┐
                ↓                                   ↓
         method: 'email'                      method: 'phone'
                ↓                                   ↓
        email-auth ──[인증 성공]──▶          phone-auth ──[인증 성공]──▶
                └─────────────────┬─────────────────┘
                                  ↓
                            redirect /admin/dashboard
```

---

## 6. Error Handling

### 6.1 Error Scenarios

| Scenario | Error Message | Recovery |
|----------|--------------|----------|
| 빈 이메일 | "이메일을 입력해주세요." | 포커스 유지 |
| 잘못된 이메일 형식 | "올바른 이메일 형식이 아닙니다." | 포커스 유지 |
| 빈 인증 코드 | "인증 코드를 입력해주세요." | 포커스 유지 |
| 6자리 아닌 코드 | "6자리 숫자로 입력해주세요." | 포커스 유지 |
| 타이머 만료 | "인증 시간이 만료되었습니다. 재발송해주세요." | 재발송 버튼 활성화 |
| 잘못된 인증 코드 | "인증 코드가 올바르지 않습니다." | 입력 초기화 |

### 6.2 Loading States

- 버튼 클릭 시 로딩 표시
- 버튼 비활성화 + "처리 중..." 텍스트 또는 스피너

---

## 7. Mock API Behavior

### 7.1 API 시뮬레이션

```javascript
// 실제 API 연동 전 Mock 동작
const mockAuthApi = {
  sendEmail: async (email) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`[Mock] Email sent to ${email}`);
    return { success: true };
  },
  verifyEmailCode: async (email, code) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return code === '123456'; // 테스트용 코드
  },
  sendSms: async (phone) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log(`[Mock] SMS sent to ${phone}`);
    return { success: true };
  },
  verifyPhoneCode: async (phone, code) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    return code === '123456'; // 테스트용 코드
  }
};
```

### 7.2 테스트용 인증 코드

- **정상 코드**: `123456`
- **그 외**: 실패 처리

---

## 8. Security Considerations

- [ ] 이메일/휴대폰 정보는 클라이언트 상태만 관리 (백엔드 연동 전)
- [ ] 인증 코드는 입력 시 마스킹 고려 (별도 구현 시)
- [ ] 타이머 만료 후 재발송만 가능
- [ ] 추후 HTTPS, CSRF 토큰 적용 필요

---

## 9. Implementation Guide

### 9.1 File Structure

```
main_view/src/
├── components/auth/
│   ├── EmailLoginForm.jsx           (new)
│   ├── AuthMethodSelector.jsx       (new)
│   ├── EmailVerificationForm.jsx    (new)
│   ├── PhoneVerificationForm.jsx    (new)
│   ├── AuthTimer.jsx                (new)
│   ├── ResendButton.jsx             (new)
│   └── index.jsx                    (new - exports)
├── lib/
│   └── validation.js                (new)
├── types/
│   └── auth.js                      (new - optional)
└── pages/admin/
    └── LoginPage.jsx                (modify)
```

### 9.2 Implementation Order

1. [ ] **Type Definitions**: `types/auth.js` - 상태 타입 정의
2. [ ] **Validation Utility**: `lib/validation.js` - 유효성 검사 함수
3. [ ] **Base Components**: `EmailLoginForm`, `AuthMethodSelector`
4. [ ] **Auth Components**: `EmailVerificationForm`, `PhoneVerificationForm`
5. [ ] **Utility Components**: `AuthTimer`, `ResendButton`
6. [ ] **Integration**: `LoginPage` - 전체 플로우 연결
7. [ ] **Testing**: 각 단계별 사용자 테스트

### 9.3 Component Specifications

#### 9.3.1 EmailLoginForm

```jsx
<EmailLoginForm
  email={email}
  onChange={(email) => setEmail(email)}
  onSubmit={() => setCurrentStep('method-select')}
  error={errors.email}
/>
```

#### 9.3.2 AuthMethodSelector

```jsx
<AuthMethodSelector
  onSelect={(method) => {
    setSelectedMethod(method);
    setCurrentStep(method === 'email' ? 'email-auth' : 'phone-auth');
  }}
/>
```

#### 9.3.3 EmailVerificationForm

```jsx
<EmailVerificationForm
  email={email}
  code={authCode}
  onCodeChange={(code) => setAuthCode(code)}
  onSubmit={handleVerify}
  error={errors.authCode}
  onResend={handleResend}
/>
```

#### 9.3.4 PhoneVerificationForm

```jsx
<PhoneVerificationForm
  phoneNumber={phoneNumber}
  code={authCode}
  onPhoneChange={(phone) => setPhoneNumber(phone)}
  onCodeChange={(code) => setAuthCode(code)}
  onSubmit={handleVerify}
  phoneError={errors.phone}
  codeError={errors.authCode}
  onResend={handleResend}
/>
```

#### 9.3.5 AuthTimer

```jsx
<AuthTimer
  initialMinutes={5}
  onExpire={() => console.log('Timer expired')}
/>
```

---

## 10. Coding Convention Reference

### 10.1 Naming Conventions (프로젝트 기준)

| Target | Rule | Example |
|--------|------|---------|
| Components | PascalCase | `EmailLoginForm`, `AuthTimer` |
| Functions | camelCase | `handleEmailSubmit`, `validateInput` |
| Constants | UPPER_SNAKE_CASE | `AUTH_CODE_LENGTH`, `TIMER_DURATION` |
| Handlers | `handle*` | `handleSubmit`, `handleChange` |
| Callbacks | `on*` | `onSubmit`, `onChange`, `onResend` |

### 10.2 Import Order

```javascript
// 1. React imports
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 2. Third-party libraries
import PropTypes from 'prop-types';

// 3. Internal components (absolute)
import { Button } from '@/components/common/button';
import LabelTextInput from '@/components/input/LabelTextInput';

// 4. Internal utilities
import { validateEmail, verifyAuthCode } from '@/lib/validation';

// 5. Types (optional)
import type { AuthStep } from '@/types/auth';
```

### 10.3 Component Export Pattern

```javascript
// Default export (프로젝트 패턴)
const EmailLoginForm = ({ email, onChange, onSubmit, error }) => {
  // ...
};
export default EmailLoginForm;

// Or named export for index aggregation
export { EmailLoginForm };
```

---

## 11. Test Plan

### 11.1 Test Cases

| TC | Description | Expected Result |
|----|-------------|-----------------|
| TC-01 | 빈 이메일로 로그인 시도 | 에러 메시지 표시 |
| TC-02 | 잘못된 이메일 형식 입력 | 에러 메시지 표시 |
| TC-03 | 올바른 이메일 입력 후 제출 | method-select 단계로 이동 |
| TC-04 | 이메일 인증 선택 | email-auth 단계로 이동 |
| TC-05 | 휴대폰 인증 선택 | phone-auth 단계로 이동 |
| TC-06 | 인증 코드 6자리 미만 입력 | 에러 메시지 표시 |
| TC-07 | 올바른 인증 코드 입력 (123456) | 대시보드로 리다이렉트 |
| TC-08 | 잘못된 인증 코드 입력 | 에러 메시지 표시 |
| TC-09 | 타이머 만료 후 재발송 | 타이머 초기화 |
| TC-10 | 휴대폰 번호 형식 오류 | 에러 메시지 표시 |

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-03-19 | Initial design | Claude |
