"use client";

import { useEffect, useSyncExternalStore } from "react";

const THEME_EVENT = "theme-change";

function subscribe(callback: () => void) {
    window.addEventListener("storage", callback);
    window.addEventListener(THEME_EVENT, callback);
    return () => {
        window.removeEventListener("storage", callback);
        window.removeEventListener(THEME_EVENT, callback);
    };
}

function getSnapshot() {
    try {
        return localStorage.getItem("theme") === "dark";
    } catch {
        return false;
    }
}

function getServerSnapshot() {
    return false;
}

export default function ThemeToogle() {
    const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", dark);
    }, [dark]);

    const toggle = () => {
        const next = !dark;
        try {
            localStorage.setItem("theme", next ? "dark" : "light");
        } catch {}
        window.dispatchEvent(new Event(THEME_EVENT));
    };

    return (
        <button onClick={toggle} aria-label="Toggle theme" className="py-2 text-left hover:text-orange-400 md:py-0">
            {dark ? "🔆 Light" : " 🌙 Dark"}
        </button>
    );
}
