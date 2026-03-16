# Match Schedule DetailPage Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a DetailPage for Match Schedule with toggle-based inline editing functionality that connects to existing APIs and displays all schedule information.

**Architecture:** React Router based page with state management for view/edit modes. Reuses existing components (BackButton, Icons, SectionCard) and API functions (getSchedule, updateSchedule, deleteSchedule). Follows the established pattern from Team DetailPage.

**Tech Stack:** React (hooks: useState, useEffect), React Router (useNavigate, useParams), Tailwind CSS for styling, existing Axios-based API layer.

---

## Prerequisites

### Existing Files to Reference

- **API:** `main_view/src/apis/schedule.js` - getSchedule, updateSchedule, deleteSchedule already exist
- **API:** `main_view/src/apis/team.js` - getTeams for dropdowns
- **API:** `main_view/src/apis/stadium.js` - getStadiums for dropdowns
- **Component:** `main_view/src/components/team/BackButton.jsx` - reuse for back navigation
- **Component:** `main_view/src/components/team/SectionCard.jsx` - reuse for content sections
- **Component:** `main_view/src/components/team/Icons.jsx` - reuse for all icons
- **Component:** `main_view/src/components/common/ErrorMessage.jsx` - reuse for error display
- **Component:** `main_view/src/components/schedules/DeleteConfirmModal.jsx` - or use team version
- **Router:** `main_view/src/router/admin/children/scheduleRouter.jsx` - will add detail route

---

## Task 1: Add Detail Route to Router

**Files:**
- Modify: `main_view/src/router/admin/children/scheduleRouter.jsx`

**Step 1: Add the detail route import**

Add this import at the top of the file:

```javascript
const DetailPage = lazy(() => import('../../../pages/admin/schedules/DetailPage'));
```

**Step 2: Add the route configuration**

Add this route object to the routes array (after the 'new' route):

```javascript
{
    path: ':scheduleId',
    element: <Suspense fallback={<LoadingFallback />}><DetailPage /></Suspense>
}
```

**Step 3: Verify the router file**

Run: `cat main_view/src/router/admin/children/scheduleRouter.jsx`

Expected: File should have imports for ListPage, AddPage, and DetailPage, with routes for index, 'new', and ':scheduleId'.

**Step 4: Commit**

```bash
git add main_view/src/router/admin/children/scheduleRouter.jsx
git commit -m "feat: add detail route to schedule router"
```

---

## Task 2: Create DetailPage Component - View Mode Structure

**Files:**
- Create: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Create basic component structure with imports**

```javascript
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSchedule, updateSchedule, deleteSchedule } from '../../../apis/schedule';
import { getTeams } from '../../../apis/team';
import { getStadiums } from '../../../apis/stadium';
import Icons from '../../../components/team/Icons';
import BackButton from '../../../components/team/BackButton';
import SectionCard from '../../../components/team/SectionCard';
import ErrorMessage from '../../../components/common/ErrorMessage';

const DetailPage = () => {
    const { scheduleId } = useParams();
    const navigate = useNavigate();

    // State management
    const [schedule, setSchedule] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [teams, setTeams] = useState([]);
    const [stadiums, setStadiums] = useState([]);
    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        loading: false
    });

    // ... rest of component will be added in next tasks

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
            {/* Content will be added in next tasks */}
        </div>
    );
};

export default DetailPage;
```

**Step 2: Verify file was created**

Run: `cat main_view/src/pages/admin/schedules/DetailPage.jsx | head -30`

Expected: File exists with imports and component structure.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: create DetailPage component structure"
```

---

## Task 3: Add API Data Fetching Logic

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add fetchSchedule function**

Add this function inside the component (after state declarations):

```javascript
// Fetch schedule detail data
const fetchSchedule = async () => {
    try {
        setLoading(true);
        setError(null);
        const data = await getSchedule(scheduleId);
        setSchedule(data);
    } catch (err) {
        setError(err.message || '경기 일정을 불러오는데 실패했습니다.');
        console.error('경기 일정 상세 조회 실패:', err);
    } finally {
        setLoading(false);
    }
};
```

**Step 2: Add fetchTeamsAndStadiums function**

Add this function after fetchSchedule:

```javascript
// Fetch teams and stadiums for dropdowns
const fetchTeamsAndStadiums = async () => {
    try {
        const [teamsData, stadiumsData] = await Promise.all([
            getTeams(),
            getStadiums()
        ]);
        setTeams(teamsData || []);
        setStadiums(stadiumsData || []);
    } catch (err) {
        console.error('팀/경기장 목록 조회 실패:', err);
    }
};
```

**Step 3: Add useEffect hook**

Add this effect hook after the functions:

```javascript
// Load data on mount
useEffect(() => {
    fetchSchedule();
    fetchTeamsAndStadiums();
}, [scheduleId]);
```

**Step 4: Verify the additions**

Run: `grep -A 5 "useEffect" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see the useEffect calling fetchSchedule and fetchTeamsAndStadiums.

