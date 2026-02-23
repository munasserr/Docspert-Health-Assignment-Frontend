"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

const navLinks = [
    { href: "/patients", label: "Patients" },
    { href: "/consultations", label: "Consultations" },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { logout, user } = useAuth();
    const [signingOut, setSigningOut] = useState(false);

    const handleLogout = async () => {
        setSigningOut(true);
        try {
            await logout();
            router.replace("/login");
        } catch {
            toast.error("Sign out failed, please try again.");
        } finally {
            setSigningOut(false);
        }
    };

    return (
        <header
            style={{
                background: "var(--surface)",
                borderBottom: "1px solid var(--border)",
                position: "sticky",
                top: 0,
                zIndex: 50,
            }}
        >
            <div
                className="container"
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    height: 56,
                }}
            >
                <Link
                    href="/patients"
                    style={{
                        fontWeight: 700,
                        fontSize: 15,
                        color: "var(--text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}
                >
                    <span style={{ color: "var(--accent)", fontSize: 18 }}>⚕</span>
                    CMS
                </Link>

                <nav style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    {navLinks.map((link) => {
                        const active = pathname.startsWith(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "var(--radius-sm)",
                                    fontSize: 14,
                                    fontWeight: 500,
                                    color: active ? "var(--accent)" : "var(--text-secondary)",
                                    background: active ? "var(--accent-surface)" : "transparent",
                                    transition:
                                        "background var(--transition), color var(--transition)",
                                }}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {user && (
                        <span
                            style={{
                                fontSize: 13,
                                color: "var(--text-secondary)",
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                            }}
                        >
                            <span
                                style={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: "50%",
                                    background: "var(--accent-surface)",
                                    border: "1px solid rgba(88,166,255,0.2)",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: 11,
                                    fontWeight: 700,
                                    color: "var(--accent)",
                                }}
                            >
                                {user.username[0].toUpperCase()}
                            </span>
                            {user.username}
                        </span>
                    )}

                    <button
                        onClick={handleLogout}
                        disabled={signingOut}
                        className="btn btn-secondary btn-sm"
                    >
                        {signingOut ? (
                            <span className="spinner" style={{ width: 12, height: 12 }} />
                        ) : (
                            "Sign out"
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
