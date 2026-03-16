# Zustand 팀 상태 관리 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 팀 관리 페이지의 상태 관리를 Zustand로 도입하고 컴포넌트를 완전히 분리하여 재사용성을 높인다.

**Architecture:** Zustand를 사용하여 팀 관련 상태(teams, loading, error)를 전역 관리하고, 공통/팀 컴포넌트를 완전 분리한다. Store는 types, index, actions, selectors로 완전 모듈화한다.

**Tech Stack:** React, Zustand, Axios, TailwindCSS, Vite

---

## Task 1: Zustand 패키지 설치

**Files:**
- Modify: `package.json`

**Step 1: Zustand 패키지 설치**

Run: `npm install zustand`

Expected: package.json의 dependencies에 "zustand"가 추가됨

**Step 2: 설치 확인**

Run: `npm list zustand`

Expected: zustand@버전번호가 표시됨

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat: install zustand for state management"
```

---

## Task 2: 폴더 구조 생성

**Files:**
- Create: `src/store/team/`
- Create: `src/components/team/`
- Create: `src/components/common/`

**Step 1: store/team 폴더 생성**

Run: `mkdir -p src/store/team`

**Step 2: components/team 폴더 생성**

Run: `mkdir -p src/components/team`

**Step 3: components/common 폴더 생성**

Run: `mkdir -p src/components/common`

**Step 4: 확인**

Run: `ls -la src/store/ src/components/`

Expected: team, common 폴더가 생성됨

**Step 5: Commit**

```bash
git add .
git commit -m "feat: create folder structure for zustand store and components"
```

---

## Task 3: Team 타입 정의

**Files:**
- Create: `src/store/team/types.ts`

**Step 1: 타입 파일 생성**

```typescript
// src/store/team/types.ts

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

export interface TeamState {
  teams: Team[];
  loading: boolean;
  error: string | null;
}
```

**Step 2: Commit**

```bash
git add src/store/team/types.ts
git commit -m "feat: define Team types in store/team/types.ts"
```

---

## Task 4: Zustand Store 생성

**Files:**
- Create: `src/store/team/index.ts`

**Step 1: Store 파일 생성**

```typescript
// src/store/team/index.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Team, TeamState } from './types';