**Step 5: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add data fetching logic to DetailPage"
```

---

## Task 4: Add Helper Functions for Display

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add formatting helper functions**

Add these functions after the useEffect hook:

```javascript
// Helper: Format date/time for display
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

// Helper: Format date for display
const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

// Helper: Get match status
const getMatchStatus = (matchDate) => {
    const now = new Date();
    const match = new Date(matchDate);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const matchDay = new Date(match.getFullYear(), match.getMonth(), match.getDate());

    if (matchDay < today) return { label: '종료', className: 'bg-gray-500/20 text-gray-400' };
    if (matchDay.getTime() === today.getTime()) return { label: '진행중', className: 'bg-primary/20 text-primary' };
    return { label: '예정', className: 'bg-blue-500/20 text-blue-400' };
};

// Helper: Get match title
const getMatchTitle = (schedule) => {
    if (!schedule?.match) return '-';
    const homeTeam = schedule.match.homeTeam?.name || '홈팀';
    const awayTeam = schedule.match.awayTeam?.name || '어웨이팀';
    return `${homeTeam} vs ${awayTeam}`;
};
```

**Step 2: Verify helper functions**

Run: `grep -n "const format" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see formatDateTime, formatDate, getMatchStatus, getMatchTitle functions.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add helper functions for date/status formatting"
```

---

## Task 5: Add Loading and Error Views

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add loading state view**

Add this after the helper functions, inside the return statement:

```javascript
// Loading state
if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-dark-border border-t-primary rounded-full animate-spin mx-auto" />
                <p className="mt-4 text-gray-400">경기 일정을 불러오는 중...</p>
            </div>
        </div>
    );
}
```

**Step 2: Add error state view**

Add this error handling after the loading view:

```javascript
// Error state
if (error) {
    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto">
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={() => navigate('/admin/schedules')}
                    className="mt-4 px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors"
                >
                    목록으로 돌아가기
                </button>
            </div>
        </div>
    );
}
```

**Step 3: Add null check for schedule**

Add this after error state:

```javascript
// No schedule data
if (!schedule) {
    return null;
}
```

**Step 4: Verify error handling**

Run: `grep -A 5 "if (loading)" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see loading, error, and null check guards.

**Step 5: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add loading and error state views"
```

---

## Task 6: Add Header Section with Back Button and Actions

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add header section**

Add this inside the main div, after the null check:

```javascript
{/* Header */}
<div className="mb-8">
    <BackButton onClick={() => navigate('/admin/schedules')} />

    {/* Title & Actions */}
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                <Icons.calendar className="w-8 h-8 text-primary" />
            </div>
            <div>
                <h1 className="text-3xl font-bold text-white">{getMatchTitle(schedule)}</h1>
                <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${getMatchStatus(schedule.matchDate).className}`}>
                        {getMatchStatus(schedule.matchDate).label}
                    </span>
                    <p className="text-gray-400 text-sm">{formatDateTime(schedule.matchDate)}</p>
                </div>
            </div>
        </div>

        {/* Action buttons - will be completed in next tasks */}
        <div className="flex items-center gap-2">
            {/* View mode buttons */}
            {!isEditing && (
                <>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-primary hover:text-primary transition-all"
                    >
                        <Icons.edit />
                        <span className="text-sm">수정</span>
                    </button>
                    <button
                        onClick={() => setDeleteModal({ isOpen: true, loading: false })}
                        className="flex items-center gap-2 px-4 py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-all"
                    >
                        <Icons.trash />
                        <span className="text-sm">삭제</span>
                    </button>
                </>
            )}
            {/* Edit mode buttons - will be added later */}
        </div>
    </div>
</div>

<ErrorMessage message={error} />
```

