# KDReservation Theme Design Document

**Date:** 2026-03-05
**Project:** KDReservation - 스포츠 경기장 예약 시스템
**Design Type:** Theme System

---

## 1. Overview

KDReservation은 스포츠 경기장 예약 시스템으로, **에너지와 성장(Sports, Dynamic, Modern)** 느낌을 전달하는 그린 기반 테마를 사용합니다.

### Tech Stack
- React 19.2.0 + TypeScript
- TailwindCSS 3.4.19
- React Router DOM 7.13.1

---

## 2. Color System

### Base Colors (Green Palette)
| Hex | Color Name | Usage |
|-----|------------|-------|
| #84B179 | Primary | 주요 버튼, 강조 요소, 활성 상태 |
| #6E9F64 | Primary Hover | 버튼 호버 상태 |
| #A2CB8B | Primary Light | 보조 강조, 배경 포인트 |
| #C7EABB | Secondary | 카드 배경, 하이라이트 |
| #E8F6BD | Accent | 페이지 배경, 섹션 구분 |

### Light Mode (User Pages)
| Token | Hex | Usage |
|-------|-----|-------|
| background | #FFFFFF | 메인 배경 |
| text-primary | #1F2937 | 본문 텍스트 |
| text-secondary | #6B7280 | 보조 텍스트 |
| border | #E5E7EB | 경계선 |

### Dark Mode (Admin Pages)
| Token | Hex | Usage |
|-------|-----|-------|
| dark-bg | #0F172A | 메인 배경 |
| dark-surface | #1E293B | 카드, 사이드바 |
| dark-border | #334155 | 경계선 |
| text-primary-dark | #F9FAFB | 본문 텍스트 |
| text-secondary-dark | #94A3B8 | 보조 텍스트 |

---

## 3. Typography

### Font Family
시스템 기본 폰트 사용 (가볍고 빠름):
```css
system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial
```

### Type Scale
| Tailwind | Size | Weight | Usage |
|----------|------|--------|-------|
| text-4xl | 36px | bold | 페이지 제목 (H1) |
| text-3xl | 30px | semibold | 섹션 제목 (H2) |
| text-2xl | 24px | semibold | 카드 제목 (H3) |
| text-xl | 20px | medium | 소제목 |
| text-base | 16px | normal | 본문 텍스트 |
| text-sm | 14px | normal | 보조 텍스트, 라벨 |
| text-xs | 12px | medium | 캡션, 주의사항 |

### Line Height
- 제목: `leading-tight` (1.25)
- 본문: `leading-relaxed` (1.625)

---

## 4. Component Styles

### Button
| Type | Classes |
|------|---------|
| Primary | `bg-primary hover:bg-primary-hover text-white rounded-lg px-6 py-3 font-medium transition-colors` |
| Secondary | `bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-lg px-6 py-3 font-medium transition-colors` |
| Outline | `border border-gray-300 text-gray-700 hover:border-primary hover:text-primary rounded-lg px-6 py-3 font-medium transition-colors` |
| Disabled | `bg-gray-300 text-gray-500 rounded-lg px-6 py-3 font-medium cursor-not-allowed` |

### Card
```
bg-white rounded-xl shadow-sm border border-gray-100 p-6
```

### Input
```
w-full px-4 py-3 rounded-lg border border-gray-300
focus:border-primary focus:ring-2 focus:ring-primary/20
outline-none transition-all
```

### Badge
```
px-3 py-1 rounded-full text-sm font-medium
```
- Success: `bg-secondary text-gray-800`
- Warning: `bg-yellow-100 text-yellow-800`
- Error: `bg-red-100 text-red-800`

---

## 5. Spacing & Layout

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

## 6. Border Radius

| Name | Size | Usage |
|------|------|-------|
| rounded-lg | 8px | 기본 버튼, 입력 필드 |
| rounded-xl | 12px | 카드, 모달 |
| rounded-full | - | 배지, 아바타 |

---

## 7. Implementation

### Tailwind Config Extension
```javascript
// tailwind.config.js
export default {
  darkMode: 'class', // 관리자 페이지에서 다크모드 사용
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#84B179',
          hover: '#6E9F64',
          light: '#A2CB8B',
          lighter: '#C7EABB',
          accent: '#E8F6BD',
        },
        dark: {
          bg: '#0F172A',
          surface: '#1E293B',
          border: '#334155',
        }
      },
      fontFamily: {
        sans: [
          'system-ui', '-apple-system', 'BlinkMacSystemFont',
          'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial'
        ],
      },
    },
  },
}
```

### Usage Examples
```jsx
// 사용자 페이지 - Primary Button
<button className="bg-primary hover:bg-primary-hover text-white rounded-lg px-6 py-3">
  예약하기
</button>

// 관리자 페이지 - Dark Mode
<div className="dark">
  <aside className="bg-dark-surface text-white">
    ...
  </aside>
</div>
```

---

## 8. Design Decisions

| Decision | Rationale |
|----------|-----------|
| Tailwind Theme Extension | 프로젝트가 이미 Tailwind 사용 중, 가장 효율적 |
| 시스템 기본 폰트 | 가볍고 빠름, 별도 로딩 없음 |
| 관리자만 다크모드 | 사용자는 가벼운 라이트모드, 관리자는 장시간 사용 고려 |
| Primary 컬러 #84B179 | 에너지와 성장 느낌의 메인 그린 |
| 약간 둥근 모서리 (8px) | 스포츠의 역동성 + 사용성 밸런스 |

---

## 9. Next Steps

1. `tailwind.config.js` 업데이트
2. `index.css` 기본 스타일 정의
3. 기존 컴포넌트 테마 적용
4. 다크모드 전환 로직 추가 (관리자 페이지)
