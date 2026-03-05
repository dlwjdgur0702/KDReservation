# KDReservation Theme Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** TailwindCSS 기반 테마 시스템 구현 - 그린 컬러 팔레트, 시스템 폰트, 관리자 페이지 다크모드 지원

**Architecture:** Tailwind config의 `theme.extend`에 컬러 팔레트와 폰트 설정 추가. 기존 컴포넌트를 새로운 테마 클래스로 마이그레이션. 다크모드는 `darkMode: 'class'`로 활성화하고 관리자 레이아웃에 적용.

**Tech Stack:** TailwindCSS 3.4.19, React 19.2.0, TypeScript

---

## Task 1: Tailwind Config 업데이트

**Files:**
- Modify: `main_view/tailwind.config.js`

**Step 1: tailwind.config.js에 테마 설정 추가**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // 다크모드 class 기반 활성화
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#84B179',    // 메인 컬러
          hover: '#6E9F64',       // 호버 상태
          light: '#A2CB8B',       // 보조 강조
          lighter: '#C7EABB',     // 하이라이트
          accent: '#E8F6BD',      // 배경 포인트
        },
        dark: {
          bg: '#0F172A',          // slate-900
          surface: '#1E293B',     // slate-800
          border: '#334155',      // slate-700
        }
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
      borderRadius: {
        'lg': '0.5rem',   // 8px
        'xl': '0.75rem',  // 12px
      }
    },
  },
  plugins: [],
}
```

**Step 2: 변경사항 확인**

파일이 제대로 수정되었는지 확인합니다.

**Step 3: Commit**

```bash
git add main_view/tailwind.config.js
git commit -m "feat: add theme colors and typography to tailwind config"
```

---

## Task 2: index.css 기본 스타일 추가

**Files:**
- Modify: `main_view/src/index.css`

**Step 1: 기본 스타일 추가**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* 기본 스타일 오버라이드 */
@layer base {
  body {
    @apply bg-background text-text-primary antialiased;
  }

  /* 다크모드 기본 스타일 */
  .dark body {
    @apply bg-dark-bg text-white;
  }
}

/* 커스텀 컴포넌트 클래스 */
@layer components {
  .btn-primary {
    @apply bg-primary hover:bg-primary-hover text-white rounded-lg px-6 py-3 font-medium transition-colors;
  }

  .btn-secondary {
    @apply bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-lg px-6 py-3 font-medium transition-colors;
  }

  .btn-outline {
    @apply border border-gray-300 text-gray-700 hover:border-primary hover:text-primary rounded-lg px-6 py-3 font-medium transition-colors;
  }

  .card {
    @apply bg-white rounded-xl shadow-sm border border-gray-100 p-6;
  }

  .input-field {
    @apply w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all;
  }

  .badge {
    @apply px-3 py-1 rounded-full text-sm font-medium;
  }

  .badge-success {
    @apply bg-secondary text-gray-800;
  }

  .badge-warning {
    @apply bg-yellow-100 text-yellow-800;
  }

  .badge-error {
    @apply bg-red-100 text-red-800;
  }
}
```

**Step 2: 변경사항 확인**

**Step 3: Commit**

```bash
git add main_view/src/index.css
git commit -m "feat: add base styles and component classes to index.css"
```

---

## Task 3: AdminLayout 다크모드 적용

**Files:**
- Modify: `main_view/src/layouts/AdminLayout.jsx`

**Step 1: AdminLayout에 다크모드 클래스 추가**

```jsx
import { NavLink } from 'react-router-dom';

const AdminLayout = ({ children }) => {
    const menuItems = [
        { path: '/admin/dash', label: '대시보드', icon: '📊' },
        { path: '/admin/teams', label: '팀 관리', icon: '⚽' },
        { path: '/admin/stadiums', label: '경기장 관리', icon: '🏟️' },
        { path: '/admin/schedules', label: '경기 일정', icon: '📅' },
        { path: '/admin/users', label: '사용자 관리', icon: '👥' },
        { path: '/admin/reservations', label: '예약 관리', icon: '🎫' },
        { path: '/admin/payments', label: '결제 관리', icon: '💳' },
    ];

    return (
        <div className="flex min-h-screen bg-dark-bg dark">
            {/* Sidebar */}
            <aside className="w-64 bg-dark-surface text-white flex flex-col">
                {/* Logo/Header */}
                <div className="p-4 border-b border-dark-border">
                    <h1 className="text-xl font-bold">KD Admin</h1>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4">
                    <ul className="space-y-2">
                        {menuItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                            isActive
                                                ? 'bg-primary text-white'
                                                : 'text-gray-300 hover:bg-dark-border hover:text-white'
                                        }`
                                    }
                                >
                                    <span className="text-lg">{item.icon}</span>
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-dark-border text-gray-400 text-sm">
                    <p>© 2024 KD Reservation</p>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto p-6">
                {children}
            </main>
        </div>
    );
};

