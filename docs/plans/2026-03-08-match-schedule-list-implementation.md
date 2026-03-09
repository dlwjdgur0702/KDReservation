# 경기 일정(Match Schedule) 관리 페이지 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 관리자 포털에서 경기 일정(Match Schedule)을 검색, 필터링, 정렬하여 관리할 수 있는 목록 페이지 구현

**Architecture:** React 컴포넌트 기반 아키텍처, AdminLayout 사용, 백엔드 API 연동, 상태 관리는 useState로

**Tech Stack:** React 19, React Router v7, Tailwind CSS, Axios

---

## 구현 파일 목록

### 새로 생성할 파일
1. `main_view/src/apis/schedule.js` - Schedule API 호출 함수
2. `main_view/src/pages/admin/schedules/ScheduleIndex.jsx` - 경기 일정 목록 페이지
3. `main_view/src/pages/admin/schedules/ListPage.jsx` - 목록 메인 컴포넌트
4. `main_view/src/pages/admin/schedules/components/SearchFilterBar.jsx` - 검색/필터 바 컴포넌트
5. `main_view/src/pages/admin/schedules/components/ScheduleTable.jsx` - 데이터 테이블 컴포넌트
6. `main_view/src/pages/admin/schedules/components/DeleteConfirmModal.jsx` - 삭제 확인 모달
7. `main_view/src/router/admin/children/scheduleRouter.jsx` - 경기 일정 라우터

### 수정할 파일
1. `main_view/src/router/admin/adminRouter.jsx` - 경기 일정 라우터 추가

---

## Task 1: Schedule API 생성

**Files:**
- Create: `main_view/src/apis/schedule.js`

**Step 1: API 파일 생성**

아래 코드를 `main_view/src/apis/schedule.js`에 작성하세요:

```javascript
import axios from './axios';

// 경기 일정 목록 검색
export const searchSchedules = async (searchParams) => {
    const params = new URLSearchParams();

    // null/undefined 값이 아닌 파라미터만 추가
    if (searchParams.keyword) params.append('keyword', searchParams.keyword);
    if (searchParams.title) params.append('title', searchParams.title);
    if (searchParams.homeTeamId) params.append('homeTeamId', searchParams.homeTeamId);
    if (searchParams.awayTeamId) params.append('awayTeamId', searchParams.awayTeamId);
    if (searchParams.stadiumId) params.append('stadiumId', searchParams.stadiumId);
    if (searchParams.createdAfter) params.append('createdAfter', searchParams.createdAfter);
    if (searchParams.createdBefore) params.append('createdBefore', searchParams.createdBefore);
    if (searchParams.sort) params.append('sort', searchParams.sort);
    if (searchParams.isDesc !== undefined) params.append('isDesc', searchParams.isDesc);
    if (searchParams.page !== undefined) params.append('page', searchParams.page);
    if (searchParams.size !== undefined) params.append('size', searchParams.size);

    const response = await axios.get(`/api/schedules/?${params.toString()}`);
    return response.data;
};

// 경기 일정 상세 조회
export const getSchedule = async (id) => {
    const response = await axios.get(`/api/schedules/${id}`);
    return response.data;
};

// 경기 일정 생성
export const createSchedule = async (scheduleData) => {
    const response = await axios.post('/api/schedules/', scheduleData);
    return response.data;
};

// 경기 일정 수정
export const updateSchedule = async (id, scheduleData) => {
    const response = await axios.put(`/api/schedules/${id}`, scheduleData);
    return response.data;
};

// 경기 일정 삭제
export const deleteSchedule = async (id) => {
    await axios.delete(`/api/schedules/${id}`);
};
```

**Step 2: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/apis/schedule.js
git commit -m "feat: add schedule API functions"
```

---

## Task 2: 경기 일정 라우터 생성

**Files:**
- Create: `main_view/src/router/admin/children/scheduleRouter.jsx`
- Modify: `main_view/src/router/admin/adminRouter.jsx`

**Step 1: 라우터 파일 생성**

아래 코드를 `main_view/src/router/admin/children/scheduleRouter.jsx`에 작성하세요:

```javascript
import { lazy } from 'react';

const ListPage = lazy(() => import('../../pages/admin/schedules/ListPage'));