**Step 2: Verify header structure**

Run: `grep -A 10 "Header" main_view/src/pages/admin/schedules/DetailPage.jsx | head -20`

Expected: Should see the header section with BackButton, title, status badge, and action buttons.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add header section with action buttons"
```

---

## Task 7: Add Match Info Card Section (View Mode)

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add match info section**

Add this after the ErrorMessage component:

```javascript
{/* Match Info Grid */}
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Match Info Card */}
    <SectionCard icon="calendar" title="경기 정보">
        <div className="p-6 space-y-5">
            {/* 홈 팀 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.team />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">홈 팀</p>
                    <p className="text-white font-medium">{schedule.match?.homeTeam?.name || '-'}</p>
                </div>
            </div>

            {/* 어웨이 팀 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.team />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">어웨이 팀</p>
                    <p className="text-white font-medium">{schedule.match?.awayTeam?.name || '-'}</p>
                </div>
            </div>

            {/* 경기 일시 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.calendar />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">경기 일시</p>
                    <p className="text-white font-medium">{formatDateTime(schedule.matchDate)}</p>
                </div>
            </div>
        </div>
    </SectionCard>
```

**Step 2: Verify match info card**

Run: `grep -A 20 "Match Info Card" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see the match info card with home team, away team, and match date.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add match info card section"
```

---

## Task 8: Add Stadium Info Card Section (View Mode)

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add stadium info card**

Add this after the Match Info Card (inside the grid):

```javascript
    {/* Stadium Info Card */}
    <SectionCard icon="stadium" title="경기장 정보">
        <div className="p-6 space-y-5">
            {/* 경기장 이름 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.stadium />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">경기장 이름</p>
                    <p className="text-white font-medium">{schedule.match?.stadium?.name || '-'}</p>
                </div>
            </div>

            {/* 경기장 주소 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.mapPin />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">경기장 주소</p>
                    <p className="text-white font-medium text-sm">{schedule.match?.stadium?.address || '-'}</p>
                </div>
            </div>

            {/* 좌석 수 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.users />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">좌석 수</p>
                    <p className="text-white font-medium">
                        {schedule.match?.stadium?.totalSeats?.toLocaleString('ko-KR') || '-'}석
                    </p>
                </div>
            </div>
        </div>
    </SectionCard>
```

**Step 2: Verify stadium info card**

Run: `grep -A 25 "Stadium Info Card" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see stadium info card with name, address, and seat count.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add stadium info card section"
```

---

## Task 9: Add Additional Info Card Section (View Mode)

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add additional info card**

Add this after the Stadium Info Card (inside the grid, close the grid div after):

```javascript
    {/* Additional Info Card */}
    <SectionCard icon="clock" title="추가 정보">
        <div className="p-6 space-y-5">
            {/* 등록일 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.clock />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">등록일</p>
                    <p className="text-white font-medium">{formatDate(schedule.createdAt)}</p>
                </div>
            </div>

            {/* 수정일 */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <Icons.edit />
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">수정일</p>
                    <p className="text-white font-medium">{formatDate(schedule.updatedAt)}</p>
                </div>
            </div>

            {/* ID */}
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-dark-bg/50">
                    <span className="text-primary font-bold text-sm">#</span>
                </div>
                <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">일정 ID</p>
                    <p className="text-white font-medium">{schedule.id}</p>
                </div>
            </div>
        </div>
    </SectionCard>
</div>
```

**Step 2: Verify additional info card**

Run: `grep -A 25 "Additional Info Card" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see additional info card with registration date, modified date, and ID.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add additional info card section"
```

---

## Task 10: Add Edit Mode - Form State

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add edit form state**

Add this state after the existing state declarations:

```javascript
// Edit form state
const [editForm, setEditForm] = useState({
    matchDate: '',
    homeTeamId: '',
    awayTeamId: '',
    stadiumId: ''
});
const [formErrors, setFormErrors] = useState({});
const [saving, setSaving] = useState(false);
```

**Step 2: Add handleEditClick function**

Add this function after the helper functions:

```javascript
// Enter edit mode
const handleEditClick = () => {
    setEditForm({
        matchDate: schedule.matchDate ? new Date(schedule.matchDate).toISOString().slice(0, 16) : '',
        homeTeamId: schedule.match?.homeTeam?.id || '',
        awayTeamId: schedule.match?.awayTeam?.id || '',
        stadiumId: schedule.match?.stadium?.id || ''
    });
    setFormErrors({});
    setIsEditing(true);
};
```

**Step 3: Add handleCancelEdit function**

Add this function after handleEditClick:

```javascript
// Cancel edit mode
const handleCancelEdit = () => {
    setEditForm({
        matchDate: '',
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: ''
    });
    setFormErrors({});
    setIsEditing(false);
};
```

**Step 4: Update Edit button to use handleEditClick**

Find the Edit button in the header and update:

```javascript
<button
    onClick={handleEditClick}
    className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-primary hover:text-primary transition-all"
>
```

**Step 5: Verify edit state management**

Run: `grep -n "handleEditClick\|handleCancelEdit" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see both handler functions defined.

**Step 6: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add edit mode form state and handlers"
```

---

## Task 11: Add Edit Mode - Validation

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add validateForm function**

Add this function after handleCancelEdit:

```javascript
// Validate edit form
const validateForm = () => {
    const errors = {};

    if (!editForm.matchDate) {
        errors.matchDate = '경기 일시를 선택해주세요.';
    }
    if (!editForm.homeTeamId) {
        errors.homeTeamId = '홈 팀을 선택해주세요.';
    }
    if (!editForm.awayTeamId) {
        errors.awayTeamId = '어웨이 팀을 선택해주세요.';
    }
    if (!editForm.stadiumId) {
        errors.stadiumId = '경기장을 선택해주세요.';
    }

    // Home and away teams must be different
    if (editForm.homeTeamId && editForm.awayTeamId &&
        editForm.homeTeamId === editForm.awayTeamId) {
        errors.awayTeamId = '홈 팀과 어웨이 팀은 같을 수 없습니다.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
};
```

**Step 2: Add handleFormChange function**

Add this function after validateForm:

```javascript
// Handle form input changes
const handleFormChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
    // Clear field error on input
    if (formErrors[name]) {
        setFormErrors(prev => ({ ...prev, [name]: null }));
    }
};
```

**Step 3: Verify validation functions**

Run: `grep -A 15 "validateForm" main_view/src/pages/admin/schedules/DetailPage.jsx | head -20`

Expected: Should see validateForm function with validation rules.

**Step 4: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add form validation and change handlers"
```

---

## Task 12: Add Edit Mode - Save Handler

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add handleSave function**

Add this function after handleFormChange:

```javascript
// Handle save changes
const handleSave = async () => {
    if (!validateForm()) {
        return;
    }

    try {
        setSaving(true);
        setError(null);

        const payload = {
            matchDate: new Date(editForm.matchDate).toISOString(),
            homeTeamId: Number(editForm.homeTeamId),
            awayTeamId: Number(editForm.awayTeamId),
            stadiumId: Number(editForm.stadiumId)
        };

        await updateSchedule(scheduleId, payload);

        // Refresh data and exit edit mode
        await fetchSchedule();
        setIsEditing(false);
        setFormErrors({});
    } catch (err) {
        setError(err.message || '경기 일정 수정에 실패했습니다.');
        console.error('경기 일정 수정 실패:', err);
    } finally {
        setSaving(false);
    }
};
```

**Step 2: Verify save handler**

Run: `grep -A 25 "const handleSave" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see handleSave with validation, API call, and state updates.

**Step 3: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add save handler for edit mode"
```

---

## Task 13: Add Edit Mode UI - Form Section

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add edit mode form section**

Add this after the grid section (before the delete modal):

```javascript
{/* Edit Mode Form */}
{isEditing && (
    <div className="mt-6 bg-dark-surface/50 border border-dark-border/50 rounded-xl">
        <div className="p-6 space-y-5">
            <h3 className="text-lg font-semibold text-white mb-4">경기 정보 수정</h3>

            {/* 경기 일시 */}
            <div>
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    경기 일시
                    <span className="text-primary">*</span>
                </label>
                <input
                    type="datetime-local"
                    name="matchDate"
                    value={editForm.matchDate}
                    onChange={handleFormChange}
                    disabled={saving}
                    className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all ${
                        formErrors.matchDate ? 'border-red-500' : 'border-dark-border focus:border-primary'
                    }`}
                />
                {formErrors.matchDate && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.matchDate}</p>
                )}
            </div>

            {/* 홈 팀 */}
            <div>
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    홈 팀
                    <span className="text-primary">*</span>
                </label>
                <select
                    name="homeTeamId"
                    value={editForm.homeTeamId}
                    onChange={handleFormChange}
                    disabled={saving}
                    className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                        formErrors.homeTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                    }`}
                >
                    <option value="">홈 팀 선택</option>
                    {teams.map(team => (
                        <option key={team.id} value={team.id}>{team.name}</option>
                    ))}
                </select>
                {formErrors.homeTeamId && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.homeTeamId}</p>
                )}
            </div>

            {/* 어웨이 팀 */}
            <div>
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    어웨이 팀
                    <span className="text-primary">*</span>
                </label>
                <select
                    name="awayTeamId"
                    value={editForm.awayTeamId}
                    onChange={handleFormChange}
                    disabled={saving}
                    className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                        formErrors.awayTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                    }`}
                >
                    <option value="">어웨이 팀 선택</option>
                    {teams.map(team => (
                        <option key={team.id} value={team.id}>{team.name}</option>
                    ))}
                </select>
                {formErrors.awayTeamId && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.awayTeamId}</p>
                )}
            </div>

            {/* 경기장 */}
            <div>
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    경기장
                    <span className="text-primary">*</span>
                </label>
                <select
                    name="stadiumId"
                    value={editForm.stadiumId}
                    onChange={handleFormChange}
                    disabled={saving}
                    className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                        formErrors.stadiumId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                    }`}
                >
                    <option value="">경기장 선택</option>
                    {stadiums.map(stadium => (
                        <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                    ))}
                </select>
                {formErrors.stadiumId && (
                    <p className="mt-1 text-sm text-red-400">{formErrors.stadiumId}</p>
                )}
            </div>

            {/* Edit mode buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-dark-border/50">
                <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Icons.x />
                    <span>취소</span>
                </button>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {saving ? (
                        <>
                            <Icons.loading className="animate-spin" />
                            <span>저장 중...</span>
                        </>
                    ) : (
                        <>
                            <Icons.check />
                            <span>저장</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    </div>
)}
```

