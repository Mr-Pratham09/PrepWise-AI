import { useContext } from "react";
import axios from "axios";

import { AuthContext } from "../auth.context";

import {
    login,
    register,
    logout
} from "../services/auth.api";

import type {
    LoginPayload,
    RegisterPayload,
    AuthActionResult,
    AuthApiFailure
} from "../types/auth.types";


const getErrorResult = (
    error: unknown,
    fallbackMessage: string
): AuthActionResult => {

    if (axios.isAxiosError<AuthApiFailure>(error)) {
        const responseData = error.response?.data;

        return {
            success: false,
            errors: responseData?.errors || {},
            message: responseData?.message || fallbackMessage
        };
    }

    return {
        success: false,
        message: fallbackMessage
    };
};


export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    const {
        user,
        setUser,
        loading,
        actionLoading,
        setActionLoading
    } = context;


    const handleLogin = async ({
        identifier,
        password
    }: LoginPayload): Promise<AuthActionResult> => {

        setActionLoading(true);

        try {
            const data = await login({ identifier, password });

            setUser(data.user);

            return {
                success: true
            };

        } catch (err: unknown) {

            return getErrorResult(
                err,
                "Unable to login. Please try again."
            );

        } finally {
            setActionLoading(false);
        }
    };


    const handleRegister = async ({
        name,
        username,
        email,
        password
    }: RegisterPayload): Promise<AuthActionResult> => {

        setActionLoading(true);

        try {
            const data = await register({
                name,
                username,
                email,
                password
            });

            setUser(data.user);

            return {
                success: true
            };

        } catch (err: unknown) {

            return getErrorResult(
                err,
                "Unable to register. Please try again."
            );

        } finally {
            setActionLoading(false);
        }
    };


    const handleLogout = async (): Promise<AuthActionResult> => {

        setActionLoading(true);

        try {
            await logout();

            setUser(null);

            return {
                success: true
            };

        } catch (err: unknown) {

            return getErrorResult(
                err,
                "Unable to logout. Please try again."
            );

        } finally {
            setActionLoading(false);
        }
    };


    return {
        user,
        loading,
        actionLoading,
        handleLogin,
        handleRegister,
        handleLogout
    };
};