export default [
    {
        index: true,
        element: <ListPage />
    }
];
```

**Step 2: adminRouter 수정**

`main_view/src/router/admin/adminRouter.jsx`를 열고 다음을 추가하세요:

파일 상단 import 구역에 추가:
```javascript
import scheduleRouter from './children/scheduleRouter';
```

adminRouter 배열에 schedules 경로 추가 (DashboardPage 경로 다음에):
```javascript
{
    path: 'schedules',
    element: <Suspense fallback={<LoadingFallback />}><ScheduleIndex /></Suspense>,
    children: scheduleRouter
},
```

그리고 ScheduleIndex import 추가:
```javascript
const ScheduleIndex = lazy(() => import('../../pages/admin/schedules/ScheduleIndex'));
```

**Step 3: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/router/admin/children/scheduleRouter.jsx src/router/admin/adminRouter.jsx
git commit -m "feat: add schedule routes"
```

---

## Task 3: ScheduleIndex 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/ScheduleIndex.jsx`

**Step 1: ScheduleIndex 생성**

아래 코드를 `main_view/src/pages/admin/schedules/ScheduleIndex.jsx`에 작성하세요:

```javascript
import { Outlet } from 'react-router-dom';

const ScheduleIndex = () => {
    return <Outlet />;
};

export default ScheduleIndex;
```

**Step 2: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/pages/admin/schedules/ScheduleIndex.jsx
git commit -m "feat: add ScheduleIndex component"
```

---

## Task 4: SearchFilterBar 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/components/SearchFilterBar.jsx`

**Step 1: SearchFilterBar 컴포넌트 생성**

아래 코드를 `main_view/src/pages/admin/schedules/components/SearchFilterBar.jsx`에 작성하세요:

```javascript
import Icons from '../../../../components/team/Icons';

const SearchFilterBar = ({
    filters,
    onFilterChange,
    onSearch,
    onReset,
    teams = [],
    stadiums = []
}) => {
    return (
        <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl p-6 space-y-5">
            {/* 키워드 검색 */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">키워드 검색</label>
                <div className="relative">
                    <Icons.search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        value={filters.keyword}
                        onChange={(e) => onFilterChange('keyword', e.target.value)}
                        placeholder="키워드 또는 제목으로 검색..."
                        className="w-full pl-12 pr-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white placeholder-gray-500 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                        onKeyPress={(e) => e.key === 'Enter' && onSearch()}
                    />
                </div>
            </div>

            {/* 필터 옵션 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 홈팀 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">홈팀</label>
                    <select
                        value={filters.homeTeamId}
                        onChange={(e) => onFilterChange('homeTeamId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {teams.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                    </select>
                </div>

                {/* 어웨이팀 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">어웨이팀</label>
                    <select
                        value={filters.awayTeamId}
                        onChange={(e) => onFilterChange('awayTeamId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {teams.map(team => (
                            <option key={team.id} value={team.id}>{team.name}</option>
                        ))}
                    </select>
                </div>

                {/* 경기장 필터 */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">경기장</label>
                    <select
                        value={filters.stadiumId}
                        onChange={(e) => onFilterChange('stadiumId', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                    >
                        <option value="">전체</option>
                        {stadiums.map(stadium => (
                            <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* 생성일 범위 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">생성일 시작</label>
                    <input
                        type="datetime-local"
                        value={filters.createdAfter}
                        onChange={(e) => onFilterChange('createdAfter', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">생성일 종료</label>
                    <input
                        type="datetime-local"
                        value={filters.createdBefore}
                        onChange={(e) => onFilterChange('createdBefore', e.target.value)}
                        className="w-full px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                </div>
            </div>

            {/* 정렬 옵션 & 버튼 */}
            <div className="flex flex-col md:flex-row gap-4 items-end md:items-center justify-between">
                <div className="flex gap-4">
                    {/* 정렬 필드 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">정렬</label>
                        <select
                            value={filters.sort}
                            onChange={(e) => onFilterChange('sort', e.target.value)}
                            className="px-4 py-3 bg-dark-bg/50 border border-dark-border rounded-xl text-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none"
                        >
                            <option value="createdAt">생성일</option>
                            <option value="matchDate">경기일</option>
                        </select>
                    </div>

                    {/* 정렬 방향 */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">순서</label>
                        <button
                            type="button"
                            onClick={() => onFilterChange('isDesc', !filters.isDesc)}
                            className={`px-4 py-3 border rounded-xl transition-all ${
                                filters.isDesc
                                    ? 'bg-primary/20 border-primary text-primary'
                                    : 'bg-dark-bg/50 border-dark-border text-gray-400'
                            }`}
                        >
                            {filters.isDesc ? '▼ 내림차순' : '▲ 오름차순'}
                        </button>
                    </div>
                </div>

                {/* 버튼 그룹 */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onReset}
                        className="px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all"
                    >
                        초기화
                    </button>
                    <button
                        type="button"
                        onClick={onSearch}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all"
                    >
                        <Icons.search className="w-5 h-5" />
                        검색
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SearchFilterBar;
```

