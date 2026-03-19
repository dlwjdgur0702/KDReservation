import { useState } from 'react';
import PropTypes from 'prop-types';
import { validateEmail } from '../../lib/validation';

/**
 * EmailLoginForm Component - Step 1 of authentication flow
 * Handles email input and validation
 */
const EmailLoginForm = ({ email, onChange, onSubmit, initialError = '' }) => {
    const [localEmail, setLocalEmail] = useState(email || '');
    const [error, setError] = useState(initialError);

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validate email
        const validationError = validateEmail(localEmail);
        if (validationError) {
            setError(validationError);
            return;
        }

        setError('');
        onChange(localEmail);
        onSubmit();
    };

    const handleChange = (value) => {
        setLocalEmail(value);
        // Clear error when user starts typing
        if (error) {
            setError('');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <div className="mb-6">
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                    이메일
                    <span className="text-primary ml-1">*</span>
                </label>
                <input
                    id="email"
                    type="email"
                    value={localEmail}
                    onChange={(e) => handleChange(e.target.value)}
                    placeholder="example@domain.com"
                    autoComplete="email"
                    className={`w-full px-4 py-3 bg-white/5 border rounded-xl text-white placeholder-gray-500 focus:ring-2 outline-none transition-all ${
                        error
                            ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-gray-700 focus:border-primary focus:ring-primary/20'
                    }`}
                />
                {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
            </div>

            <button
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 active:translate-y-0"
            >
                다음
            </button>
        </form>
    );
};

EmailLoginForm.propTypes = {
    email: PropTypes.string,
    onChange: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    initialError: PropTypes.string,
};

EmailLoginForm.defaultProps = {
    email: '',
    initialError: '',
};

export default EmailLoginForm;
