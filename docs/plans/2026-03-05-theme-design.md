# KDReservation Theme Design Document

**Date:** 2026-03-05 (Updated: 2026-03-24)
**Project:** KDReservation - 스포츠 경기장 예약 시스템
**Design Type:** Multi-Theme System (User/Admin)

---

## 1. Overview

KDReservation은 스포츠 경기장 예약 시스템으로, **User 페이지(라이트 모드)**와 **Admin 페이지(다크 모드)**를 위한 별도 테마를 제공합니다.

### Tech Stack
- React 19.2.0 + TypeScript
- TailwindCSS 3.4.19
- React Router DOM 7.13.1

### Theme Files Location
```
main_view/src/theme/
├── userTheme.ts    # User 페이지 전용 테마
├── adminTheme.ts   # Admin 페이지 전용 테마
└── index.ts        # 테마 export 및 유틸리티
```

---

## 2. User Theme (Light Mode)

### Design Philosophy
- **따뜻하고 친근한 분위기**: 베이지 & 그린 컬러 팔레트
- **야구장의 느낌**: 자연스러운 그린 + 따뜻한 베이지 배경
- **가독성**: 높은 대비로 명확한 정보 전달

### Color System

#### Primary Green (User)
| Token | Hex | Usage |
|-------|-----|-------|
| `user-primary` | `#4a7c59` | 주요 버튼, 강조 요소, 활성 상태 |
| `user-primary-hover` | `#3a6346` | 버튼 호버 상태 |
| `user-primary-light` | `#5a8c69` | 보조 강조 |
| `user-primary-lighter` | `#c8e8d0` | 하이라이트 배경 |
| `user-primary-accent` | `#d8f0de` | 페이지 배경 포인트 |

#### Background Beige
| Token | Hex | Usage |
|-------|-----|-------|
| `user-bg` | `#faf6f0` | 메인 페이지 배경 |
| `user-bg-light` | `#fefcf8` | 밝은 배경 |
| `user-bg-dark` | `#f0ece4` | 어두운 베이지 |

#### Card Colors
| Token | Hex | Usage |
|-------|-----|-------|
| `user-card` | `#ffffff` | 기본 카드 배경 |
| `user-card-light` | `#f5f1ea` | 일반 카드 배경 |
| `user-card-featured` | `#f0ece4` | 특별 카드 배경 |

#### Accent Gold
| Token | Hex | Usage |
|-------|-----|-------|
| `user-gold` | `#c4a66a` | 배지, 뱃지, 특별 하이라이트 |
| `user-gold-light` | `#d4b67a` | 밝은 골드 |
| `user-gold-dark` | `#b4965a` | 어두운 골드 |

#### Text Colors (User)
| Token | Hex | Usage |
|-------|-----|-------|
| text-primary | `#1f2937` | 본문 텍스트 |
| text-secondary | `#6b7280` | 보조 텍스트 |
| text-tertiary | `#9ca3af` | 3차 텍스트 |
| text-light | `#d1d5db` | 연한 텍스트 |

---

## 3. Admin Theme (Dark Mode)

### Design Philosophy
- **효율적인 데이터 관리**: 다크 모드로 장시간 작업 최적화
- **명확한 정보 계층**: 높은 대비로 데이터 가독성 확보
- **브랜드 아이덴티티 유지**: Admin 전용 그린 컬러 사용

### Color System

#### Primary Green (Admin)
| Token | Hex | Usage |
|-------|-----|-------|
| `admin-primary` | `#84B179` | 주요 버튼, 강조 요소 |
| `admin-primary-hover` | `#6E9F64` | 버튼 호버 상태 |
| `admin-primary-light` | `#A2CB8B` | 보조 강조 |
| `admin-primary-lighter` | `#C7EABB` | 하이라이트 배경 |
| `admin-primary-accent` | `#E8F6BD` | 페이지 배경 포인트 |

#### Dark Background
| Token | Hex | Usage |
|-------|-----|-------|
| `admin-dark-bg` | `#0F172A` | 메인 배경 |
| `admin-dark-surface` | `#1E293B` | 카드, 사이드바 |
| `admin-dark-border` | `#334155` | 경계선 |
| `admin-dark-hover` | `#334155` | 호버 상태 |

