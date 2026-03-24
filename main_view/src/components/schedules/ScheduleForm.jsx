import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import ErrorMessage from '../common/ErrorMessage';
import Icons from '../team/Icons';

const ScheduleForm = ({ teams, stadiums, onSubmit, onCancel, loading, initialData }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch
    } = useForm({
        defaultValues: {
            title: '',
            homeTeamId: '',
            awayTeamId: '',
            stadiumId: '',
            matchDate: ''
        }
    });

    // initialData가 있으면 폼 값 설정
    useEffect(() => {
        if (initialData) {
            setValue('title', initialData.title || '');
            setValue('homeTeamId', initialData.match?.homeTeam?.id || initialData.homeTeamId || '');
            setValue('awayTeamId', initialData.match?.awayTeam?.id || initialData.awayTeamId || '');
            setValue('stadiumId', initialData.match?.stadium?.id || initialData.stadiumId || '');
            // datetime-local 형식으로 변환
            if (initialData.matchDate) {
                const date = new Date(initialData.matchDate);
                const offset = date.getTimezoneOffset() * 60000;
                const localDate = new Date(date.getTime() - offset);
                setValue('matchDate', localDate.toISOString().slice(0, 16));
            }
        }
    }, [initialData, setValue]);

    const homeTeamId = watch('homeTeamId');
    const awayTeamId = watch('awayTeamId');

    const onFormSubmit = (data) => {
        const payload = {
            matchDate: new Date(data.matchDate).toISOString(),
            title: data.title,
            homeTeamId: Number(data.homeTeamId),
            awayTeamId: Number(data.awayTeamId),
            stadiumId: Number(data.stadiumId)
        };
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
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
                            {...register('title', {
                                required: '제목을 입력해주세요.'
                            })}
                            disabled={loading}
                            placeholder="예: 삼성 vs KIA"
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white placeholder-gray-500 focus:ring-2 focus:ring-primary/20 outline-none transition-all ${
                                errors.title ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        />
                        {errors.title && (
                            <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
                        )}
                    </div>

                    {/* 홈 팀 */}
                    <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            홈 팀
                            <span className="text-primary">*</span>
                        </label>
                        <select
                            {...register('homeTeamId', {
                                required: '홈 팀을 선택해주세요.'
                            })}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                errors.homeTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">홈 팀 선택</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                        {errors.homeTeamId && (
                            <p className="mt-1 text-sm text-red-400">{errors.homeTeamId.message}</p>
                        )}
                    </div>

                    {/* 어웨이 팀 */}
                    <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            어웨이 팀
                            <span className="text-primary">*</span>
                        </label>
                        <select
                            {...register('awayTeamId', {
                                required: '어웨이 팀을 선택해주세요.',
                                validate: (value) => {
                                    if (homeTeamId && value === homeTeamId) {
                                        return '홈 팀과 어웨이 팀은 같을 수 없습니다.';
                                    }
                                    return true;
                                }
                            })}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                errors.awayTeamId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">어웨이 팀 선택</option>
                            {teams.map(team => (
                                <option key={team.id} value={team.id}>{team.name}</option>
                            ))}
                        </select>
                        {errors.awayTeamId && (
                            <p className="mt-1 text-sm text-red-400">{errors.awayTeamId.message}</p>
                        )}
                    </div>

                    {/* 경기장 */}
                    <div>
                        <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                            경기장
                            <span className="text-primary">*</span>
                        </label>
                        <select
                            {...register('stadiumId', {
                                required: '경기장을 선택해주세요.'
                            })}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none ${
                                errors.stadiumId ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        >
                            <option value="">경기장 선택</option>
                            {stadiums.map(stadium => (
                                <option key={stadium.id} value={stadium.id}>{stadium.name}</option>
                            ))}
                        </select>
                        {errors.stadiumId && (
                            <p className="mt-1 text-sm text-red-400">{errors.stadiumId.message}</p>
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
                            {...register('matchDate', {
                                required: '경기 일시를 선택해주세요.',
                                validate: (value) => {
                                    if (value) {
                                        const selectedDate = new Date(value);
                                        const now = new Date();
                                        if (selectedDate < now) {
                                            return '과거 날짜는 선택할 수 없습니다.';
                                        }
                                    }
                                    return true;
                                }
                            })}
                            disabled={loading}
                            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white focus:ring-2 focus:ring-primary/20 outline-none transition-all ${
                                errors.matchDate ? 'border-red-500' : 'border-dark-border focus:border-primary'
                            }`}
                        />
                        {errors.matchDate && (
                            <p className="mt-1 text-sm text-red-400">{errors.matchDate.message}</p>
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
                            <span>{initialData ? '일정 수정' : '일정 추가'}</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    );
};

export default ScheduleForm;
