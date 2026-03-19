import PropTypes from 'prop-types';
import { HiMail, HiDevicePhoneMobile } from 'react-icons/hi';

/**
 * AuthMethodSelector Component - Step 2 of authentication flow
 * Allows user to select between email and phone verification
 */
const AuthMethodSelector = ({ onSelect, selectedEmail = '' }) => {
    const methods = [
        {
            id: 'email',
            title: '이메일 인증',
            description: `${selectedEmail}으로 인증 코드를 발송합니다.`,
            icon: HiMail,
            iconColor: 'text-blue-400',
            bgColor: 'bg-blue-400/10',
        },
        {
            id: 'phone',
            title: '휴대폰 인증',
            description: '휴대폰 번호로 인증 코드를 발송합니다.',
            icon: HiDevicePhoneMobile,
            iconColor: 'text-green-400',
            bgColor: 'bg-green-400/10',
        },
    ];

    const handleSelect = (methodId) => {
        onSelect(methodId);
    };

    return (
        <div className="w-full">
            <p className="text-center text-gray-300 mb-6">
                인증 수단을 선택해주세요.
            </p>

            <div className="space-y-4">
                {methods.map((method) => {
                    const Icon = method.icon;
                    return (
                        <button
                            key={method.id}
                            onClick={() => handleSelect(method.id)}
                            className="w-full p-4 bg-white/5 border border-gray-700 rounded-xl hover:border-primary/50 hover:bg-white/10 transition-all duration-300 text-left group"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`p-3 rounded-lg ${method.bgColor} ${method.iconColor} group-hover:scale-110 transition-transform duration-300`}>
                                    <Icon size={24} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-white mb-1">
                                        {method.title}
                                    </h3>
                                    <p className="text-sm text-gray-400">
                                        {method.description}
                                    </p>
                                </div>
                                <div className="text-gray-500 group-hover:text-primary transition-colors">
                                    <svg
                                        className="w-5 h-5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

AuthMethodSelector.propTypes = {
    onSelect: PropTypes.func.isRequired,
    selectedEmail: PropTypes.string,
};

AuthMethodSelector.defaultProps = {
    selectedEmail: '',
};

export default AuthMethodSelector;