#### Text Colors (Admin)
| Token | Hex | Usage |
|-------|-----|-------|
| text-primary | `#F9FAFB` | 주요 텍스트 |
| text-secondary | `#94A3B8` | 보조 텍스트 |
| text-tertiary | `#64748B` | 3차 텍스트 |
| text-disabled | `#475569` | 비활성 텍스트 |

---

## 4. Typography

### Font Family

#### User Pages
```css
/* Headline (English) */
font-headline: system-ui, -apple-system, sans-serif

/* Headline (Korean) */
font-headline-kr: system-ui, -apple-system, Pretendard, Malgun Gothic, sans-serif

/* Body */
font-body: system-ui, -apple-system, Segoe UI, Roboto, sans-serif
```

#### Admin Pages
```css
/* Sans */
font-sans: system-ui, -apple-system, Segoe UI, Roboto, sans-serif

/* Mono (for code, numbers) */
font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace
```

### Type Scale
| Tailwind | Size | Weight | Usage |
|----------|------|--------|-------|
| text-8xl | 96px | bold | Hero 제목 (User) |
| text-7xl | 72px | bold | 큰 제목 (User) |
| text-6xl | 60px | bold | 페이지 제목 (User) |
| text-5xl | 48px | bold | 섹션 제목 (User) |
| text-4xl | 36px | bold | 페이지 제목 (Admin) |
| text-3xl | 30px | semibold | 섹션 제목 |
| text-2xl | 24px | semibold | 카드 제목 |
| text-xl | 20px | medium | 소제목 |
| text-base | 16px | normal | 본문 텍스트 |
| text-sm | 14px | normal | 보조 텍스트, 라벨 |
| text-xs | 12px | medium | 캡션, 주의사항 |

### Line Height
- 제목: `leading-tight` (1.25)
- 본문: `leading-relaxed` (1.625)

---

## 5. Component Styles

### User Pages

#### Button (User)
| Type | Classes |
|------|---------|
| Primary | `bg-user-primary hover:bg-user-primary-hover text-white rounded-lg px-6 py-3 font-bold transition-colors` |
| Secondary | `bg-white border-2 border-user-primary text-user-primary hover:bg-user-primary hover:text-white rounded-lg px-6 py-3 font-bold transition-colors` |
| Gold | `bg-user-gold text-white rounded-lg px-6 py-3 font-bold hover:opacity-90 transition-opacity` |

#### Card (User)
```
bg-white rounded-xl shadow-sm border border-stone-200 p-6
```

#### Featured Card (User)
```
bg-user-card-featured rounded-xl p-8 border border-stone-200
```

#### Input (User)
```
w-full px-4 py-3 rounded-lg border border-gray-300
focus:border-user-primary focus:ring-2 focus:ring-user-primary/20
outline-none transition-all
```

### Admin Pages

#### Button (Admin)
| Type | Classes |
|------|---------|
| Primary | `bg-admin-primary hover:bg-admin-primary-hover text-white rounded-lg px-6 py-3 font-medium transition-colors` |
| Secondary | `bg-admin-dark-surface border border-admin-dark-border text-white hover:bg-admin-dark-border rounded-lg px-6 py-3 font-medium transition-colors` |

#### Card (Admin)
```
bg-admin-dark-surface rounded-xl shadow-sm border border-admin-dark-border p-6
```

---

## 6. Spacing & Layout

### Spacing Scale
| Tailwind | Size | Usage |
|----------|------|-------|
| gap-2, p-2 | 8px | 작은 요소 간격 |
| gap-3 | 12px | 버튼 그룹 간격 |
| gap-4, p-4 | 16px | 기본 패딩, 간격 |
| gap-6, p-6 | 24px | 카드 패딩, 섹션 간격 |
| gap-8, p-8 | 32px | 페이지 패딩, 큰 섹션 간격 |

### Container
- 최대 너비: `max-w-7xl` (1280px)
- 중간 너비: `max-w-4xl` (896px)
- 기본: `container mx-auto px-4`

### Grid
- 카드 그리드: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- 2단 레이아웃: `grid grid-cols-1 lg:grid-cols-3 gap-6`

### Shadow
- 기본: `shadow-sm`
- 호버: `shadow-md`
- 모달/드롭다운: `shadow-lg`

---

## 7. Border Radius

| Name | Size | Usage |
|------|------|-------|
| rounded-lg | 8px | 기본 버튼, 입력 필드 |
| rounded-xl | 12px | 카드, 모달 |
| rounded-full | - | 배지, 아바타 |