**Step 2: Icons 컴포넌트에 search 아이콘 추가**

`main_view/src/components/team/Icons.jsx`를 열고 search 아이콘이 있는지 확인 후 없으면 추가:

```javascript
search: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
),
```

**Step 3: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/pages/admin/schedules/components/SearchFilterBar.jsx
git add src/components/team/Icons.jsx
git commit -m "feat: add SearchFilterBar component"
```

---

## Task 5: ScheduleTable 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/components/ScheduleTable.jsx`

**Step 1: ScheduleTable 컴포넌트 생성**

아래 코드를 `main_view/src/pages/admin/schedules/components/ScheduleTable.jsx`에 작성하세요:

```javascript
import Icons from '../../../../components/team/Icons';

const ScheduleTable = ({
    schedules = [],
    loading = false,
    onEdit,
    onDelete
}) => {
    // 경기 상태 계산
    const getMatchStatus = (matchDate) => {
        const now = new Date();
        const match = new Date(matchDate);
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

        if (matchDay < today) return { label: '종료', className: 'bg-gray-500/20 text-gray-400' };
        if (matchDay.getTime() === today.getTime()) return { label: '진행중', className: 'bg-primary/20 text-primary' };
        return { label: '예정', className: 'bg-blue-500/20 text-blue-400' };
    };

    // 날짜 포맷팅
    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    // 제목 생성
    const getTitle = (schedule) => {
        const homeTeam = schedule.homeTeam?.name || '홈팀';
        const awayTeam = schedule.awayTeam?.name || '어웨이팀';
        return `${homeTeam} vs ${awayTeam}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Icons.loading className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    if (schedules.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Icons.calendar className="w-16 h-16 mb-4 opacity-50" />
                <p className="text-lg">경기 일정이 없습니다</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-dark-border/50">
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-16">ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">제목</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-24">홈팀</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-24">어웨이팀</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-28">경기장</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-36">경기일시</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-400 w-20">상태</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-400 w-28">액션</th>
                    </tr>
                </thead>
                <tbody>
                    {schedules.map((schedule) => {
                        const status = getMatchStatus(schedule.matchDate);
                        return (
                            <tr
                                key={schedule.id}
                                className="border-b border-dark-border/30 hover:bg-dark-border/20 transition-colors"
                            >
                                <td className="px-4 py-4 text-sm text-gray-400">{schedule.id}</td>
                                <td className="px-4 py-4 text-sm font-medium text-white">{getTitle(schedule)}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.homeTeam?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.awayTeam?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{schedule.stadium?.name || '-'}</td>
                                <td className="px-4 py-4 text-sm text-gray-300">{formatDateTime(schedule.matchDate)}</td>
                                <td className="px-4 py-4">
                                    <span className={`px-2 py-1 text-xs rounded-full ${status.className}`}>
                                        {status.label}
                                    </span>
                                </td>
                                <td className="px-4 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={() => onEdit(schedule.id)}
                                            className="p-2 text-gray-400 hover:text-primary transition-colors"
                                            title="수정"
                                        >
                                            <Icons.edit className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(schedule.id)}
                                            className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                                            title="삭제"
                                        >
                                            <Icons.trash className="w-5 h-5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default ScheduleTable;
```

**Step 2: Icons에 calendar, edit 아이콘 확인/추가**

`main_view/src/components/team/Icons.jsx`에 다음 아이콘들이 있는지 확인하고 없으면 추가:

```javascript
calendar: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
),
edit: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
    </svg>
),
```

**Step 3: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/pages/admin/schedules/components/ScheduleTable.jsx
git add src/components/team/Icons.jsx
git commit -m "feat: add ScheduleTable component"
```

---

## Task 6: DeleteConfirmModal 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/components/DeleteConfirmModal.jsx`

**Step 1: DeleteConfirmModal 컴포넌트 생성**

아래 코드를 `main_view/src/pages/admin/schedules/components/DeleteConfirmModal.jsx`에 작성하세요:

```javascript
import Icons from '../../../../components/team/Icons';

const DeleteConfirmModal = ({
    isOpen = false,
    scheduleName = '',
    onConfirm,
    onCancel,
    loading = false
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* 백드롭 */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
                onClick={onCancel}
            />

            {/* 모달 */}
            <div className="relative bg-dark-surface border border-dark-border rounded-2xl p-6 w-full max-w-md mx-4 animate-modal-in shadow-2xl">
                {/* 헤더 */}
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                        <Icons.trash className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">경기 일정 삭제</h3>
                        <p className="text-sm text-gray-400 mt-1">이 작업은 되돌릴 수 없습니다</p>
                    </div>
                </div>

                {/* 내용 */}
                <div className="mb-6">
                    <p className="text-gray-300">
                        정말로 <span className="text-white font-medium">{scheduleName}</span> 경기 일정을 삭제하시겠습니까?
                    </p>
                </div>

                {/* 버튼 */}
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 px-4 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        취소
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Icons.loading className="w-5 h-5 animate-spin" />
                                <span>삭제 중...</span>
                            </>
                        ) : (
                            <>
                                <Icons.trash className="w-5 h-5" />
                                <span>삭제</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmModal;
```

**Step 2: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/pages/admin/schedules/components/DeleteConfirmModal.jsx
git commit -m "feat: add DeleteConfirmModal component"
```

---

## Task 7: ListPage 메인 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/ListPage.jsx`

**Step 1: ListPage 컴포넌트 생성**

아래 코드를 `main_view/src/pages/admin/schedules/ListPage.jsx`에 작성하세요:

```javascript
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchSchedules, deleteSchedule } from '../../../../apis/schedule';
import { getTeams } from '../../../../apis/team';
import { getStadiums } from '../../../../apis/stadium';
import Icons from '../../../../components/team/Icons';
import ErrorMessage from '../../../../components/common/ErrorMessage';
import SearchFilterBar from './components/SearchFilterBar';
import ScheduleTable from './components/ScheduleTable';
import DeleteConfirmModal from './components/DeleteConfirmModal';

const ListPage = () => {
    const navigate = useNavigate();

    // 데이터 상태
    const [schedules, setSchedules] = useState([]);
    const [teams, setTeams] = useState([]);
    const [stadiums, setStadiums] = useState([]);

    // 로딩/에러 상태
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 필터 상태
    const [filters, setFilters] = useState({
        keyword: '',
        title: '',
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: '',
        createdAfter: '',
        createdBefore: '',
        sort: 'createdAt',
        isDesc: true
    });

    // 페이징 상태
    const [page, setPage] = useState(0);
    const [size] = useState(10);
    const [totalPages, setTotalPages] = useState(0);

    // 삭제 모달 상태
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        scheduleId: null,
        scheduleName: '',
        loading: false
    });

    // 초기 데이터 로딩
    useEffect(() => {
        fetchTeams();
        fetchStadiums();
        fetchSchedules();
    }, []);

    // 검색 API 호출
    const fetchSchedules = async (searchFilters = filters, currentPage = page) => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                ...searchFilters,
                page: currentPage,
                size
            };

            // 빈 문자열 필터 제거
            Object.keys(params).forEach(key => {
                if (params[key] === '') {
                    delete params[key];
                }
            });

            const response = await searchSchedules(params);
            setSchedules(response.content || response.data || []);
            setTotalPages(response.totalPages || 0);
        } catch (err) {
            setError(err.message || '경기 일정 목록을 불러오는데 실패했습니다.');
            console.error('경기 일정 목록 조회 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    // 팀 목록 조회
    const fetchTeams = async () => {
        try {
            const data = await getTeams();
            setTeams(data || []);
        } catch (err) {
            console.error('팀 목록 조회 실패:', err);
        }
    };

    // 경기장 목록 조회
    const fetchStadiums = async () => {
        try {
            const data = await getStadiums();
            setStadiums(data || []);
        } catch (err) {
            console.error('경기장 목록 조회 실패:', err);
        }
    };

    // 필터 변경 핸들러
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    // 검색 핸들러
    const handleSearch = () => {
        setPage(0);
        fetchSchedules(filters, 0);
    };

    // 초기화 핸들러
    const handleReset = () => {
        const resetFilters = {
            keyword: '',
            title: '',
            homeTeamId: '',
            awayTeamId: '',
            stadiumId: '',
            createdAfter: '',
            createdBefore: '',
            sort: 'createdAt',
            isDesc: true
        };
        setFilters(resetFilters);
        setPage(0);
        fetchSchedules(resetFilters, 0);
    };

    // 페이지 변경 핸들러
    const handlePageChange = (newPage) => {
        setPage(newPage);
        fetchSchedules(filters, newPage);
    };

    // 수정 핸들러
    const handleEdit = (id) => {
        navigate(`/admin/schedules/${id}/edit`);
    };

    // 삭제 모달 열기
    const handleDeleteClick = (id) => {
        const schedule = schedules.find(s => s.id === id);
        const homeTeam = schedule?.homeTeam?.name || '홈팀';
        const awayTeam = schedule?.awayTeam?.name || '어웨이팀';
        setDeleteModal({
            isOpen: true,
            scheduleId: id,
            scheduleName: `${homeTeam} vs ${awayTeam}`,
            loading: false
        });
    };

    // 삭제 확인
    const handleDeleteConfirm = async () => {
        try {
            setDeleteModal(prev => ({ ...prev, loading: true }));
            await deleteSchedule(deleteModal.scheduleId);
            setDeleteModal({ isOpen: false, scheduleId: null, scheduleName: '', loading: false });
            fetchSchedules(filters, page);
        } catch (err) {
            setError(err.message || '삭제에 실패했습니다.');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    };

    // 삭제 모달 닫기
    const handleDeleteCancel = () => {
        setDeleteModal({ isOpen: false, scheduleId: null, scheduleName: '', loading: false });
    };

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">
            {/* 헤더 */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                            <Icons.calendar className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white">경기 일정 관리</h1>
                            <p className="text-gray-400 text-sm mt-1">경기 일정을 검색하고 관리하세요</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/admin/schedules/new')}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all"
                    >
                        <Icons.plus className="w-5 h-5" />
                        <span>새 일정 등록</span>
                    </button>
                </div>
            </div>

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            {/* 검색 & 필터 */}
            <div className="mb-6">
                <SearchFilterBar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onSearch={handleSearch}
                    onReset={handleReset}
                    teams={teams}
                    stadiums={stadiums}
                />
            </div>

            {/* 데이터 테이블 */}
            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl overflow-hidden">
                <ScheduleTable
                    schedules={schedules}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            </div>

            {/* 페이징 */}
            {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 0}
                        className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        이전
                    </button>

                    <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum - 1)}
                                className={`min-w-[40px] h-10 rounded-lg transition-all ${
                                    page === pageNum - 1
                                        ? 'bg-primary text-white'
                                        : 'border border-dark-border text-gray-300 hover:border-gray-500 hover:text-white'
                                }`}
                            >
                                {pageNum}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages - 1}
                        className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        다음
                    </button>
                </div>
            )}

            {/* 결과 개수 */}
            {schedules.length > 0 && (
                <div className="mt-4 text-center text-sm text-gray-400">
                    총 {schedules.length}개의 경기 일정
                </div>
            )}

            {/* 삭제 확인 모달 */}
            <DeleteConfirmModal
                isOpen={deleteModal.isOpen}
                scheduleName={deleteModal.scheduleName}
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
                loading={deleteModal.loading}
            />
        </div>
    );
};

export default ListPage;
```

**Step 2: Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add src/pages/admin/schedules/ListPage.jsx
git commit -m "feat: add ListPage main component"
```

---

## Task 8: 최종 테스트

**Files:**
- 테스트: 전체 애플리케이션

**Step 1: 개발 서버 시작**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
npm run dev
```

**Step 2: 페이지 접근 확인**

브라우저에서 `http://localhost:5173/admin/schedules` 접근

**Expected:**
- 페이지가 정상적으로 로드됨
- 검색/필터 바가 표시됨
- 경기 일정 목록이 표시됨 (데이터가 있는 경우)
- 팀/경기장 드롭다운에 데이터가 로드됨

**Step 3: 기능 테스트**

1. **검색**: 키워드 입력 후 검색 버튼 클릭 → 결과 필터링 확인
2. **필터**: 홈팀/어웨이팀/경기장 선택 후 검색 → 결과 필터링 확인
3. **정렬**: 정렬 필드/순서 변경 → 순서 변경 확인
4. **초기화**: 초기화 버튼 클릭 → 모든 필터 리셋 확인
5. **삭제**: 삭제 버튼 클릭 → 모달 표시 → 확인 → 삭제 처리 확인
6. **페이징**: 페이지 버튼 클릭 → 페이지 변경 확인

**Step 4: 에러 핸들링 테스트**

백엔드 서버가 꺼져 있을 때:
- 에러 메시지가 표시되는지 확인

**Step 5: Final Commit**

```bash
cd /Users/jun/GitHub/KDReservation/main_view
git add .
git commit -m "feat: complete match schedule list page implementation"
```

---

## 참고 문서

- 디자인 문서: `docs/plans/2026-03-08-match-schedule-list-ui-design.md`
- PRD: `docs/app-plans/01-PRD.md`
- 와이어프레임: `docs/app-plans/04-Wireframe.md`
- API 명세: `docs/app-plans/08-API-Specification.md`
- 백엔드 DTO: `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/request/match_schedule/MatchScheduleSearchDTO.java`
