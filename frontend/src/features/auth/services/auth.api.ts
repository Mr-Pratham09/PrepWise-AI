import axios from "axios";

import type {
    AuthApiSuccess,
    GetMeResponse,
    LoginPayload,
    LogoutApiResponse,
    RegisterPayload
} from "../types/auth.types";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true
});

export async function register({
    name,
    username,
    email,
    password
}: RegisterPayload): Promise<AuthApiSuccess> {

    const response = await api.post<AuthApiSuccess>(
        "/api/auth/register",
        {
            name,
            username,
            email,
            password
        }
    );

    return response.data;
}

export async function login({
    identifier,
    password
}: LoginPayload): Promise<AuthApiSuccess> {

    const response = await api.post<AuthApiSuccess>(
        "/api/auth/login",
        {
            identifier,
            password
        }
    );

    return response.data;
}

export async function logout(): Promise<LogoutApiResponse> {

    const response = await api.get<LogoutApiResponse>(
        "/api/auth/logout"
    );

    return response.data;
}

export async function getMe(): Promise<GetMeResponse | null> {
    try {

        const response = await api.get<GetMeResponse>(
            "/api/auth/get-me"
        );
        return response.data;
    } catch(error) {
        if(axios.isAxiosError(error) && error.response?.status === 401) {
            return null;
        }
        throw error;
    }
}