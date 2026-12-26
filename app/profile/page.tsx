"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp, type Account } from "@/components/Providers";
import { useAuth } from "@/components/AuthProvider";

const input =
    "w-full rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

function ProfileForms({ account }: { account: Account }) {
    const { updateProfile, changePassword } = useApp();
    const [name, setName] = useState(account.name);
    const [phone, setPhone] = useState(account.phone ?? "");
    const [address, setAddress] = useState(account.address ?? "");
    const [profileError, setProfileError] = useState("");
    const [profileSaved, setProfileSaved] = useState(false);

    const [currentPwd, setCurrentPwd] = useState("");
    const [newPwd, setNewPwd] = useState("");
    const [confirmPwd, setConfirmPwd] = useState("");
    const [pwdError, setPwdError] = useState("");
    const [pwdSaved, setPwdSaved] = useState(false);

    const handleProfileSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setProfileSaved(false);
        const err = await updateProfile({ name, phone, address });
        if (err) {
            setProfileError(err);
            return;
        }
        setProfileError("");
        setProfileSaved(true);
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPwdSaved(false);
        if (newPwd !== confirmPwd) {
            setPwdError("New passwords don't match.");
            return;
        }
        const err = await changePassword(currentPwd, newPwd);
        if (err) {
            setPwdError(err);
            return;
        }
        setPwdError("");
        setPwdSaved(true);
        setCurrentPwd("");
        setNewPwd("");
        setConfirmPwd("");
    };

    return (
        <div className="mt-6 space-y-6">
            <form
                onSubmit={handleProfileSubmit}
                className="rounded-xl border bg-white p-6 shadow-sm"
            >
                <h2 className="text-lg font-semibold">Account & Default Delivery</h2>
                <p className="mt-1 text-sm text-gray-600">
                    Saved phone and address auto-fill when you place an order.
                </p>

                <div className="mt-4 grid gap-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Email</label>
                        <input
                            value={account.email}
                            disabled
                            className={`${input} cursor-not-allowed opacity-70`}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Full name</label>
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className={input}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Default phone</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. +234 800 000 0000"
                            className={input}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Default delivery address
                        </label>
                        <textarea
                            rows={2}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Street, area, city"
                            className={input}
                        />
                    </div>
                </div>

                {profileError && (
                    <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-600">
                        {profileError}
                    </p>
                )}
                {profileSaved && (
                    <p className="mt-3 rounded-md bg-green-50 p-2 text-sm text-green-700">
                        ✅ Profile details updated.
                    </p>
                )}

                <button className="mt-4 rounded-md bg-orange-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-orange-500">
                    Save profile
                </button>
            </form>

            <form
                onSubmit={handlePasswordSubmit}
                className="rounded-xl border bg-white p-6 shadow-sm"
            >
                <h2 className="text-lg font-semibold">Change Password</h2>
                <div className="mt-4 grid gap-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Current password
                        </label>
                        <input
                            type="password"
                            value={currentPwd}
                            onChange={(e) => setCurrentPwd(e.target.value)}
                            className={input}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            New password
                        </label>
                        <input
                            type="password"
                            value={newPwd}
                            onChange={(e) => setNewPwd(e.target.value)}
                            placeholder="At least 6 characters"
                            className={input}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Confirm new password
                        </label>
                        <input
                            type="password"
                            value={confirmPwd}
                            onChange={(e) => setConfirmPwd(e.target.value)}
                            className={input}
                        />
                    </div>
                </div>

                {pwdError && (
                    <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-600">
                        {pwdError}
                    </p>
                )}
                {pwdSaved && (
                    <p className="mt-3 rounded-md bg-green-50 p-2 text-sm text-green-700">
                        ✅ Password changed successfully.
                    </p>
                )}

                <button className="mt-4 rounded-md border border-orange-600 px-5 py-2.5 text-sm font-medium text-orange-600 hover:bg-orange-50">
                    Update password
                </button>
            </form>
        </div>
    );
}

export default function ProfilePage() {
    const { user, currentAccount } = useApp();
    const { profile, loading } = useAuth();

    if (loading) {
        return <p className="p-8 text-gray-900">Loading...</p>;
    }

    const account: Account | null =
        currentAccount ??
        (profile
            ? { name: profile.name, email: profile.email, password: "" }
            : null);

    if (!user || !account) {
        return (
            <main className="mx-auto max-w-md px-6 py-20 text-center text-gray-900">
                <div className="text-5xl">🔒</div>
                <h1 className="mt-3 text-2xl font-bold">Log in to view profile</h1>
                <p className="mt-1 text-gray-700">
                    Manage your saved delivery address and account settings.
                </p>
                <Link
                    href="/login"
                    className="mt-6 inline-block rounded-md bg-orange-600 px-6 py-2.5 font-medium text-white hover:bg-orange-500"
                >
                    Log in
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-2xl px-6 py-10 text-gray-900">
            <h1 className="text-3xl font-bold">Your Profile</h1>
            <ProfileForms key={account.email} account={account} />
        </main>
    );
}
