import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout } from "../services/auth.api";

export const useAuth = () => {
    const context = useContext(AuthContext);

    const { user, setUser, loading, actionLoading, setActionLoading } = context;

    const handleLogin = async ({ identifier, password }) => {
        setActionLoading(true);

        try {
            const data = await login({ identifier, password });

            if (!data?.success || !data?.user) {
                return {
                    success: false,
                    errors: data?.errors || {},
                    message: data?.message || ""
                };
            }

            setUser(data.user);

            return {
                success: true
            };

        } catch (err) {
            return {
                success: false,
                errors: err.response?.data?.errors || {},
                message: err.response?.data?.message || "Unable to login. Please try again."
            };

        } finally {
            setActionLoading(false);
        }
    }

    const handleRegister = async ({ name, username, email, password }) => {
        setActionLoading(true);

        try {
            const data = await register({ name, username, email, password });

            if (!data?.success || !data?.user) {
                return {
                    success: false,
                    errors: data?.errors || {},
                    message: data?.message || ""
                };
            }

            setUser(data.user);

            return {
                success: true
            };

        } catch (err) {
            return {
                success: false,
                errors: err.response?.data?.errors || {},
                message: err.response?.data?.message || "Unable to register. Please try again."
            };

        } finally {
            setActionLoading(false);
        }
    }

    const handleLogout = async () => {
        setActionLoading(true);
        try {
            const data = await logout();

            if(!data?.success) {
                return {
                    success: false,
                    message: data?.message || "Unable to logout. Please try again."
                }
            }
            setUser(null);
        } catch (err) {
            console.log(err);
            return {
                success: false,
                message: err?.response?.data?.message || "Unable to logout. Please try again."
            }
        } finally {
            setActionLoading(false);
        }
    }

    return { user, loading, actionLoading, handleLogin, handleRegister, handleLogout }

}