**Step 2: Update header action buttons for edit mode**

Replace the action buttons div in the header with:

```javascript
        {/* Action buttons */}
        <div className="flex items-center gap-2">
            {!isEditing ? (
                <>
                    <button
                        onClick={handleEditClick}
                        className="flex items-center gap-2 px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-primary hover:text-primary transition-all"
                    >
                        <Icons.edit />
                        <span className="text-sm">수정</span>
                    </button>
                    <button
                        onClick={() => setDeleteModal({ isOpen: true, loading: false })}
                        className="flex items-center gap-2 px-4 py-2 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/10 transition-all"
                    >
                        <Icons.trash />
                        <span className="text-sm">삭제</span>
                    </button>
                </>
            ) : (
                <span className="text-sm text-gray-400">편집 모드</span>
            )}
        </div>
```

**Step 3: Verify edit mode UI**

Run: `grep -A 5 "Edit Mode Form" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see the edit mode form section with all input fields.

**Step 4: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add edit mode form UI"
```

---

## Task 14: Add Delete Functionality

**Files:**
- Modify: `main_view/src/pages/admin/schedules/DetailPage.jsx`

**Step 1: Add handleDelete function**

Add this function after handleSave:

```javascript
// Handle delete schedule
const handleDelete = async () => {
    try {
        setDeleteModal(prev => ({ ...prev, loading: true }));
        await deleteSchedule(scheduleId);
        navigate('/admin/schedules');
    } catch (err) {
        setError(err.message || '삭제에 실패했습니다.');
        setDeleteModal({ isOpen: false, loading: false });
    }
};
```

