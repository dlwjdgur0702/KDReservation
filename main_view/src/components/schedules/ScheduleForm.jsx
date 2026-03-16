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
