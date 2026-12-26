"use client";

import ThemeToogle from "./ThemeToogle";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "./Providers";
import NotificationBell from "./NotificationBell";
import CartDrawer from "./CartDrawer";
import { useAuth } from "./AuthProvider";
import Logo from "./Logo";

export default function Navbar() {
    const { user, cart, orders } = useApp();
    const { isAdmin, logout } = useAuth();
    const newOrders = orders.filter((o) => !o.seen).length;
    const [open, setOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const count = cart.reduce((sum, l) => sum + l.qty, 0);
    const close = () => setOpen(false);
    const link = "block py-2 hover:text-orange-400 md:py-0";

    return (
        <>
            <nav className="sticky top-0 z-10 bg-[#000000] px-6 py-4 text-white shadow">
                <div className="relative mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
                    <Link href="/" onClick={close} aria-label="Isha's Delights home">
                      <Logo className="h-10 w-auto rounded-md" />
                    </Link>

                    <button onClick={() => setOpen(!open)} className="text-2xl md:hidden" aria-label="Menu">
                        {open ? "Χ" : "≡"}
                    </button>

                    <div className={`${open ? "flex" : "hidden"} absolute left-0 right-0 top-full flex-col bg-[#000000]  px-6 pb-4 text-sm md:static md:flex md:flex-row md:items-center md:gap-5 md:p-0`}>
                        <Link href="/stock" onClick={close} className={link}>Stock</Link>
                        <Link href="/packages" onClick={close} className={link}>Packages</Link>
                        <Link href="/orders" onClick={close} className={link}>
                            Orders
                            {count > 0 && (
                                <span className="ml-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs">
                                    {count}
                                </span>
                            )}
                        </Link>
                        {isAdmin && (
                            <Link href="/admin" onClick={close} className={link}>
                                Admin
                                {newOrders > 0 && (
                                    <span className="ml-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs">
                                        {newOrders}
                                    </span>
                                )}
                            </Link>
                        )}
                        {user && !isAdmin && (
                            <Link href="/history" onClick={close} className={link}>
                                History
                            </Link>
                        )}
                        {user && (
                            <Link href="/profile" onClick={close} className={link}>
                                Profile
                            </Link>
                        )}
                        {user && (
                            <button
                                onClick={() => {
                                    close();
                                    setCartOpen(true);
                                }}
                                aria-label="Open cart drawer"
                                className="py-2 text-left hover:text-orange-400 md:py-0"
                            >
                                🛒
                                {count > 0 && (
                                    <span className="ml-1 rounded-full bg-orange-600 px-2 py-0.5 text-xs">
                                        {count}
                                    </span>
                                )}
                            </button>
                        )}
                        {user && <NotificationBell />}

                        <ThemeToogle />

                        {!user && (
                            <Link href="/signup" onClick={close} className={link}>
                                Sign up
                            </Link>
                        )}

                        {user ? (
                            <button
                                onClick={() => {
                                    logout();
                                    close();
                                }}
                                className={`${link} text-left`}
                            >
                                Logout
                            </button>
                        ) : (
                            <Link href="/login" onClick={close} className="mt-2 rounded-md bg-orange-600 px-3 py-1.5 text-center hover:bg-orange-500 md:mt-0">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
    );
}