export default AdminLayout;
```

**Step 2: 변경사항 확인**

**Step 3: Commit**

```bash
git add main_view/src/layouts/AdminLayout.jsx
git commit -m "feat: apply dark mode theme to AdminLayout"
```

---

## Task 4: IndexPage 다크모드 적용

**Files:**
- Modify: `main_view/src/pages/admin/IndexPage.jsx`

**Step 1: IndexPage 확인 후 다크모드 적용**

먼저 파일을 확인하고, 필요한 경우 다크모드에 맞게 수정합니다.

**Step 2: Commit**

```bash
git add main_view/src/pages/admin/IndexPage.jsx
git commit -m "feat: apply dark mode to IndexPage"
```

---

## Task 5: DashboardPage 테마 적용

**Files:**
- Modify: `main_view/src/pages/admin/DashboardPage.jsx`

**Step 1: 파일 확인**

먼저 기존 파일 내용을 확인합니다.

**Step 2: 테마 적용**

카드, 버튼, 텍스트에 새로운 테마 클래스를 적용합니다.

```jsx
// 예시시
<div className="card">
  <h2 className="text-2xl font-semibold mb-4">대시보드</h2>
  <button className="btn-primary">새로고침</button>
</div>
```

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/DashboardPage.jsx
git commit -m "feat: apply theme classes to DashboardPage"
```

---

## Task 6: 사용자 페이지 레이아웃 (UserLayout) 생성

**Files:**
- Create: `main_view/src/layouts/UserLayout.jsx`

**Step 1: UserLayout 컴포넌트 생성**

```jsx
import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';

const UserLayout = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 shadow-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <Link to="/" className="text-2xl font-bold text-primary">
                            KD Reservation
                        </Link>
                        <nav className="flex items-center gap-6">
                            <Link to="/matches" className="text-gray-700 hover:text-primary transition-colors">
                                경기 일정
                            </Link>
                            <Link to="/my-reservations" className="text-gray-700 hover:text-primary transition-colors">
                                내 예약
                            </Link>
                            <button className="btn-primary text-sm px-4 py-2">
                                로그인
                            </button>
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main>
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="bg-secondary mt-12 py-8">
                <div className="container mx-auto px-4 text-center text-gray-700">
                    <p>© 2024 KD Reservation. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
};

export default UserLayout;
```

**Step 2: Commit**

```bash
git add main_view/src/layouts/UserLayout.jsx
git commit -m "feat: create UserLayout with light mode theme"
```

---

## Task 7: 라우터에 UserLayout 적용

**Files:**
- Modify: `main_view/src/router/user/userRouter.jsx`

**Step 1: UserLayout 적용**

```jsx
import { Outlet } from 'react-router-dom';
import UserLayout from '../../layouts/UserLayout';

// 예시 구조
const userRoutes = [
    {
        element: <UserLayout />,
        children: [
            // 기존 라우트들
        ]
    }
];

export default userRoutes;
```

**Step 2: Commit**

```bash
git add main_view/src/router/user/userRouter.jsx
git commit -m "feat: apply UserLayout to user routes"
```

---

## Task 8: 테마 동작 테스트

**Files:**
- N/A

**Step 1: 개발 서버 시작**

```bash
cd main_view
npm run dev
```

**Step 2: 브라우저에서 확인**

1. http://localhost:5173/admin - 다크모드가 적용되었는지 확인
2. http://localhost:5173/ - 라이트모드가 적용되었는지 확인
3. 컬러가 #84B179 (primary)로 적용되었는지 확인

**Step 3: Commit (테스트 통과 시)**

```bash
git commit --allow-empty -m "test: verify theme implementation"
```

---

## Task 9: 기존 페이지들 테마 적용 (선택)

**Files:**
- `main_view/src/pages/admin/team/HomePage.jsx`
- `main_view/src/pages/admin/team/TeamIndex.jsx`
- 기타 페이지들

**Step 1: 각 페이지에 테마 클래스 적용**

기존의 `bg-slate-800`, `bg-gray-100` 등을 새로운 테마 클래스로 변경합니다.

**Step 2: 각 페이지별로 커밋**

```bash
git add main_view/src/pages/admin/team/HomePage.jsx
git commit -m "refactor: apply new theme to HomePage"
```

---

## Testing Checklist

- [ ] Tailwind config에 컬러가 정의되어 있는지
- [ ] `bg-primary` 클래스가 #84B179를 적용하는지
- [ ] 관리자 페이지에서 다크모드가 적용되는지
- [ ] 사용자 페이지에서 라이트모드가 적용되는지
- [ ] 버튼 호버 시 색상이 변하는지
- [ ] 입력 필드 포커스 시 primary 컬러 링이 나타나는지

---

## Additional Notes

1. **컬러 참조:** 디자인 문서 참조 - `docs/plans/2026-03-05-theme-design.md`
2. **다크모드 전환:** 추후 필요 시 `darkMode: 'class'`를 활용하여 토글 기능 추가 가능
3. **폰트:** 시스템 기본 폰트 사용으로 별도 import 불필요
