import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useScheduleStore } from '@/store/schedule';

// API 모킹
const mockSearchSchedules = vi.fn();
const mockCreateSchedule = vi.fn();
const mockUpdateSchedule = vi.fn();
const mockDeleteSchedule = vi.fn();
const mockGetSchedule = vi.fn();

vi.mock('@/apis/schedule.js', () => ({
    searchSchedules: () => mockSearchSchedules(),
    createSchedule: () => mockCreateSchedule(),
    updateSchedule: () => mockUpdateSchedule(),
    deleteSchedule: () => mockDeleteSchedule(),
    getSchedule: () => mockGetSchedule(),
}));

describe('Schedule Store', () => {
    beforeEach(() => {
        // 스토어 초기화
        useScheduleStore.getState().reset();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    describe('초기 상태', () => {
        it('초기 상태가 올바르게 설정되어야 합니다', () => {
            const state = useScheduleStore.getState();

            expect(state.schedules).toEqual([]);
            expect(state.loading).toBe(false);
            expect(state.error).toBeNull();
            expect(state.currentPage).toBe(1);
            expect(state.totalPages).toBe(0);
            expect(state.totalElements).toBe(0);
            expect(state.pageSize).toBe(10);
        });

        it('초기 필터 상태가 올바르게 설정되어야 합니다', () => {
            const state = useScheduleStore.getState();

            expect(state.filters.keyword).toBe('');
            expect(state.filters.sort).toBe('createdAt');
            expect(state.filters.isDesc).toBe(true);
            expect(state.filters.page).toBe(1);
            expect(state.filters.size).toBe(10);
        });
    });

    describe('액션', () => {
        it('setSchedules가 schedules를 업데이트해야 합니다', () => {
            const mockSchedules = [
                { id: 1, title: '경기 1' },
                { id: 2, title: '경기 2' },
            ];

            useScheduleStore.getState().setSchedules(mockSchedules as any);

            expect(useScheduleStore.getState().schedules).toEqual(mockSchedules);
        });

        it('setLoading이 loading 상태를 업데이트해야 합니다', () => {
            useScheduleStore.getState().setLoading(false);
            expect(useScheduleStore.getState().loading).toBe(false);

            useScheduleStore.getState().setLoading(true);
            expect(useScheduleStore.getState().loading).toBe(true);
        });

        it('setError가 error 상태를 업데이트해야 합니다', () => {
            const errorMessage = '에러 발생';
            useScheduleStore.getState().setError(errorMessage);

            expect(useScheduleStore.getState().error).toBe(errorMessage);

            useScheduleStore.getState().setError(null);
            expect(useScheduleStore.getState().error).toBeNull();
        });

        it('setCurrentPage가 currentPage를 업데이트해야 합니다', () => {
            useScheduleStore.getState().setCurrentPage(3);
            expect(useScheduleStore.getState().currentPage).toBe(3);
        });

        it('setTotalPages가 totalPages를 업데이트해야 합니다', () => {
            useScheduleStore.getState().setTotalPages(10);
            expect(useScheduleStore.getState().totalPages).toBe(10);
        });

        it('setTotalElements가 totalElements를 업데이트해야 합니다', () => {
            useScheduleStore.getState().setTotalElements(100);
            expect(useScheduleStore.getState().totalElements).toBe(100);
        });
    });

    describe('필터 액션', () => {
        it('setFilters가 필터를 업데이트하고 페이지를 1로 리셋해야 합니다', () => {
            const newFilters = {
                keyword: 'LG',
                homeTeamId: 1,
                sort: 'matchDate',
                isDesc: false,
                page: 1,
                size: 10,
            };

            useScheduleStore.getState().setCurrentPage(5);
            useScheduleStore.getState().setFilters(newFilters as any);

            const state = useScheduleStore.getState();
            expect(state.filters).toMatchObject(newFilters);
            expect(state.currentPage).toBe(1);
        });

        it('updateFilter가 특정 필터를 업데이트하고 페이지를 1로 리셋해야 합니다', () => {
            useScheduleStore.getState().setCurrentPage(5);
            useScheduleStore.getState().updateFilter('keyword', 'KIA');

            const state = useScheduleStore.getState();
            expect(state.filters.keyword).toBe('KIA');
            expect(state.currentPage).toBe(1);
        });

        it('resetFilters가 모든 필터를 초기화해야 합니다', () => {
            // 필터 변경
            useScheduleStore.getState().updateFilter('keyword', 'LG');
            useScheduleStore.getState().setCurrentPage(5);

            // 리셋
            useScheduleStore.getState().resetFilters();

            const state = useScheduleStore.getState();
            expect(state.filters.keyword).toBe('');
            expect(state.filters.sort).toBe('createdAt');
            expect(state.currentPage).toBe(1);
        });

        it('reset이 모든 상태를 초기화해야 합니다', () => {
            // 상태 변경
            useScheduleStore.getState().setSchedules([{ id: 1 } as any]);
            useScheduleStore.getState().setLoading(true);
            useScheduleStore.getState().setError('에러');
            useScheduleStore.getState().setCurrentPage(5);

            // 리셋
            useScheduleStore.getState().reset();

            const state = useScheduleStore.getState();
            expect(state.schedules).toEqual([]);
            expect(state.loading).toBe(false);
            expect(state.error).toBeNull();
            expect(state.currentPage).toBe(1);
        });
    });
});

describe('Schedule Actions', () => {
    beforeEach(() => {
        useScheduleStore.getState().reset();
        vi.clearAllMocks();
    });

    it('fetchSchedules가 성공적으로 데이터를 가져와야 합니다', async () => {
        const { scheduleActions } = await import('@/store/schedule/actions');

        const mockData = {
            dtoList: [
                { id: 1, title: '경기 1' },
                { id: 2, title: '경기 2' },
            ],
            totalCount: 50,
        };

        mockSearchSchedules.mockResolvedValue(mockData);

        await scheduleActions.fetchSchedules();

        const state = useScheduleStore.getState();
        expect(state.schedules).toEqual(mockData.dtoList);
        expect(state.totalPages).toBe(5); // 50 / 10 = 5
        expect(state.totalElements).toBe(50);
        expect(state.loading).toBe(false);
        expect(state.error).toBeNull();
    });

    it('fetchSchedules가 실패 시 에러를 설정해야 합니다', async () => {
        const { scheduleActions } = await import('@/store/schedule/actions');

        const error = new Error('API 에러');
        mockSearchSchedules.mockRejectedValue(error);

        await expect(scheduleActions.fetchSchedules()).rejects.toThrow('API 에러');

        const state = useScheduleStore.getState();
        expect(state.error).toBe('API 에러');
        expect(state.loading).toBe(false);
    });
});
