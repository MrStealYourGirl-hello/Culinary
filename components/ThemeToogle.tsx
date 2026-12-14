"use client";

import { useEffect, useState } from "react";

export default function ThemeToogle() {
    const [dark, setDark] = useState(false);

    useEffect(() => {
        let isDark = false;
        try {
            isDark = localStorage.getItem("theme") === "dark";
        } catch {}
        setDark(isDark);
        document.documentElement.classList.toggle("dark", isDark);
    }, []);

    const toggle = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        try {
            localStorage.setItem("theme", next ? "dark" : "light");
        } catch {}
    };
    return (
    <button onClick={toggle} aria-label="Toggle theme" className="py-2 text-left hover:text-orange-400 md:py-0">
        {dark ? "🔆 Light" : " 🌙 Dark"}
    </button>
    );

}


