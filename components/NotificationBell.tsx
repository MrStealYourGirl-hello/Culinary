"use client";

import { useState } from "react";
import { useApp } from "./Providers";

export default function NotificationBell() {
    const { user, notifications, markNotificationsRead } = useApp();
    const [open, setOpen] = useState(false);

    const mine = notifications.filter((n) => n.to === user);
    const unread = mine.filter((n) => !n.read).length;

    const toggle = () => {
        if (open) markNotificationsRead();
        setOpen(!open);
    };

    return (
        <div className="relative">
            <button onClick={toggle} aria-label="Notifications" className="py-2 text-left hover:text-orange-400 md:py-0">
                🔔
                {unread > 0 && (
                    <span className="ml-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs">
                       {unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute left-0 top-full z-20 mt-2 max-h-80 w-72 overflow-auto rounded-xl border bg-white text-gray-900 shadow-lg md:left-auto md:right-0">
                    <p className="border-b p-3 text-sm font-semibold">Notifications</p>
                    {mine.length === 0 && (
                        <p className="p-4 text-sm text-gray-600">No notifications yet.</p>
                    )}
                    {mine.map((n) => (
                        <div key={n.id} className={`border-b p-3 text-sm last:border-b-0 ${n.read ? "" : "bg-orange-50"}`}>
                            <p>{n.message}</p>
                            <p className="mt-0.5 text-xs text-gray-600">{n.date}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}