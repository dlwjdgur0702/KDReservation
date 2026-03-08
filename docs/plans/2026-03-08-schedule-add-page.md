# 경기 일정 추가 페이지 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 경기 일정 목록 페이지에서 "새 일정 등록" 버튼 클릭 시 접근하는 일정 추가 페이지를 구현한다. 사용자가 제목, 홈팀, 어웨이팀, 경기장, 경기일시를 입력하고 API를 통해 DB에 저장까지 처리한다.

**Architecture:** AddPage 컴포넌트는 데이터 로딩과 레이아웃을 담당하고, ScheduleForm 컴포넌트는 폼 로직과 유효성 검사를 담당하는 분리된 구조다. 백엔드 MatchScheduleCreateDTO에 맞춰 데이터를 변환하여 전송한다.

**Tech Stack:** React 19, React Router DOM, Axios, Tailwind CSS

---

## Task 1: ScheduleForm 컴포넌트 생성

**Files:**
- Create: `main_view/src/components/schedules/ScheduleForm.jsx`

**Step 1: ScheduleForm 컴포넌트 작성**

```jsx
import { useState } from 'react';
import ErrorMessage from '../common/ErrorMessage';
import Icons from '../team/Icons';

const ScheduleForm = ({ teams, stadiums, onSubmit, onCancel, loading }) => {
    const [formData, setFormData] = useState({
        title: '',
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: '',
        matchDate: ''
    });

    const [fieldErrors, setFieldErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // 입력 시 필드 에러 초기화
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const validateForm = () => {
        const errors = {};

        // 빈 값 체크
        if (!formData.title.trim()) {
            errors.title = '제목을 입력해주세요.';
        }
        if (!formData.homeTeamId) {
            errors.homeTeamId = '홈 팀을 선택해주세요.';
        }
        if (!formData.awayTeamId) {
            errors.awayTeamId = '어웨이 팀을 선택해주세요.';
        }
        if (!formData.stadiumId) {
            errors.stadiumId = '경기장을 선택해주세요.';
        }
        if (!formData.matchDate) {
            errors.matchDate = '경기 일시를 선택해주세요.';
        }

        // 홈/어웨이 팀 다름 체크
        if (formData.homeTeamId && formData.awayTeamId &&
            formData.homeTeamId === formData.awayTeamId) {
            errors.awayTeamId = '홈 팀과 어웨이 팀은 같을 수 없습니다.';
        }

        // 과거 날짜 방지
        if (formData.matchDate) {
            const selectedDate = new Date(formData.matchDate);
            const now = new Date();
            if (selectedDate < now) {
                errors.matchDate = '과거 날짜는 선택할 수 없습니다.';
            }
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const payload = {
            matchDate: new Date(formData.matchDate).toISOString(),
            title: formData.title,
            homeTeamId: Number(formData.homeTeamId),
            awayTeamId: Number(formData.awayTeamId),
            stadiumId: Number(formData.stadiumId)
        };

        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* 기본 정보 섹션 */}
            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl">
                <div className="p-6 space-y-5">
                    {/* 제목 */}
                    <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            제목
                            <span className="text-primary">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            disabled={loading}
                            placeholder="예: 삼성 vs KIA"
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-primary/20 outline-none transition-all ${
                                fieldErrors.title ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        />
                        {fieldErrors.title && (
                            <p className="mt-1 text-sm text-red-400">{fieldErrors.title}</p>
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
                            value={formData.homeTeamId}
                            onChange={handleInputChange}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                fieldErrors.homeTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">홈 팀 선택</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                        {fieldErrors.homeTeamId && (
                            <p className="mt-1 text-sm text-red-400">{fieldErrors.homeTeamId}</p>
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
                            value={formData.awayTeamId}
                            onChange={handleInputChange}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                fieldErrors.awayTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">어웨이 팀 선택</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                        {fieldErrors.awayTeamId && (
                            <p className="mt-1 text-sm text-red-400">{fieldErrors.awayTeamId}</p>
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
                            value={formData.stadiumId}
                            onChange={handleInputChange}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                fieldErrors.stadiumId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">경기장 선택</option>
                            {stadiums.map(stadium => (
                                <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                            ))}
                        </select>
                        {fieldErrors.stadiumId && (
                            <p className="mt-1 text-sm text-red-400">{fieldErrors.stadiumId}</p>
                        )}
                    </div>

                    {/* 경기 일시 */}
                    <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            경기 일시
                            <span className="text-primary">*</span>
                        </label>
                        <input
                            type="datetime-local"
                            name="matchDate"
                            value={formData.matchDate}
                            onChange={handleInputChange}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all ${
                                fieldErrors.matchDate ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        />
                        {fieldErrors.matchDate && (
                            <p className="mt-1 text-sm text-red-400">{fieldErrors.matchDate}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* 버튼 그룹 */}
            <div className="flex justify-end gap-3 pt-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-3 border border-dark-border text-gray-300 rounded-xl hover:border-gray-500 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Icons.x />
                    <span>취소</span>
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl hover:shadow-lg hover:shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <Icons.loading />
                            <span>저장 중...</span>
                        </>
                    ) : (
                        <>
                            <Icons.check />
                            <span>일정 추가</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default ScheduleForm;
```

