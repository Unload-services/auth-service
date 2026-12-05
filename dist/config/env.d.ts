export declare const env: {
    NODE_ENV: "development" | "production" | "test";
    PORT: number;
    APP_NAME: string;
    CORS_ORIGIN: string;
    DATABASE_URL: string;
    DIRECT_URL?: string | undefined;
    JWT_ACCESS_SECRET: string;
    JWT_REFRESH_SECRET: string;
    JWT_ACCESS_EXPIRES_IN: string;
    JWT_REFRESH_EXPIRES_IN: string;
    BCRYPT_SALT_ROUNDS: number;
    MAX_FAILED_LOGIN_ATTEMPTS: number;
    ACCOUNT_LOCK_MINUTES: number;
};
