"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

type Tab = "login" | "signup";

export default function LoginPage() {
    const { login, signup, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const [tab, setTab] = useState<Tab>("login");

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            router.replace("/patients");
        }
    }, [isAuthenticated, isLoading, router]);

    const switchTab = (next: Tab) => {
        setTab(next);
        setErrors({});
        setUsername("");
        setEmail("");
        setFirstName("");
        setLastName("");
        setPassword("");
        setPasswordConfirm("");
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);
        try {
            await login(username, password);
            router.replace("/patients");
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { data?: Record<string, string[]> | { detail?: string } };
            };
            const detail =
                (axiosError.response?.data as { detail?: string })?.detail;
            if (detail) {
                toast.error(detail);
            } else {
                toast.error("Invalid credentials. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);
        try {
            await signup({
                username,
                email: email || undefined,
                first_name: firstName || undefined,
                last_name: lastName || undefined,
                password,
                password_confirm: passwordConfirm,
            });
            toast.success("Account created — welcome!");
            router.replace("/patients");
        } catch (err: unknown) {
            const axiosError = err as {
                response?: { data?: Record<string, string[]> };
            };
            if (axiosError.response?.data) {
                setErrors(axiosError.response.data);
            } else {
                toast.error("Something went wrong. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
                background:
                    "radial-gradient(ellipse at 60% 10%, rgba(88,166,255,0.06) 0%, transparent 60%), var(--bg)",
            }}
        >
            <div style={{ width: "100%", maxWidth: 420 }}>
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 56,
                            height: 56,
                            borderRadius: "50%",
                            background: "var(--accent-surface)",
                            border: "1px solid rgba(88, 166, 255, 0.2)",
                            fontSize: 24,
                            marginBottom: 16,
                        }}
                    >
                        ⚕
                    </div>
                    <h1
                        style={{
                            fontSize: 22,
                            fontWeight: 700,
                            color: "var(--text-primary)",
                        }}
                    >
                        Consultation Management
                    </h1>
                    <p
                        style={{
                            fontSize: 14,
                            color: "var(--text-secondary)",
                            marginTop: 6,
                        }}
                    >
                        {tab === "login"
                            ? "Sign in to your account to continue"
                            : "Create a new account to get started"}
                    </p>
                </div>

                <div className="card">
                    <div
                        style={{
                            display: "flex",
                            background: "var(--bg)",
                            borderRadius: "var(--radius-sm)",
                            padding: 4,
                            marginBottom: 24,
                        }}
                    >
                        {(["login", "signup"] as Tab[]).map((t) => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => switchTab(t)}
                                style={{
                                    flex: 1,
                                    padding: "8px 0",
                                    borderRadius: "var(--radius-sm)",
                                    border: "none",
                                    cursor: "pointer",
                                    fontSize: 13,
                                    fontWeight: 600,
                                    transition:
                                        "background var(--transition), color var(--transition)",
                                    background: tab === t ? "var(--surface)" : "transparent",
                                    color:
                                        tab === t ? "var(--text-primary)" : "var(--text-secondary)",
                                    boxShadow:
                                        tab === t
                                            ? "0 1px 3px rgba(0,0,0,0.3)"
                                            : "none",
                                }}
                            >
                                {t === "login" ? "Sign In" : "Sign Up"}
                            </button>
                        ))}
                    </div>

                    {tab === "login" ? (
                        <form
                            onSubmit={handleLogin}
                            style={{ display: "flex", flexDirection: "column", gap: 16 }}
                        >
                            <div className="form-group">
                                <label className="form-label" htmlFor="login-username">
                                    Username
                                </label>
                                <input
                                    id="login-username"
                                    className="form-input"
                                    placeholder="admin"
                                    autoComplete="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="login-password">
                                    Password
                                </label>
                                <input
                                    id="login-password"
                                    type="password"
                                    className="form-input"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block btn-lg"
                                disabled={submitting}
                                style={{ marginTop: 4 }}
                            >
                                {submitting ? (
                                    <>
                                        <span
                                            className="spinner"
                                            style={{ width: 16, height: 16 }}
                                        />
                                        Signing in…
                                    </>
                                ) : (
                                    "Sign In"
                                )}
                            </button>
                        </form>
                    ) : (
                        <form
                            onSubmit={handleSignup}
                            style={{ display: "flex", flexDirection: "column", gap: 16 }}
                        >
                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-username">
                                    Username
                                </label>
                                <input
                                    id="signup-username"
                                    className="form-input"
                                    placeholder="john_doe"
                                    autoComplete="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                                {errors.username?.map((msg) => (
                                    <span key={msg} className="form-error">
                                        {msg}
                                    </span>
                                ))}
                            </div>

                            <div
                                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
                            >
                                <div className="form-group">
                                    <label className="form-label" htmlFor="signup-firstname">
                                        First Name{" "}
                                        <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                                            (opt)
                                        </span>
                                    </label>
                                    <input
                                        id="signup-firstname"
                                        className="form-input"
                                        placeholder="John"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="signup-lastname">
                                        Last Name{" "}
                                        <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                                            (opt)
                                        </span>
                                    </label>
                                    <input
                                        id="signup-lastname"
                                        className="form-input"
                                        placeholder="Doe"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-email">
                                    Email{" "}
                                    <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
                                        (opt)
                                    </span>
                                </label>
                                <input
                                    id="signup-email"
                                    type="email"
                                    className="form-input"
                                    placeholder="john@example.com"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                {errors.email?.map((msg) => (
                                    <span key={msg} className="form-error">
                                        {msg}
                                    </span>
                                ))}
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-password">
                                    Password
                                </label>
                                <input
                                    id="signup-password"
                                    type="password"
                                    className="form-input"
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                {errors.password?.map((msg) => (
                                    <span key={msg} className="form-error">
                                        {msg}
                                    </span>
                                ))}
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-password-confirm">
                                    Confirm Password
                                </label>
                                <input
                                    id="signup-password-confirm"
                                    type="password"
                                    className="form-input"
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    value={passwordConfirm}
                                    onChange={(e) => setPasswordConfirm(e.target.value)}
                                    required
                                />
                                {errors.password_confirm?.map((msg) => (
                                    <span key={msg} className="form-error">
                                        {msg}
                                    </span>
                                ))}
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-block btn-lg"
                                disabled={submitting}
                                style={{ marginTop: 4 }}
                            >
                                {submitting ? (
                                    <>
                                        <span
                                            className="spinner"
                                            style={{ width: 16, height: 16 }}
                                        />
                                        Creating account…
                                    </>
                                ) : (
                                    "Create Account"
                                )}
                            </button>
                        </form>
                    )}
                </div>

                <p
                    style={{
                        textAlign: "center",
                        fontSize: 12,
                        color: "var(--text-muted)",
                        marginTop: 20,
                    }}
                >
                    {tab === "login"
                        ? "Don't have an account? "
                        : "Already have an account? "}
                    <button
                        type="button"
                        onClick={() => switchTab(tab === "login" ? "signup" : "login")}
                        style={{
                            background: "none",
                            border: "none",
                            color: "var(--accent)",
                            cursor: "pointer",
                            fontSize: 12,
                            padding: 0,
                        }}
                    >
                        {tab === "login" ? "Sign up" : "Sign in"}
                    </button>
                </p>
            </div>
        </div>
    );
}