interface TeamStateWithActions extends TeamState {
  setTeams: (teams: Team[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: TeamState = {
  teams: [],
  loading: true,
  error: null,
};

export const useTeamStore = create<TeamStateWithActions>()(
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

**Step 2: 타입 체크**

Run: `npm run build`

Expected: TypeScript 에러 없음

**Step 3: Commit**

```bash
git add src/store/team/index.ts
git commit -m "feat: create zustand store for team state management"
```

---

## Task 5: Team Actions 생성

**Files:**
- Create: `src/store/team/actions.ts`

**Step 1: Actions 파일 생성**

```typescript
// src/store/team/actions.ts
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

**Step 2: 타입 체크**

Run: `npm run build`

Expected: TypeScript 에러 없음

**Step 3: Commit**

```bash
git add src/store/team/actions.ts
git commit -m "feat: create team actions for API calls"
```

---

## Task 6: Team Selectors 생성

**Files:**
- Create: `src/store/team/selectors.ts`

**Step 1: Selectors 파일 생성**

```typescript
// src/store/team/selectors.ts
import { useTeamStore } from './index';

export const teamSelectors = {
  useTeams: () => useTeamStore((state) => state.teams),
  useLoading: () => useTeamStore((state) => state.loading),
  useError: () => useTeamStore((state) => state.error),
  useTeamById: (id: number) =>
    useTeamStore((state) => state.teams.find((team) => team.id === id)),
};
```

**Step 2: 타입 체크**

Run: `npm run build`

Expected: TypeScript 에러 없음

**Step 3: Commit**

```bash
git add src/store/team/selectors.ts
git commit -m "feat: create team selectors for state access"
```

---

## Task 7: Store 통합 진입점 생성

**Files:**
- Create: `src/store/index.ts`

**Step 1: 통합 인덱스 파일 생성**

```typescript
// src/store/index.ts
export { useTeamStore } from './team/index';
export { teamActions } from './team/actions';
export { teamSelectors } from './team/selectors';
export type { Team, Stadium, StadiumTeam, TeamState } from './team/types';
```

**Step 2: 타입 체크**

Run: `npm run build`

Expected: TypeScript 에러 없음

**Step 3: Commit**

```bash
git add src/store/index.ts
git commit -m "feat: create store entry point for exports"
```

---

## Task 8: 공통 Button 컴포넌트 생성

**Files:**
- Create: `src/components/common/Button.jsx`

**Step 1: Button 컴포넌트 생성**

```jsx
// src/components/common/Button.jsx
import PropTypes from 'prop-types';

export const Button = ({ children, onClick, variant = 'default', className = '' }) => {
  const variants = {
    primary: 'bg-primary hover:bg-primary-hover text-white font-bold shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-white font-semibold',
    ghost: 'bg-slate-800/50 hover:bg-slate-800/70 text-slate-300',
  };

  const baseStyles = 'px-6 py-3 rounded-lg transition-all duration-300';

  return (
    <button
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

Button.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
  className: PropTypes.string,
};

Button.defaultProps = {
  variant: 'default',
  className: '',
};
```

**Step 2: Commit**

```bash
git add src/components/common/Button.jsx
git commit -m "feat: create reusable Button component"
```

---

## Task 9: 공통 LoadingSpinner 컴포넌트 생성

**Files:**
- Create: `src/components/common/LoadingSpinner.jsx`

**Step 1: LoadingSpinner 컴포넌트 생성**

```jsx
// src/components/common/LoadingSpinner.jsx
import PropTypes from 'prop-types';

export const LoadingSpinner = ({ message = '로딩 중...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-slate-700 border-t-primary rounded-full animate-spin" />
        <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-r-primary/50 rounded-full animate-spin animation-delay-150" />
      </div>
      <p className="mt-6 text-slate-400 text-sm animate-pulse">{message}</p>
    </div>
  );
};

LoadingSpinner.propTypes = {
  message: PropTypes.string,
};

LoadingSpinner.defaultProps = {
  message: '로딩 중...',
};
```

**Step 2: Commit**

```bash
git add src/components/common/LoadingSpinner.jsx
git commit -m "feat: create reusable LoadingSpinner component"
```

---

## Task 10: 공통 ErrorState 컴포넌트 생성

**Files:**
- Create: `src/components/common/ErrorState.jsx`

**Step 1: ErrorState 컴포넌트 생성**

```jsx
// src/components/common/ErrorState.jsx
import PropTypes from 'prop-types';
import { Button } from './Button';

export const ErrorState = ({ error, onRetry, retryText = '다시 시도' }) => {
  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center backdrop-blur-sm">
      <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-red-400 font-medium">{error}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="ghost" className="mt-4 !bg-red-500/20 hover:!bg-red-500/30 !text-red-400">
          {retryText}
        </Button>
      )}
    </div>
  );
};

ErrorState.propTypes = {
  error: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
  retryText: PropTypes.string,
};

ErrorState.defaultProps = {
  retryText: '다시 시도',
};
```

**Step 2: Commit**

```bash
git add src/components/common/ErrorState.jsx
git commit -m "feat: create reusable ErrorState component"
```

---

## Task 11: 공통 컴포넌트 인덱스 생성

**Files:**
- Create: `src/components/common/index.jsx`

**Step 1: 인덱스 파일 생성**

```jsx
// src/components/common/index.jsx
export { Button } from './Button';
export { LoadingSpinner } from './LoadingSpinner';
export { ErrorState } from './ErrorState';
```

**Step 2: Commit**

```bash
git add src/components/common/index.jsx
git commit -m "feat: create common components entry point"
```

---

## Task 12: TeamHeader 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamHeader.jsx`

**Step 1: TeamHeader 컴포넌트 생성**

```jsx
// src/components/team/TeamHeader.jsx
import { useNavigate } from 'react-router-dom';
import { Button } from '../common';

export const TeamHeader = () => {
  const navigate = useNavigate();

  const handleAddTeam = () => {
    navigate('/admin/teams/add');
  };

  return (
    <header className="mb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-2">
            팀 <span className="text-primary">관리</span>
          </h1>
          <p className="text-slate-400 text-sm">
            스포츠 팀 정보를 관리하고 구장을 연결하세요
          </p>
        </div>
        <Button onClick={handleAddTeam} variant="primary">
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            팀 추가
          </span>
        </Button>
      </div>
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
    </header>
  );
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamHeader.jsx
git commit -m "feat: create TeamHeader component"
```

---

## Task 13: TeamCard 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamCard.jsx`

**Step 1: TeamCard 컴포넌트 생성**

```jsx
// src/components/team/TeamCard.jsx
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const getInitial = (name) => name?.charAt(0).toUpperCase() || '?';

const getHomeStadium = (stadiumTeams) => {
  if (!stadiumTeams || stadiumTeams.length === 0) return null;
  const homeTeam = stadiumTeams.find((st) => st.isHome);
  return homeTeam ? homeTeam.stadium : stadiumTeams[0].stadium;
};

const truncateDescription = (desc, maxLength = 60) => {
  if (!desc) return '등록된 설명이 없습니다';
  return desc.length > maxLength ? desc.substring(0, maxLength) + '...' : desc;
};

export const TeamCard = ({ team, index, animating }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/admin/teams/${team.id}`);
  };

  const initial = getInitial(team.name);
  const stadium = getHomeStadium(team.stadiumTeams);

  return (
    <div
      onClick={handleClick}
      className={`group relative bg-slate-800/50 hover:bg-slate-800/70 border border-slate-700/50 hover:border-primary/50 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 ${animating ? 'opacity-0 animate-fade-in-up' : 'opacity-100'}`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-transparent group-hover:to-transparent transition-all duration-500 pointer-events-none" />

      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
          <span className="text-white font-black text-xl">{initial}</span>
        </div>
        <svg className="w-5 h-5 text-slate-500 group-hover:text-primary group-hover:translate-x-1 transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>

      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-light transition-colors line-clamp-1">
        {team.name}
      </h3>

      <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-2">
        {truncateDescription(team.description)}
      </p>

      {stadium && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="truncate">{stadium.name}</span>
        </div>
      )}

      <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-slate-600 to-transparent group-hover:via-primary/50 transition-colors duration-300" />
    </div>
  );
};

