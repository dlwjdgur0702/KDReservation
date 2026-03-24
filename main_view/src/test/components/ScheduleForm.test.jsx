import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import ScheduleForm from '@/components/schedules/ScheduleForm';

// Mock react-router-dom
vi.mock('react-router-dom', () => ({
    useNavigate: () => vi.fn(),
}));

describe('ScheduleForm', () => {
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

    const mockProps = {
        teams: mockTeams,
        stadiums: mockStadiums,
        onSubmit: vi.fn(),
        onCancel: vi.fn(),
        loading: false,
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('렌더링', () => {
        it('모든 필드가 올바르게 렌더링되어야 합니다', () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            // textContent로 label 찾기
            expect(container.textContent).toContain('제목');
            expect(container.textContent).toContain('홈 팀');
            expect(container.textContent).toContain('어웨이 팀');
            expect(container.textContent).toContain('경기장');
            expect(container.textContent).toContain('경기 일시');

            // input 요소 확인
            expect(container.querySelector('input[name="title"]')).toBeInTheDocument();
            expect(container.querySelector('select[name="homeTeamId"]')).toBeInTheDocument();
            expect(container.querySelector('select[name="awayTeamId"]')).toBeInTheDocument();
            expect(container.querySelector('select[name="stadiumId"]')).toBeInTheDocument();
            expect(container.querySelector('input[name="matchDate"]')).toBeInTheDocument();
        });

        it('팀 목록이 올바르게 표시되어야 합니다', () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const homeTeamSelect = container.querySelector('select[name="homeTeamId"]');
            expect(homeTeamSelect).toBeInTheDocument();

            const options = homeTeamSelect.querySelectorAll('option');
            expect(options).toHaveLength(4); // "홈 팀 선택" + 3개 팀
        });

        it('경기장 목록이 올바르게 표시되어야 합니다', () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const stadiumSelect = container.querySelector('select[name="stadiumId"]');
            const options = stadiumSelect.querySelectorAll('option');
            expect(options).toHaveLength(4); // "경기장 선택" + 3개 경기장
        });
    });

    describe('유효성 검사', () => {
        it('빈 폼 제출 시 유효성 검사 에러를 표시해야 합니다', async () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const submitButton = screen.getByText('일정 추가');
            fireEvent.click(submitButton);

            await waitFor(() => {
                expect(container.textContent).toContain('제목을 입력해주세요.');
                expect(container.textContent).toContain('홈 팀을 선택해주세요.');
                expect(container.textContent).toContain('어웨이 팀을 선택해주세요.');
                expect(container.textContent).toContain('경기장을 선택해주세요.');
                expect(container.textContent).toContain('경기 일시를 선택해주세요.');
            });

            expect(mockProps.onSubmit).not.toHaveBeenCalled();
        });

        it('홈팀과 어웨이팀이 같으면 에러를 표시해야 합니다', async () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const futureDate = new Date();
            futureDate.setFullYear(futureDate.getFullYear() + 1);
            const futureDateStr = futureDate.toISOString().slice(0, 16);

            // 모든 필드 채우기
            fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'LG vs KIA' } });
            fireEvent.change(container.querySelector('select[name="homeTeamId"]'), { target: { value: '1' } });
            fireEvent.change(container.querySelector('select[name="awayTeamId"]'), { target: { value: '1' } }); // 같은 팀
            fireEvent.change(container.querySelector('select[name="stadiumId"]'), { target: { value: '1' } });
            fireEvent.change(container.querySelector('input[name="matchDate"]'), { target: { value: futureDateStr } });

            // 폼 제출
            const submitButton = screen.getByText('일정 추가');
            fireEvent.click(submitButton);

            await waitFor(() => {
                expect(container.textContent).toContain('홈 팀과 어웨이 팀은 같을 수 없습니다.');
            });

            expect(mockProps.onSubmit).not.toHaveBeenCalled();
        });

        it('과거 날짜 선택 시 에러를 표시해야 합니다', async () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const pastDate = new Date();
            pastDate.setFullYear(pastDate.getFullYear() - 1);
            const pastDateStr = pastDate.toISOString().slice(0, 16);

            const dateInput = container.querySelector('input[name="matchDate"]');
            fireEvent.change(dateInput, { target: { value: pastDateStr } });

            const submitButton = screen.getByText('일정 추가');
            fireEvent.click(submitButton);

            await waitFor(() => {
                expect(container.textContent).toContain('과거 날짜는 선택할 수 없습니다.');
            });
        });
    });

    describe('폼 제출', () => {
        it('유효한 데이터로 제출 시 onSubmit을 호출해야 합니다', async () => {
            const { container } = render(<ScheduleForm {...mockProps} />);

            const futureDate = new Date();
            futureDate.setFullYear(futureDate.getFullYear() + 1);
            const futureDateStr = futureDate.toISOString().slice(0, 16);

            fireEvent.change(container.querySelector('input[name="title"]'), { target: { value: 'LG vs KIA' } });
            fireEvent.change(container.querySelector('select[name="homeTeamId"]'), { target: { value: '1' } });
            fireEvent.change(container.querySelector('select[name="awayTeamId"]'), { target: { value: '2' } });
            fireEvent.change(container.querySelector('select[name="stadiumId"]'), { target: { value: '1' } });
            fireEvent.change(container.querySelector('input[name="matchDate"]'), { target: { value: futureDateStr } });

            const submitButton = screen.getByText('일정 추가');
            fireEvent.click(submitButton);

            await waitFor(() => {
                expect(mockProps.onSubmit).toHaveBeenCalledWith({
                    matchDate: expect.any(String),
                    title: 'LG vs KIA',
                    homeTeamId: 1,
                    awayTeamId: 2,
                    stadiumId: 1,
                });
            });
        });

        it('취소 버튼 클릭 시 onCancel을 호출해야 합니다', () => {
            render(<ScheduleForm {...mockProps} />);

            const cancelButton = screen.getByText('취소');
            fireEvent.click(cancelButton);

            expect(mockProps.onCancel).toHaveBeenCalled();
        });
    });

    describe('수정 모드', () => {
        it('initialData가 있으면 필드가 채워져 있어야 합니다', () => {
            const initialData = {
                title: '수정된 제목',
                match: {
                    homeTeam: { id: 1, name: 'LG 트윈스' },
                    awayTeam: { id: 2, name: 'KIA 타이거즈' },
                    stadium: { id: 1, name: '잠실야구장' },
                },
                matchDate: '2026-12-25T14:00:00',
            };

            const { container } = render(<ScheduleForm {...mockProps} initialData={initialData} />);

            expect(container.querySelector('input[name="title"]').value).toBe('수정된 제목');
            expect(container.querySelector('select[name="homeTeamId"]').value).toBe('1');
            expect(container.querySelector('select[name="awayTeamId"]').value).toBe('2');
            expect(container.querySelector('select[name="stadiumId"]').value).toBe('1');
        });

        it('수정 모드에서 버튼 텍스트가 "일정 수정"이어야 합니다', () => {
            const initialData = {
                title: '제목',
                matchDate: '2026-12-25T14:00:00',
            };

            render(<ScheduleForm {...mockProps} initialData={initialData} />);

            expect(screen.getByText('일정 수정')).toBeInTheDocument();
            expect(screen.queryByText('일정 추가')).not.toBeInTheDocument();
        });
    });
});
