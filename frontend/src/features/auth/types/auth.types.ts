export type AuthUser = {
    id: string;
    name: string;
    username: string;
    email: string;
};

export type RegisterPayload = {
    name: string;
    username: string;
    email: string;
    password: string;
};

export type LoginPayload = {
    identifier: string;
    password: string;
};

export type AuthFieldErrors = Partial<
    Record<
        "name" | "username" | "email" | "password" | "identifier",
        string
    >
>;

export type AuthApiSuccess = {
    success: true;
    message: string;
    user: AuthUser;
};

export type AuthApiFailure = {
    success: false;
    message?: string;
    errors?: AuthFieldErrors;
};

export type AuthApiResponse = AuthApiSuccess | AuthApiFailure;

export type GetMeResponse = {
    success: true;
    message: string;
    user: AuthUser;
};

export type LogoutApiResponse = {
    success: true;
    message: string;
};

export type AuthActionResult =
    | {
        success: true;
    }
    | {
        success: false;
        errors?: AuthFieldErrors;
        message?: string;
    };