**Step 2: 커밋**

```bash
cd main_view
git add src/components/schedules/ScheduleForm.jsx
git commit -m "feat: add ScheduleForm component"
```

---

## Task 2: AddPage 컴포넌트 생성

**Files:**
- Create: `main_view/src/pages/admin/schedules/AddPage.jsx`

**Step 1: AddPage 컴포넌트 작성**

```jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSchedule } from '../../../apis/schedule';
import { getTeams } from '../../../apis/team';
import { getStadiums } from '../../../apis/stadium';
import Icons from '../../../components/team/Icons';
import ErrorMessage from '../../../components/common/ErrorMessage';
import BackButton from '../../../components/team/BackButton';
import ScheduleForm from '../../../components/schedules/ScheduleForm';

const AddPage = () => {
    const navigate = useNavigate();
    const [teams, setTeams] = useState([]);
    const [stadiums, setStadiums] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // 초기 데이터 로딩
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [teamsData, stadiumsData] = await Promise.all([
                    getTeams(),
                    getStadiums()
                ]);
                setTeams(teamsData || []);
                setStadiums(stadiumsData || []);
            } catch (err) {
                setError(err.message || '데이터를 불러오는데 실패했습니다.');
                console.error('데이터 로딩 실패:', err);
            }
        };
        fetchData();
    }, []);

    const handleSubmit = async (scheduleData) => {
        try {
            setLoading(true);
            setError(null);

            await createSchedule(scheduleData);

            // 목록 페이지로 이동
            navigate('/admin/schedules');
        } catch (err) {
            setError(err.message || '경기 일정 생성에 실패했습니다.');
            console.error('경기 일정 생성 실패:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/admin/schedules');
    };

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto animate-fade-in-up">
            {/* 헤더 */}
            <div className="mb-8">
                <BackButton onClick={handleCancel} />

                {/* 타이틀 */}
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <Icons.calendar className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">새 경기 일정 등록</h1>
                        <p className="text-gray-400 text-sm mt-1">경기 일정 정보를 입력하세요</p>
                    </div>
                </div>
            </div>

            {/* 에러 메시지 */}
            <ErrorMessage message={error} />

            {/* 폼 */}
            <ScheduleForm
                teams={teams}
                stadiums={stadiums}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                loading={loading}
            />
        </div>
    );
};

export default AddPage;
```

**Step 2: 커밋**

```bash
git add src/pages/admin/schedules/AddPage.jsx
git commit -m "feat: add AddPage for schedule creation"
```

---

## Task 3: scheduleRouter에 new 경로 추가

**Files:**
- Modify: `main_view/src/router/admin/children/scheduleRouter.jsx`

**Step 1: scheduleRouter 수정**

```jsx
import { lazy, Suspense } from 'react';

const ListPage = lazy(() => import('../../../pages/admin/schedules/ListPage'));
const AddPage = lazy(() => import('../../../pages/admin/schedules/AddPage'));
const LoadingFallback = () => <div>Loading...</div>;

export default [
    {
        index: true,
        element: <Suspense fallback={<LoadingFallback />}><ListPage /></Suspense>
    },
    {
        path: 'new',
        element: <Suspense fallback={<LoadingFallback />}><AddPage /></Suspense>
    }
];
```

**Step 2: 커밋**

```bash
git add src/router/admin/children/scheduleRouter.jsx
git commit -m "feat: add new route for schedule creation"
```

---

## Task 4: 로컬 테스트

**Step 1: 개발 서버 실행**

```bash
cd main_view
npm run dev
```

**Step 2: 브라우저에서 테스트**

1. `http://localhost:5173/admin/schedules` 접속
2. "새 일정 등록" 버튼 클릭
3. `/admin/schedules/new` 페이지로 이동 확인
4. 폼 입력:
   - 제목: "테스트 경기"
   - 홈 팀: 선택
   - 어웨이 팀: 홈팀과 다른 팀 선택
   - 경기장: 선택
   - 경기 일시: 미래 날짜/시간 선택
5. "일정 추가" 버튼 클릭
6. 목록 페이지로 이동 및 데이터 저장 확인

**Step 3: 유효성 검사 테스트**

1. 빈 값 제출 시도 → 에러 메시지 확인
2. 홈/어웨이 팀 동일 선택 → 에러 메시지 확인
3. 과거 날짜 선택 → 에러 메시지 확인

**Step 4: 커밋 (테스트 완료 후)**

```bash
git commit --allow-empty -m "test: verify schedule add page functionality"
```

---

## 참고 문서

- **디자인 문서:** `docs/plans/2026-03-08-schedule-add-page-design.md`
- **백엔드 DTO:** `urmole/src/main/java/com/team_tree/urmole/interfaces/dto/request/match_schedule/MatchScheduleCreateDTO.java`
- **API:** `main_view/src/apis/schedule.js` (createSchedule 함수)
- **�고 컴포넌트:** `main_view/src/pages/admin/team/AddPage.jsx`
