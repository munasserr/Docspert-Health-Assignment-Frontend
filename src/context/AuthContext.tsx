"use client";

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    ReactNode,
} from "react";
import Cookies from "js-cookie";
import {
    login as loginApi,
    logout as logoutApi,
    signup as signupApi,
    SignupPayload,
} from "@/services/auth";

interface AuthUser {
    id: number;
    username: string;
    email: string;
}

interface AuthContextValue {
    isAuthenticated: boolean;
    isLoading: boolean;
    user: AuthUser | null;
    login: (username: string, password: string) => Promise<void>;
    signup: (payload: SignupPayload) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<AuthUser | null>(null);

    useEffect(() => {
        const token = Cookies.get("access_token");
        const savedUser = Cookies.get("user");
        if (token) {
            setIsAuthenticated(true);
            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch {
                    Cookies.remove("user");
                }
            }
        }
        setIsLoading(false);
    }, []);

    const login = useCallback(async (username: string, password: string) => {
        const { data } = await loginApi(username, password);
        Cookies.set("access_token", data.access, { expires: 1 });
        Cookies.set("refresh_token", data.refresh, { expires: 7 });
        setIsAuthenticated(true);
    }, []);

    const signup = useCallback(async (payload: SignupPayload) => {
        const { data } = await signupApi(payload);
        Cookies.set("access_token", data.access, { expires: 1 });
        Cookies.set("refresh_token", data.refresh, { expires: 7 });
        Cookies.set("user", JSON.stringify(data.user), { expires: 7 });
        setUser(data.user);
        setIsAuthenticated(true);
    }, []);

    const logout = useCallback(async () => {
        const refreshToken = Cookies.get("refresh_token");
        if (refreshToken) {
            try {
                await logoutApi(refreshToken);
            } catch {
                // Even if the server call fails, we still clear tokens locally
            }
        }
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        Cookies.remove("user");
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    return (
        <AuthContext.Provider
            value={{ isAuthenticated, isLoading, user, login, signup, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}
