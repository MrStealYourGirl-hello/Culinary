"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { createClient } from "@/lib/client";
import { useApp } from "./Providers";

type Profile = {
    id: string;
    name: string;
    email: string;
    role: "customer" | "admin";
};

type AuthState = {
    profile: Profile | null;
    isAdmin: boolean;
    loading: boolean;
    login: (email: string, password: string) => Promise<string | null>;
    register: (
        name: string,
        email: string,
        password: string
    ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
    return ctx;
}

export default function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = useMemo(() => createClient(), []);
    const app = useApp();

    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);

    const setUserRef = useRef(app.setSessionUser);
    useEffect(() => {
        setUserRef.current = app.setSessionUser;
    });

    useEffect(() => {
        let cancelled = false;
        let latestReq = 0;

        const syncSession = async (session: Session | null) => {
            const reqId = ++latestReq;
            const userId = session?.user.id ?? null;
            const userEmail = session?.user.email?.toLowerCase() ?? null;
            setUserRef.current(userEmail);

            if (!userId) {
                if (!cancelled && reqId === latestReq) {
                    setProfile(null);
                    setLoading(false);
                }
                return;
            }

            const { data, error } = await supabase
                .from("profile")
                .select("id, name, email, role")
                .eq("id", userId)
                .maybeSingle();

            if (cancelled || reqId !== latestReq) return;
            if (error) {
                console.error("Failed to load profile:", error.message);
                setLoading(false);
                return;
            }
            setProfile((data as Profile) ?? null);
            setLoading(false);
        };

        supabase.auth.getSession().then(({ data }) => {
            syncSession(data.session);
        });

        const { data } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "TOKEN_REFRESHED" && !session) return;
            syncSession(session);
        });

        return () => {
            cancelled = true;
            data.subscription.unsubscribe();
        };
    }, [supabase]);

    const login = async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
        });
        if (!error) return null;
        const msg = error.message.toLowerCase();
        if (msg.includes("email not confirmed"))
            return "Please confirm your email first. Check your inbox.";
        if (msg.includes("invalid login")) return "Incorrect email or password.";
        return error.message;
    };

    const register = async (name: string, email: string, password: string) => {
        const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: { data: { name: name.trim() } },
        });
        if (error) return { error: error.message, needsConfirmation: false };
        if (data.user && data.user.identities && data.user.identities.length === 0)
            return {
                error: "An account with this email already exists.",
                needsConfirmation: false,
            };
        return { error: null, needsConfirmation: !data.session };
    };

    const logout = async () => {
        await supabase.auth.signOut();
        app.logout();
    };

    return (
        <AuthContext.Provider
            value={{
                profile,
                isAdmin: profile?.role === "admin",
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}