**Step 2: Add handleDeleteCancel function**

Add this function after handleDelete:

```javascript
// Cancel delete
const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, loading: false });
};
```

**Step 3: Add delete confirmation modal**

Add this at the end of the component (before the closing div):

```javascript
{/* Delete Confirmation Modal */}
{deleteModal.isOpen && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-dark-surface border border-dark-border rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="mb-4">
                <h3 className="text-xl font-bold text-white mb-2">경기 일정 삭제</h3>
                <p className="text-gray-400">
                    정말로 <span className="text-white font-medium">{getMatchTitle(schedule)}</span> 일정을 삭제하시겠습니까?
                    <br />
                    <span className="text-red-400 text-sm">이 작업은 되돌릴 수 없습니다.</span>
                </p>
            </div>
            <div className="flex justify-end gap-3">
                <button
                    onClick={handleDeleteCancel}
                    disabled={deleteModal.loading}
                    className="px-4 py-2 border border-dark-border text-gray-300 rounded-lg hover:border-gray-500 hover:text-white transition-all disabled:opacity-50"
                >
                    취소
                </button>
                <button
                    onClick={handleDelete}
                    disabled={deleteModal.loading}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all disabled:opacity-50 flex items-center gap-2"
                >
                    {deleteModal.loading ? (
                        <>
                            <Icons.loading className="animate-spin" />
                            <span>삭제 중...</span>
                        </>
                    ) : (
                        <>
                            <Icons.trash />
                            <span>삭제</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    </div>
)}
```