---

## 8. Implementation

### Tailwind Config
```javascript
// tailwind.config.js
export default {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // User Theme Colors
        'user-primary': {
          DEFAULT: '#4a7c59',
          hover: '#3a6346',
          light: '#5a8c69',
          lighter: '#c8e8d0',
          accent: '#d8f0de',
        },
        'user-bg': {
          DEFAULT: '#faf6f0',
          light: '#fefcf8',
          dark: '#f0ece4',
        },
        'user-card': {
          DEFAULT: '#ffffff',
          light: '#f5f1ea',
          featured: '#f0ece4',
        },
        'user-gold': {
          DEFAULT: '#c4a66a',
          light: '#d4b67a',
          dark: '#b4965a',
        },

        // Admin Theme Colors
        'admin-primary': {
          DEFAULT: '#84B179',
          hover: '#6E9F64',
          light: '#A2CB8B',
          lighter: '#C7EABB',
          accent: '#E8F6BD',
        },
        'admin-dark': {
          bg: '#0F172A',
          surface: '#1E293B',
          border: '#334155',
          hover: '#334155',
        },
      },
    },
  },
}
```

### Theme Import
```typescript
// import theme
import { userTheme, adminTheme } from '@/theme';

// use in components
const colors = userTheme.colors;
```

### Usage Examples
```jsx
// User Page - Primary Button
<button className="bg-user-primary hover:bg-user-primary-hover text-white rounded-lg px-6 py-3 font-bold">
  예매하기
</button>

// User Page - Featured Card
<div className="bg-user-card-featured rounded-xl p-8 border border-stone-200">
  {/* content */}
</div>

// Admin Page - Dark Mode Card
<div className="dark bg-admin-dark-surface rounded-xl border border-admin-dark-border p-6">
  {/* content */}
</div>
```

---

## 9. Design Decisions

| Decision | Rationale |
|----------|-----------|
| User/Admin 테마 분리 | 각 페이지의 목적과 사용 환경이 다름 |
| User: 베이지 & 그린 | 야구장의 따뜻하고 친근한 분위기 |
| Admin: 다크 모드 | 장시간 작업과 데이터 관리에 최적화 |
| 시스템 기본 폰트 | 가볍고 빠름, 별도 로딩 없음 |
| User Gold Accent (#c4a66a) | 특별 요소 강조, 프리미엄 느낌 |

---

## 10. Theme File Structure

```
main_view/src/theme/
├── userTheme.ts      # User 페이지 테마 정의
├── adminTheme.ts     # Admin 페이지 테마 정의
└── index.ts          # 통합 export 및 유틸리티
```

### Export Structure
```typescript
// Theme Objects
export { userTheme } from './userTheme';
export { adminTheme } from './adminTheme';

// Type Exports
export type { UserTheme } from './userTheme';
export type { AdminTheme } from './adminTheme';

// Utilities
export const themePrefixes = {
  user: '',
  admin: 'dark',
} as const;
```

---

## 11. Next Steps

1. ✅ `tailwind.config.js` 업데이트 완료
2. ✅ `src/theme/` 디렉토리 생성 완료
3. ✅ User/Admin 테마 정의 완료
4. ⏳ 기존 컴포넌트 테마 적용 (진행중)
5. ⏳ User 페이지: `user-*` 프리픽스 클래스 적용
6. ⏳ Admin 페이지: `admin-*` 프리픽스 클래스 적용
7. ⏳ 테마 전환 컨텍스트/훅 구현 (선택사항)

---

## 12. Migration Guide

### User Pages (Light Mode)
```jsx
// Before
<button className="bg-primary hover:bg-primary-hover text-white">
  예매하기
</button>

// After
<button className="bg-user-primary hover:bg-user-primary-hover text-white font-bold">
  예매하기
</button>
```

### Admin Pages (Dark Mode)
```jsx
// Before
<button className="bg-primary hover:bg-primary-hover text-white">
  저장
</button>

// After
<button className="bg-admin-primary hover:bg-admin-primary-hover text-white font-medium">
  저장
</button>
```

---

## 13. Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-03-05 | 초기 테마 디자인 문서 작성 |
| 2.0 | 2026-03-24 | User/Admin 테마 분리, 베이지 & 골드 컬러 추가 |
