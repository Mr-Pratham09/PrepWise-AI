import { createContext, useState, useEffect } from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";
import { getMe } from "./services/auth.api";
import type { AuthUser } from "./types/auth.types";

type AuthContextValue = {
    user: AuthUser | null;
    setUser: Dispatch<SetStateAction<AuthUser | null>>;
    loading: boolean;
    setLoading: Dispatch<SetStateAction<boolean>>;
    actionLoading: boolean;
    setActionLoading: Dispatch<SetStateAction<boolean>>;
};

type AuthProviderProps = {
    children: ReactNode;
};

export const AuthContext = createContext<AuthContextValue | undefined>(
    undefined
);

export const AuthProvider = ({ children }: AuthProviderProps) => {

    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [actionLoading, setActionLoading] = useState<boolean>(false);

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const data = await getMe();
                if (data) {
                    setUser(data.user);
                }
            } catch (error) {
                console.error("Failed to fetch user:", error);
            } finally {
                setLoading(false);
            }
        };

        getAndSetUser();

    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                setLoading,
                actionLoading,
                setActionLoading
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}