TeamCard.propTypes = {
  team: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  animating: PropTypes.bool,
};

TeamCard.defaultProps = {
  animating: false,
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamCard.jsx
git commit -m "feat: create TeamCard component"
```

---

## Task 14: TeamList 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamList.jsx`

**Step 1: TeamList 컴포넌트 생성**

```jsx
// src/components/team/TeamList.jsx
import { TeamCard } from './TeamCard';

export const TeamList = ({ teams, animating }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {teams.map((team, index) => (
        <TeamCard key={team.id} team={team} index={index} animating={animating} />
      ))}
    </div>
  );
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamList.jsx
git commit -m "feat: create TeamList component"
```

---

## Task 15: TeamEmptyState 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamEmptyState.jsx`

**Step 1: TeamEmptyState 컴포넌트 생성**

```jsx
// src/components/team/TeamEmptyState.jsx
import { useNavigate } from 'react-router-dom';
import { Button } from '../common';

export const TeamEmptyState = () => {
  const navigate = useNavigate();

  const handleAddTeam = () => {
    navigate('/admin/teams/add');
  };

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">등록된 팀이 없습니다</h3>
      <p className="text-slate-500 text-sm mb-6">첫 번째 팀을 등록하여 시작하세요</p>
      <Button onClick={handleAddTeam} variant="primary">
        팀 추가하기
      </Button>
    </div>
  );
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamEmptyState.jsx
git commit -m "feat: create TeamEmptyState component"
```

---

## Task 16: TeamCountBadge 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamCountBadge.jsx`

**Step 1: TeamCountBadge 컴포넌트 생성**

```jsx
// src/components/team/TeamCountBadge.jsx
import PropTypes from 'prop-types';

export const TeamCountBadge = ({ count }) => {
  return (
    <div className="fixed bottom-6 right-6 bg-slate-800/90 backdrop-blur-sm border border-slate-700 rounded-full px-4 py-2 shadow-xl">
      <span className="text-sm text-slate-400">
        총 <span className="text-primary font-bold">{count}</span>개 팀
      </span>
    </div>
  );
};

TeamCountBadge.propTypes = {
  count: PropTypes.number.isRequired,
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamCountBadge.jsx
git commit -m "feat: create TeamCountBadge component"
```

---

## Task 17: 팀 컴포넌트 인덱스 생성

**Files:**
- Create: `src/components/team/index.jsx`

**Step 1: 인덱스 파일 생성**

```jsx
// src/components/team/index.jsx
export { TeamHeader } from './TeamHeader';
export { TeamList } from './TeamList';
export { TeamCard } from './TeamCard';
export { TeamEmptyState } from './TeamEmptyState';
export { TeamCountBadge } from './TeamCountBadge';
```

**Step 2: Commit**

```bash
git add src/components/team/index.jsx
git commit -m "feat: create team components entry point"
```

---

## Task 18: TeamHomePage 컴포넌트 생성

**Files:**
- Create: `src/components/team/TeamHomePage.jsx`

**Step 1: TeamHomePage 컴포넌트 생성**

```jsx
// src/components/team/TeamHomePage.jsx
import { useEffect, useState } from 'react';
import { teamActions, teamSelectors } from '../../store';
import { TeamHeader, TeamList, TeamEmptyState, TeamCountBadge } from './index';
import { LoadingSpinner, ErrorState } from '../common';

const POLLING_INTERVAL = 30000; // 30초

export const TeamHomePage = () => {
  const teams = teamSelectors.useTeams();
  const loading = teamSelectors.useLoading();
  const error = teamSelectors.useError();
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    teamActions.fetchTeams();

    // 자동 갱신 (polling)
    const interval = setInterval(() => {
      teamActions.fetchTeams();
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  // 애니메이션 상태 관리
  useEffect(() => {
    if (!loading) {
      setTimeout(() => setAnimating(false), 100);
    }
  }, [loading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
        <TeamHeader />

        {loading && <LoadingSpinner message="팀 정보를 불러오는 중..." />}
        {error && <ErrorState error={error} onRetry={teamActions.fetchTeams} />}
        {!loading && !error && teams.length === 0 && <TeamEmptyState />}
        {!loading && !error && teams.length > 0 && (
          <>
            <TeamList teams={teams} animating={animating} />
            <TeamCountBadge count={teams.length} />
          </>
        )}
      </div>
    </div>
  );
};
```

**Step 2: Commit**

```bash
git add src/components/team/TeamHomePage.jsx
git commit -m "feat: create TeamHomePage with zustand integration"
```

---

## Task 19: 컴포넌트 통합 인덱스 생성

**Files:**
- Create: `src/components/index.ts`

**Step 1: 컴포넌트 통합 인덱스 생성**

```typescript
// src/components/index.ts
export * from './team';
export * from './common';
```

**Step 2: Commit**

```bash
git add src/components/index.ts
git commit -m "feat: create components entry point"
```

---

## Task 20: 라우터에서 HomePage 교체

**Files:**
- Modify: `src/router/index.jsx`

**Step 1: 라우터 파일 확인 후 HomePage 경로 수정**

기존:
```jsx
import HomePage from '../../pages/admin/team/HomePage';
```

변경:
```jsx
import { TeamHomePage } from '../../components/team/TeamHomePage';
```

그리고 HomePage를 사용하는 경로를 TeamHomePage로 변경:
```jsx
{ path: 'teams', element: <TeamHomePage /> }
```

**Step 2: Commit**

```bash
git add src/router/index.jsx
git commit -m "feat: replace HomePage with TeamHomePage in router"
```

---

## Task 21: 빌드 테스트

**Files:**
- None

**Step 1: 빌드 실행**

Run: `npm run build`

Expected: 빌드 성공, 에러 없음

**Step 2: 개발 서버 실행**

Run: `npm run dev`

Expected: 개발 서버 정상 실행

**Step 3: 브라우저 확인**

1. http://localhost:5173/admin/teams 접속
2. 팀 목록이 정상 표시되는지 확인
3. 팀 추가 버튼 동작 확인
4. 팀 카드 클릭 시 상세 페이지 이동 확인
5. 30초 후 자동 갱신되는지 확인 (브라우저 네트워크 탭에서 확인)

**Step 4: Commit**

```bash
git commit --allow-empty -m "test: verify build and dev server"
```

---

## Task 22: 기존 HomePage 파일 삭제

**Files:**
- Delete: `src/pages/admin/team/HomePage.jsx`

**Step 1: 기존 파일 삭제**

Run: `rm src/pages/admin/team/HomePage.jsx`

**Step 2: 확인**

Run: `ls src/pages/admin/team/`

Expected: HomePage.jsx가 삭제됨

**Step 3: 빌드 재확인**

Run: `npm run build`

Expected: 빌드 성공

**Step 4: Commit**

```bash
git add -A
git commit -m "refactor: remove old HomePage.jsx after zustand migration"
```

---

## Task 23: lint 및 최종 테스트

**Files:**
- None

**Step 1: Lint 실행**

Run: `npm run lint`

Expected: Lint 에러 없음

**Step 2: 기능 테스트 체크리스트**

- [ ] 팀 목록 로딩 시 스피너 표시
- [ ] 팀 목록 정상 표시
- [ ] 에러 발생 시 에러 상태 표시 및 재시도 버튼 동작
- [ ] 빈 상태 시 안내 메시지 표시
- [ ] 팀 추가 버튼 클릭 시 추가 페이지 이동
- [ ] 팀 카드 클릭 시 상세 페이지 이동
- [ ] 팀 카운트 배지 정상 표시
- [ ] 30초 간격 자동 갱신 동작
- [ ] Zustand DevTools에서 상태 변화 확인 가능

**Step 3: 최종 커밋**

```bash
git commit --allow-empty -m "test: complete zustand team state management migration"
```

---

## 완료 체크리스트

- [x] Zustand 패키지 설치
- [x] 폴더 구조 생성 (store/, components/)
- [x] Team 타입 정의
- [x] Zustand Store 생성 (types, index, actions, selectors)
- [x] 공통 컴포넌트 분리 (Button, LoadingSpinner, ErrorState)
- [x] 팀 컴포넌트 분리 (TeamHeader, TeamList, TeamCard, etc.)
- [x] TeamHomePage Zustand 연결 및 자동 갱신
- [x] 라우터에서 HomePage를 TeamHomePage로 교체
- [x] 기존 HomePage.jsx 삭제
- [x] 빌드 및 기능 테스트 완료

---

## 참고 사항

1. **Zustand DevTools**: 브라우저 확장 프로그램 Redux DevTools로 상태 변화를 추적할 수 있습니다.
2. **Polling 간격**: `POLLING_INTERVAL` 상수로 30초로 설정되어 있으며, 필요시 조정 가능합니다.
3. **확장성**: 다른 도메인(구장, 일정 등)도 동일한 패턴으로 추가할 수 있습니다.
4. **타입스크립트**: 점진적으로 .jsx 파일을 .tsx로 변환하여 타입 안전성을 높이는 것을 권장합니다.