**Step 4: Verify delete functionality**

Run: `grep -A 20 "Delete Confirmation Modal" main_view/src/pages/admin/schedules/DetailPage.jsx`

Expected: Should see the delete modal with confirmation UI.

**Step 5: Commit**

```bash
git add main_view/src/pages/admin/schedules/DetailPage.jsx
git commit -m "feat: add delete functionality with confirmation modal"
```

---

## Task 15: Add Row Click Navigation to ScheduleTable

**Files:**
- Modify: `main_view/src/components/schedules/ScheduleTable.jsx`

**Step 1: Add onDetail prop to component**

Update the component props:

```javascript
const ScheduleTable = ({
    schedules = [],
    loading = false,
    onEdit,
    onDelete,
    onDetail  // Add this prop
}) => {
```

**Step 2: Make table rows clickable**

Find the tbody tr element and add onClick handler (around line 78-80):

```javascript
                        <tr
                            key={schedule.id}
                            onClick={() => onDetail && onDetail(schedule.id)}
                            className={`border-b border-dark-border/30 hover:bg-dark-border/20 transition-colors ${
                                onDetail ? 'cursor-pointer' : ''
                            }`}
                        >
```

**Step 3: Commit**

```bash
git add main_view/src/components/schedules/ScheduleTable.jsx
git commit -m "feat: add row click navigation to ScheduleTable"
```

---

## Task 16: Update ListPage to Pass onDetail Handler

**Files:**
- Modify: `main_view/src/pages/admin/schedules/ListPage.jsx`

**Step 1: Add handleDetail function**

Add this function after handleEdit:

```javascript
    // 상세 보기 핸들러
    const handleDetail = (id) => {
        navigate(`/admin/schedules/${id}`);
    };
```

**Step 2: Pass onDetail prop to ScheduleTable**

Find the ScheduleTable component and add onDetail prop:

```javascript
                <ScheduleTable
                    schedules={schedules}
                    loading={loading}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                    onDetail={handleDetail}
                />
```

**Step 3: Verify the change**

Run: `grep -A 5 "ScheduleTable" main_view/src/pages/admin/schedules/ListPage.jsx | grep onDetail`

Expected: Should see onDetail={handleDetail} in the ScheduleTable props.

**Step 4: Commit**

```bash
git add main_view/src/pages/admin/schedules/ListPage.jsx
git commit -m "feat: add detail navigation handler to ListPage"
```

---

## Task 17: Verification - Test API Connection

**Step 1: Start the development server**

Run: `cd main_view && npm run dev`

