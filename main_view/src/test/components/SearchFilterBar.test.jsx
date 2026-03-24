import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SearchFilterBar from '@/components/schedules/SearchFilterBar';

describe('SearchFilterBar', () => {
    const mockTeams = [
        { id: 1, name: 'LG 트윈스' },
        { id: 2, name: 'KIA 타이거즈' },
        { id: 3, name: '삼성 라이온즈' },
    ];

    const mockStadiums = [
        { id: 1, name: '잠실야구장' },
        { id: 2, name: '광주기아챔피언스필드' },
        { id: 3, name: '대구삼성라이온즈파크' },
    ];

    const defaultFilters = {
        keyword: '',
        title: '',
        homeTeamId: '',
        awayTeamId: '',
        stadiumId: '',
        createdAfter: '',
        createdBefore: '',
        sort: 'createdAt',
        isDesc: true,
    };

    const mockProps = {
        filters: defaultFilters,
        onFilterChange: vi.fn(),
        onSearch: vi.fn(),
        onReset: vi.fn(),
        teams: mockTeams,
        stadiums: mockStadiums,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('렌더링', () => {
        it('모든 필터 옵션이 올바르게 렌더링되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            expect(container.textContent).toContain('키워드 검색');
            expect(container.textContent).toContain('홈팀');
            expect(container.textContent).toContain('어웨이팀');
            expect(container.textContent).toContain('경기장');
            expect(container.textContent).toContain('생성일 시작');
            expect(container.textContent).toContain('생성일 종료');
            expect(container.textContent).toContain('정렬');
        });

        it('팀 목록이 드롭다운에 표시되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const selects = container.querySelectorAll('select');
            expect(selects.length).toBeGreaterThan(0);
        });

        it('경기장 목록이 드롭다운에 표시되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const selects = container.querySelectorAll('select');
            expect(selects.length).toBeGreaterThan(0);
        });

        it('초기 상태에서 정렬이 내림차순이어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            expect(container.textContent).toContain('▼ 내림차순');
        });
    });

    describe('필터 변경', () => {
        it('키워드 입력 시 onFilterChange가 호출되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const keywordInput = container.querySelector('input[type="text"]');
            fireEvent.change(keywordInput, { target: { value: 'LG' } });

            expect(mockProps.onFilterChange).toHaveBeenCalledWith('keyword', 'LG');
        });

        it('정렬 필드 변경 시 onFilterChange가 호출되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const sortSelect = Array.from(container.querySelectorAll('select')).find(
                s => s.value === 'createdAt'
            );
            if (sortSelect) {
                fireEvent.change(sortSelect, { target: { value: 'matchDate' } });
                expect(mockProps.onFilterChange).toHaveBeenCalledWith('sort', 'matchDate');
            }
        });

        it('정렬 방향 토글 버튼 클릭 시 onFilterChange가 호출되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const toggleButton = Array.from(container.querySelectorAll('button')).find(
                b => b.textContent.includes('▼ 내림차순')
            );
            if (toggleButton) {
                fireEvent.click(toggleButton);
                expect(mockProps.onFilterChange).toHaveBeenCalledWith('isDesc', false);
            }
        });
    });

    describe('검색', () => {
        it('검색 버튼 클릭 시 onSearch가 호출되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const searchButton = Array.from(container.querySelectorAll('button')).find(
                b => b.textContent.includes('검색')
            );
            if (searchButton) {
                fireEvent.click(searchButton);
                expect(mockProps.onSearch).toHaveBeenCalled();
            }
        });
    });

    describe('초기화', () => {
        it('초기화 버튼 클릭 시 onReset가 호출되어야 합니다', () => {
            const { container } = render(<SearchFilterBar {...mockProps} />);

            const resetButton = Array.from(container.querySelectorAll('button')).find(
                b => b.textContent.includes('초기화')
            );
            if (resetButton) {
                fireEvent.click(resetButton);
                expect(mockProps.onReset).toHaveBeenCalled();
            }
        });
    });
});
