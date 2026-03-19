// src/components/auth/LoginForm.jsx
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import LabelTextInput from '@/components/input/LabelTextInput';
import { Icons } from '@/components/team';

const LoginForm = () => {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError: setFormError,
    clearErrors,
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      clearErrors();
      clearError();
      await login(data.email, data.password);
      // 로그인 성공 후 메인 페이지로 이동
      navigate('/admin', { replace: true });
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || '로그인에 실패했습니다';
      setFormError('root', { type: 'manual', message });
    }
  };

  return (
    <div className="w-full max-w-md bg-dark-surface rounded-xl shadow-2xl p-8 animate-fade-in-up">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">KD Reservation</h1>
        <p className="text-gray-400">관리자 로그인</p>
      </div>

      {/* Form Error */}
      {(errors.root || error) && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl animate-fade-in">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-red-400 text-sm">{errors.root?.message || error}</p>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email Input */}
        <LabelTextInput
          label="이메일"
          type="email"
          placeholder="example@email.com"
          required
          error={errors.email?.message}
          {...register('email', {
            required: '이메일을 입력해주세요',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: '올바른 이메일 형식이 아닙니다',
            },
          })}
        />

        {/* Password Input */}
        <div>
          <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
            비밀번호
            <span className="text-primary">*</span>
          </label>
          <input
            type="password"
            placeholder="비밀번호 (8자 이상)"
            autoComplete="current-password"
            className={`w-full px-4 py-3 bg-dark-bg/50 border rounded-xl text-white placeholder-gray-500 outline-none transition-all ${
              errors.password
                ? 'border-red-500/50 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
                : 'border-dark-border focus:border-primary focus:ring-2 focus:ring-primary/20'
            }`}
            {...register('password', {
              required: '비밀번호를 입력해주세요',
              minLength: {
                value: 8,
                message: '비밀번호는 8자 이상이어야 합니다',
              },
            })}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading || isSubmitting}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover text-white rounded-xl font-medium transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading || isSubmitting ? (
            <>
              <Icons.loading />
              <span>로그인 중...</span>
            </>
          ) : (
            <span>로그인</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
