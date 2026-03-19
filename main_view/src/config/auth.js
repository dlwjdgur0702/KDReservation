/**
 * Authentication configuration constants
 */

// Auth step identifiers
export const AUTH_STEPS = {
    EMAIL: 'email',
    METHOD_SELECT: 'method-select',
    EMAIL_AUTH: 'email-auth',
    PHONE_AUTH: 'phone-auth',
};

// Auth method identifiers
export const AUTH_METHODS = {
    EMAIL: 'email',
    PHONE: 'phone',
};

// Auth configuration
export const AUTH_CONFIG = {
    CODE_LENGTH: 6,
    CODE_EXPIRY_MINUTES: 5,
    RESEND_COOLDOWN_SECONDS: 60,
    TEST_CODE: '123456',
};

// Auth steps array for progress indicator
export const AUTH_STEP_LIST = [
    AUTH_STEPS.EMAIL,
    AUTH_STEPS.METHOD_SELECT,
    AUTH_STEPS.EMAIL_AUTH,
    AUTH_STEPS.PHONE_AUTH,
];