Expected: Server starts successfully (e.g., http://localhost:5173)

**Step 2: Navigate to schedule list**

Open browser and navigate to: `http://localhost:5173/admin/schedules`

Expected: Schedule list page loads with existing schedules

**Step 3: Click a schedule row**

Click on any schedule row to navigate to detail page.

Expected: Navigate to detail page with URL like `/admin/schedules/1`

**Step 4: Verify data loads correctly**

Check that:
- All schedule information displays (teams, stadium, date/time)
- Loading spinner shows briefly
- Match status badge displays correct state
- No console errors

**Step 5: Check browser console**

Open browser DevTools Console.

Expected: No errors, successful API calls visible in Network tab

**Step 6: Document verification results**

If verification passes, note the successful API connection. If issues arise, check:
- API endpoint is correct in schedule.js
- Backend server is running
- Schedule ID exists in database

---

## Task 18: Verification - Test Edit Mode

**Step 1: Click Edit button**

On the detail page, click the "수정" (Edit) button.

Expected:
- Page switches to edit mode
- Form appears with pre-populated data
- "편집 모드" indicator shows in header

**Step 2: Test form validation**

Try clicking "저장" (Save) without changing any fields.

Expected: No validation errors (form is pre-filled with valid data)

**Step 3: Test field validation**

Clear the matchDate field and click Save.

Expected: "경기 일시를 선택해주세요." error appears

**Step 4: Test save functionality**

Make a valid change (e.g., change match time by 1 hour) and click Save.

Expected:
- Loading state on save button
- API call succeeds
- Data refreshes with new values
- Edit mode exits
- Success indication (no error message)

**Step 5: Test cancel functionality**

Click Edit again, make changes, then click "취소" (Cancel).

Expected:
- Edit mode exits
- Changes are discarded
- Original data still displays

**Step 6: Check browser console**

Expected: No errors, successful update API call visible in Network tab

---

## Task 19: Verification - Test Delete Functionality

**Step 1: Click Delete button**

On the detail page, click the "삭제" (Delete) button.

Expected:
- Delete confirmation modal appears
- Shows match title in confirmation message
- Has 취소 (Cancel) and 삭제 (Delete) buttons

**Step 2: Cancel delete**

Click the "취소" button in the modal.

Expected:
- Modal closes
- Still on detail page
- Schedule not deleted

**Step 3: Test delete (use a test schedule)**

Create or use a test schedule, navigate to its detail page, click Delete, then click "삭제".

Expected:
- Loading state on delete button
- API call succeeds
- Navigate back to schedule list
- Test schedule no longer appears in list

**Step 4: Check browser console**

Expected: No errors, successful delete API call visible in Network tab

---

## Task 20: Final Polish and Documentation

**Step 1: Add any missing error handling**

Review error states and ensure all error scenarios are handled:
- 404 when schedule not found
- Network errors
- Validation errors
- Delete errors

**Step 2: Test responsive design**

Test the page on different viewport sizes:
- Desktop (1920x1080)
- Tablet (768x1024)
- Mobile (375x667)

Expected: Layout adapts properly with grid becoming single column on mobile

**Step 3: Verify accessibility**

Check:
- Keyboard navigation works
- Focus indicators visible
- ARIA labels where needed
- Color contrast is sufficient

**Step 4: Final commit**

```bash
git add -A
git commit -m "feat: complete Match Schedule DetailPage implementation

- View mode with match, stadium, and additional info cards
- Inline edit mode with form validation
- Delete functionality with confirmation modal
- Row click navigation from schedule list
- Full API integration with error handling
- Responsive design for all screen sizes
```

**Step 5: Create summary documentation**

Create a brief summary of what was implemented:

```markdown
# Match Schedule DetailPage - Implementation Summary

## Completed Features

1. **Route Configuration**
   - Added `/admin/schedules/:scheduleId` route

2. **View Mode**
   - Match Info Card: home/away teams, match date/time, status badge
   - Stadium Info Card: name, address, seat capacity
   - Additional Info Card: registration date, modified date, ID

3. **Edit Mode**
   - Inline editing with toggle
   - Form fields: matchDate, homeTeamId, awayTeamId, stadiumId
   - Validation: required fields, home ≠ away teams
   - Save/Cancel functionality

4. **Delete Functionality**
   - Confirmation modal with match name
   - Delete button with loading state

5. **Navigation**
   - Back button to schedule list
   - Row click from ScheduleTable to detail page

## API Integration

- `getSchedule(id)` - fetch schedule details
- `updateSchedule(id, data)` - update schedule
- `deleteSchedule(id)` - delete schedule
- `getTeams()` - populate team dropdowns
- `getStadiums()` - populate stadium dropdown

## File Changes

- New: `main_view/src/pages/admin/schedules/DetailPage.jsx`
- Modified: `main_view/src/router/admin/children/scheduleRouter.jsx`
- Modified: `main_view/src/components/schedules/ScheduleTable.jsx`
- Modified: `main_view/src/pages/admin/schedules/ListPage.jsx`
```

---

## Implementation Complete

The Match Schedule DetailPage is now fully implemented with:
- View mode displaying all schedule information
- Inline edit mode with validation
- Delete functionality with confirmation
- Full API integration
- Responsive design
- Navigation from list page

All tasks have been broken down into bite-sized steps with verification points.
