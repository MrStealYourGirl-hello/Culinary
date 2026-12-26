"use client";

import { useState } from "react";
import { useApp } from "./Providers";
import { useAuth } from "./AuthProvider";

export default function NotificationBell() {
    const {
        user,
        notifications,
        markNotificationsRead,
        markNotificationRead,
        clearReadNotifications,
    } = useApp();
    const { isAdmin } = useAuth();
    const [open, setOpen] = useState(false);

    const mine = notifications.filter(
        (n) => n.to === user || (isAdmin && n.to === "admin@catering.com")
    );
    const unread = mine.filter((n) => !n.read).length;
    const hasRead = mine.some((n) => n.read);

    const toggle = () => {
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
                    <div className="flex items-center justify-between border-b p-3">
                        <p className="text-sm font-semibold">Notifications</p>
                        <div className="flex gap-2 text-xs">
                            {unread > 0 && (
                                <button
                                    onClick={markNotificationsRead}
                                    className="text-orange-600 hover:underline"
                                >
                                    Mark all read
                                </button>
                            )}
                            {hasRead && (
                                <button
                                    onClick={clearReadNotifications}
                                    className="text-gray-600 hover:underline"
                                >
                                    Clear read
                                </button>
                            )}
                        </div>
                    </div>
                    {mine.length === 0 && (
                        <p className="p-4 text-sm text-gray-600">No notifications yet.</p>
                    )}
                    {mine.map((n) => (
                        <button
                            key={n.id}
                            type="button"
                            onClick={() => !n.read && markNotificationRead(n.id)}
                            className={`block w-full border-b p-3 text-left text-sm last:border-b-0 ${
                                n.read ? "" : "bg-orange-50 hover:bg-orange-100"
                            }`}
                        >
                            <p className="flex items-start justify-between gap-2">
                                <span>{n.message}</span>
                                {!n.read && (
                                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-orange-600" />
                                )}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-600">{n.date}</p>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}