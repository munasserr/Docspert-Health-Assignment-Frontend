import api from "@/lib/axios";
import { TokenPair } from "@/types";

export interface SignupPayload {
    username: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    password: string;
    password_confirm: string;
}

export interface SignupResponse {
    user: {
        id: number;
        username: string;
        email: string;
    };
    access: string;
    refresh: string;
}

export const signup = (payload: SignupPayload) =>
    api.post<SignupResponse>("/auth/signup/", payload);

export const login = (username: string, password: string) =>
    api.post<TokenPair>("/auth/login/", { username, password });

export const refreshAccessToken = (refresh: string) =>
    api.post<TokenPair>("/auth/token/refresh/", { refresh });

export const logout = (refresh: string) =>
    api.post("/auth/logout/", { refresh });
