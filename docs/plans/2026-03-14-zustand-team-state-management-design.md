# Zustand 팀 상태 관리 디자인 문서

**날짜**: 2026-03-14
**작성자**: Claude Code
**범위**: 팀 관리 페이지 상태 관리 Zustand 도입

---

## 1. 개요

### 1.1 목적
현재 `useState`로 관리되는 팀 관련 상태를 Zustand를 사용하여 전역 상태로 관리하고, 컴포넌트를 완전히 분리하여 재사용성을 높인다.

### 1.2 대상
- `pages/admin/team/HomePage.jsx` 및 관련 컴포넌트

### 1.3 요구사항
- Zustand로 팀 관련 상태만 관리 (teams, loading, error)
- 컴포넌트 완전 분리 (버튼, 스피너, 배지 등 모두 개별 컴포넌트)
- Store 완전 모듈화 (types, index, actions, selectors 분리)
- 자동 갱신 (polling) 기능 추가

---

## 2. 폴더 구조

```
main_view/src/
├── store/
│   ├── team/
│   │   ├── types.ts           # Team 타입 정의
│   │   ├── selectors.ts       # 상태 선택자 함수들
│   │   ├── actions.ts         # 비즈니스 로직 (API 호출 등)
│   │   └── index.ts           # Zustand store 정의
│   └── index.ts               # Store 통합 진입점
│
├── components/
│   ├── team/
│   │   ├── TeamHomePage.jsx          # 메인 페이지 컨테이너
│   │   ├── TeamHeader.jsx            # 헤더 섹션
│   │   ├── TeamList.jsx              # 팀 리스트 그리드
│   │   ├── TeamCard.jsx              # 개별 팀 카드
│   │   ├── TeamEmptyState.jsx        # 빈 상태 UI
│   │   ├── TeamCountBadge.jsx        # 팀 카운트 배지
│   │   └── index.jsx                 # 컴포넌트 export
│   │
│   ├── common/
│   │   ├── Button.jsx                # 재사용 버튼
│   │   ├── LoadingSpinner.jsx        # 로딩 스피너
│   │   ├── ErrorState.jsx            # 에러 상태 UI
│   │   └── index.jsx
│   │
│   └── index.ts
│
├── hooks/
│   └── useTeamStore.ts       # Team Store 훅 (선택)
│
└── pages/
    └── admin/
        └── team/
            └── HomePage.jsx   # 기존 파일 (삭제 예정)
```

---

## 3. Zustand Store 구조

### 3.1 타입 정의 (`store/team/types.ts`)

```typescript
export interface Stadium {
  id: number;
  name: string;
  address: string;
  totalSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface StadiumTeam {
  id: number;
  team: Team;
  stadium: Stadium;
  isHome: boolean;
  priority: number;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  foundationDate: string;
  stadiumTeams: StadiumTeam[];
}
```

### 3.2 Store 정의 (`store/team/index.ts`)

```typescript
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Team } from './types';

interface TeamState {
  // 상태
  teams: Team[];
  loading: boolean;
  error: string | null;

  // 액션
  setTeams: (teams: Team[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  teams: [],
  loading: true,
  error: null,
};

export const useTeamStore = create<TeamState>()(
  devtools(
    (set) => ({
      ...initialState,
      setTeams: (teams) => set({ teams }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      reset: () => set(initialState),
    }),
    { name: 'TeamStore' }
  )
);
```

### 3.3 Actions (`store/team/actions.ts`)

```typescript
import { getTeams } from '../../apis/team';
import { useTeamStore } from './index';

export const teamActions = {
  fetchTeams: async () => {
    const { setLoading, setError, setTeams } = useTeamStore.getState();

    try {
      setLoading(true);
      setError(null);
      const data = await getTeams();
      setTeams(data);
    } catch (err) {
      setError(err.message);
      console.error('팀 목록 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  },
};
```

### 3.4 Selectors (`store/team/selectors.ts`)

```typescript
import { useTeamStore } from './index';

export const teamSelectors = {
  useTeams: () => useTeamStore((state) => state.teams),
  useLoading: () => useTeamStore((state) => state.loading),
  useError: () => useTeamStore((state) => state.error),
  useTeamById: (id: number) => useTeamStore((state) =>
    state.teams.find((team) => team.id === id)
  ),
};
```

---

## 4. 컴포넌트 구조

### 4.1 TeamHomePage (메인 컨테이너)

Store 연결 및 자동 갱신 로직만 담당.

### 4.2 공통 컴포넌트

- **Button**: 재사용 가능한 버튼 (primary, secondary, ghost variant)
- **LoadingSpinner**: 로딩 스피너
- **ErrorState**: 에러 상태 UI

### 4.3 팀 컴포넌트

- **TeamHeader**: 헤더 섹션 (제목, 팀 추가 버튼)
- **TeamList**: 팀 리스트 그리드
- **TeamCard**: 개별 팀 카드
- **TeamEmptyState**: 빈 상태 UI
- **TeamCountBadge**: 팀 카운트 배지

---

## 5. 데이터 흐름

```
컴포넌트 → Selector → Store ← Action ← API
                      ↑
                      └─ State Update
```

**상태 업데이트 흐름:**
1. 컴포넌트 mount → `teamActions.fetchTeams()` 호출
2. actions에서 `setLoading(true)`
3. API 호출 (`getTeams`)
4. 성공 시 `setTeams(data)`, 실패 시 `setError(message)`
5. `setLoading(false)`
6. Selector를 구독 중인 컴포넌트들 자동 재렌더링

---

## 6. 마이그레이션 단계

| 단계 | 작업 내용 |
|------|----------|
| 1 | 폴더 구조 생성 + 타입 정의 |
| 2 | Zustand Store 구현 (types, index, actions, selectors) |
| 3 | 공통 컴포넌트 분리 (Button, LoadingSpinner, ErrorState) |
| 4 | 팀 컴포넌트 분리 (TeamCard, TeamList, etc.) |
| 5 | TeamHomePage를 Zustand로 연결 |
| 6 | 라우터에서 기존 HomePage를 TeamHomePage로 교체 |
| 7 | 테스트 및 불필요 코드 제거 |

---

## 7. 추가 기능

### 7.1 자동 갱신 (Polling)
- 30초 간격으로 `fetchTeams()` 자동 호출
- `useEffect` cleanup으로 interval 정리

### 7.2 DevTools
- Zustand DevTools 미들웨어로 상태 변화 추적

---

## 8. 의존성 추가

```bash
npm install zustand
```

---

## 9. 참고 사항

- 기존 HomePage.jsx는 백업용으로 잠시 보존 후 삭제
- 다른 도메인(구장, 일정 등)은 추후 동일 패턴으로 확장 가능
- TypeScript와 JavaScript가 혼용되어 있어 .ts/.tsx 파일로 통합 권장
