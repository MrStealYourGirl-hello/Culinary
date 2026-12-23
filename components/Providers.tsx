"use client";

import { createContext, useContext, useRef, useState, useSyncExternalStore } from "react";
import { stock as initialStock, type Item } from "@/data/stock";

export type CartLine = { item: Item; qty: number };
export type OrderStatus = "Pending" | "Confirmed" | "Preparing" | "Delivered" | "Cancelled";
export type PaymentStatus = "Unpaid" | "Paid" | "Failed";

export const PAYMENT_STYLES: Record<PaymentStatus, string> = {
    Unpaid: "bg-yellow-100 text-yellow-800",
    Paid: "bg-green-100 text-green-700",
    Failed: "bg-red-100 text-red-700",
};

export const ORDER_STATUSES: OrderStatus[] = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Delivered",
    "Cancelled",    
];

export const STATUS_STYLES: Record<OrderStatus, string> = {
    "Pending": "bg-yellow-100 text-yellow-800",
    "Confirmed": "bg-blue-100 text-blue-700",
    "Preparing": "bg-green-100 text-green-700",
    "Delivered": "bg-purple-100 text-purple-700",
    "Cancelled": "bg-red-100 text-red-700",
};

export type Delivery = {
    eventDate: string;
    address: string;
    phone: string;
    notes: string;
};

export type Order = {
    id: number;
    customer: string;
    seen: boolean;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    paymentRef?: string;
    delivery: Delivery;
    lines: CartLine[];
    total: number;
    date: string;
};

export type AppNotification = {
    id: number;
    to: string;
    message: string;
    date: string;
    read: boolean;
};

export const orderRef = (id: number) => `ORD-${String(id).slice(-6)}`;

const ADMIN_EMAIL = "admin@catering.com";

export type Account = {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
};

const ADMIN_ACCOUNT: Account = {
    name: "Admin",
    email: ADMIN_EMAIL,
    password: "admin123",
}

const STATUS_MESSAGES: Record<OrderStatus, string> = {
    Pending: "is now pending",
    Confirmed: "has been confirmed ✅",
    Preparing: "is being prepared 👩‍🍳",
    Delivered: "has been delivered 🎉",
    Cancelled: "was cancelled",
};

type PersistedState = {
    user: string | null;
    stock: Item[];
    cart: CartLine[];
    orders: Order[];
    accounts: Account[];
    notifications: AppNotification[];
};

function restoreStock(stock: Item[], order: Order): Item[] {
    return stock.map((s) => {
        const line = order.lines.find((l) => l.item.id === s.id);
        return line ? { ...s, quantity: s.quantity + line.qty} : s;
    });
}

function PushNote(
    list: AppNotification[],
    to: string,
    message: string
) : AppNotification[] {
    return [
        {
            id: Date.now() + Math.random(),
            to,
            message,
            date: new Date().toLocaleString(),
            read: false,
        },
        ...list,
    ];
}



const DEFAULT_STATE: PersistedState = {
    user: null,
    stock: initialStock,
    cart: [],
    orders: [],
    accounts: [ADMIN_ACCOUNT],
    notifications: [],
};

let stateCache: PersistedState | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): PersistedState {
    if (stateCache) return stateCache;
    try {
        const saved = localStorage.getItem("catering-app");
        if (saved) {
            const d = JSON.parse(saved);
            stateCache = {
                user: d.user ?? null,
                stock: d.stock ?? initialStock,
                cart: d.cart ?? [],
                accounts:
                    Array.isArray(d.accounts) && d.accounts.length > 0
                        ? d.accounts
                        : [ADMIN_ACCOUNT],
                notifications: d.notifications ?? [],
                orders: (d.orders ?? []).map((o: Order) => ({
                    ...o,
                    customer: o.customer ?? "unknown",
                    seen: o.seen ?? true,
                    status: o.status ?? "Pending",
                    paymentStatus: o.paymentStatus ?? "Paid",
                    paymentRef: o.paymentRef,
                    delivery: o.delivery ?? { 
                        eventDate: "",
                        address: "",
                        phone: "",
                        notes: "",
                    },
                })),
            };
            return stateCache;
        }
    } catch {}
    stateCache = DEFAULT_STATE;
    return stateCache;
}

function getServerSnapshot(): PersistedState {
    return DEFAULT_STATE;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
        if (e.key === "catering-app") {
            stateCache = null;
            listener();
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

function updateStore(updater: (prev: PersistedState) => PersistedState) {
    const next = updater(getSnapshot());
    stateCache = next;
    try {
        localStorage.setItem("catering-app", JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
}

type AppState = {
    user: string | null;
    currentAccount: Account | null;
    isAdmin: boolean;
    login: (email: string, password: string) => string | null;
    register: (name: string, email: string, password: string) => string | null;
    updateProfile: (data: { name: string; phone: string; address: string }) => string | null;
    changePassword: (currentPassword: string, newPassword: string) => string | null;
    logout: () => void;
    markOrdersSeen: () => void;
    stock: Item[];
    addStock: (data: Omit<Item, "id">) => void;
    cart: CartLine[];
    addToCart: (item: Item) => void;
    addPackageToCart: (entries: { itemId: number; qty: number }[]) => void;
    reorder: (order: Order) => void;
    removeFromCart: (id: number) => void;
    orders: Order[];
    placeOrder: (delivery: Delivery, paymentStatus?: PaymentStatus) => Order | null;
    markOrderPaid: (id: number, reference: string) => void;
    markOrderPaymentFailed: (id: number) => void;
    updateOrderStatus: (id: number, status: OrderStatus) => void;
    updateQty: (id: number, delta: number) => void;
    updateStock: (id: number, data: Omit<Item, "id">) => void;
    deleteStock: (id: number) => void;
    notifications: AppNotification[];
    markNotificationsRead: () => void;
    markNotificationRead: (id: number) => void;
    clearReadNotifications: () => void;
    cancelOrder: (id: number) => void;
    setSessionUser: (email: string | null) => void;
};

const AppContext = createContext<AppState | null>(null);

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used inside Providers");
    return ctx;
}

export default function Providers({ children }: { children: React.ReactNode }) {
    const { user, stock, cart, orders, accounts, notifications } = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const notify = (msg: string) => {
        setToast(msg);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 2000);
    };

    const isAdmin = user === ADMIN_EMAIL;
    const currentAccount = user
        ? accounts.find((a) => a.email === user) ?? null
        : null;

    const login = (email: string, password: string): string | null => {
        const e = email.trim().toLowerCase();
        const account = getSnapshot().accounts.find((a) => a.email === e);
        if (!account || account.password !== password)
            return "Incorrect email or password."
        updateStore((prev) => ({ ...prev, user: e }));
        return null;
    };

    const register = (
        name: string,
        email: string,
        password: string
     ): string | null => {
        const e = email.trim().toLowerCase();
        if (getSnapshot().accounts.some((a) => a.email === e))
            return "An account with this email already exists.";
        updateStore((prev) => ({
            ...prev,
            user: e,
            accounts: [...prev.accounts, { name: name.trim(), email: e, password }],
        }));
        return null;
    };

    const updateProfile = (data: {
        name: string;
        phone: string;
        address: string;
    }): string | null => {
        if (!user) return "You must be logged in.";
        if (data.name.trim().length < 2) return "Enter your name.";
        updateStore((prev) => {
            const exists = prev.accounts.some((a) => a.email === prev.user);
            const nextAccounts = exists
                ? prev.accounts.map((a) =>
                      a.email === prev.user
                          ? {
                                ...a,
                                name: data.name.trim(),
                                phone: data.phone.trim(),
                                address: data.address.trim(),
                            }
                          : a
                  )
                : [
                      ...prev.accounts,
                      {
                          name: data.name.trim(),
                          email: prev.user!,
                          password: "",
                          phone: data.phone.trim(),
                          address: data.address.trim(),
                      },
                  ];
            return { ...prev, accounts: nextAccounts };
        });
        notify("Profile saved");
        return null;
    };

    const changePassword = (
        currentPassword: string,
        newPassword: string
    ): string | null => {
        if (!user) return "You must be logged in.";
        const account = getSnapshot().accounts.find((a) => a.email === user);
        if (!account || account.password !== currentPassword)
            return "Current password is incorrect.";
        if (newPassword.length < 6)
            return "New password must be at least 6 characters.";
        updateStore((prev) => ({
            ...prev,
            accounts: prev.accounts.map((a) =>
                a.email === prev.user ? { ...a, password: newPassword } : a
            ),
        }));
        notify("Password updated");
        return null;
    };
    
     

    const logout = () => {
        updateStore((prev) => ({ ...prev, user: null, cart: [] }));
        notify("Thanks for Visiting Catering Service. See you soon!");
    };

    const addStock = (data: Omit<Item, "id">) => {
        updateStore((prev) => ({
            ...prev,
            stock: [...prev.stock, { ...data, id: Date.now() }],
        }));
        notify(`${data.emoji} ${data.name} added to stock`);
    };

    const updateStock = (id: number, data: Omit<Item, "id">) => {
        updateStore((prev) => ({
            ...prev,
            stock: prev.stock.map((s) => (s.id === id ? { ...s, ...data } : s)),
            cart: prev.cart
                .map((l) =>
                    l.item.id === id
                        ? { ...l, item: { ...l.item, ...data }, qty: Math.min(l.qty, data.quantity) }
                        : l
                )
                .filter((l) => l.qty > 0),
        }));
        notify(`${data.name} updated`);
    };

    const deleteStock = (id: number) => {
        updateStore((prev) => ({
            ...prev,
            stock: prev.stock.filter((s) => s.id !== id),
            cart: prev.cart.filter((l) => l.item.id !== id),
        }));
        notify("Item deleted");
    };

    const addToCart = (item: Item) => {
        const line = cart.find((l) => l.item.id === item.id);
        if (line && line.qty >= item.quantity) {
            notify("Maximum available quantity reached");
            return;
        }
        updateStore((prev) => {
            const existing = prev.cart.find((l) => l.item.id === item.id);
            const nextCart = !existing
                ? [...prev.cart, { item, qty: 1 }]
                : prev.cart.map((l) =>
                      l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l
                  );
            return { ...prev, cart: nextCart };
        });
        notify(`${item.emoji} ${item.name} added to order`);
    };

    const mergeEntriesIntoCart = (
        entries: { itemId: number; qty: number }[],
        messages: { empty: string; partial: string; full: string }
    ) => {
        const snapshot = getSnapshot();
        let addedAny = false;
        let partial = false;
        const nextCart = [...snapshot.cart];

        for (const entry of entries) {
            const stockItem = snapshot.stock.find((s) => s.id === entry.itemId);
            if (!stockItem || stockItem.quantity <= 0 || entry.qty <= 0) {
                partial = true;
                continue;
            }
            const idx = nextCart.findIndex((l) => l.item.id === stockItem.id);
            const currentQty = idx >= 0 ? nextCart[idx].qty : 0;
            const targetQty = Math.min(stockItem.quantity, currentQty + entry.qty);
            if (targetQty < currentQty + entry.qty) partial = true;
            if (targetQty > currentQty) {
                addedAny = true;
                if (idx >= 0) {
                    nextCart[idx] = { item: stockItem, qty: targetQty };
                } else {
                    nextCart.push({ item: stockItem, qty: targetQty });
                }
            }
        }

        if (!addedAny) {
            notify(messages.empty);
            return;
        }
        updateStore((prev) => ({ ...prev, cart: nextCart }));
        notify(partial ? messages.partial : messages.full);
    };

    const addPackageToCart = (entries: { itemId: number; qty: number }[]) =>
        mergeEntriesIntoCart(entries, {
            empty: "Items are out of stock or already maxed in order",
            partial: "Added available package items (some capped by stock)",
            full: "Package added to order",
        });

    const reorder = (order: Order) =>
        mergeEntriesIntoCart(
            order.lines.map((l) => ({ itemId: l.item.id, qty: l.qty })),
            {
                empty: "Items from this order are currently out of stock",
                partial: `Added available items from ${orderRef(order.id)} (some capped/out of stock)`,
                full: `Reordered ${orderRef(order.id)}`,
            }
        );

    const updateQty = (id: number, delta: number) => {
        updateStore((prev) => ({
            ...prev,
            cart: prev.cart
                .map((l) =>
                    l.item.id === id
                        ? { ...l, qty: Math.min(l.item.quantity, l.qty + delta) }
                        : l
                )
                .filter((l) => l.qty > 0),
        }));
    };

    const removeFromCart = (id: number) => {
        updateStore((prev) => ({
            ...prev,
            cart: prev.cart.filter((l) => l.item.id !== id),
        }));
    };

    const placeOrder = (
        delivery: Delivery,
        paymentStatus: PaymentStatus = "Unpaid"
    ): Order | null => {
        const current = getSnapshot();
        if (current.cart.length === 0) return null;
        const total = current.cart.reduce((sum, l) => sum + l.item.price * l.qty, 0);
        const order: Order = {
            id: Date.now(),
            customer: current.user ?? "unknown",
            seen: false,
            status: "Pending",
            paymentStatus,
            delivery,
            lines: current.cart,
            total,
            date: new Date().toLocaleString(),
        };

        updateStore((prev) => ({
            ...prev,
            orders: [order, ...prev.orders],
            stock: prev.stock.map((s) => {
                const line = prev.cart.find((l) => l.item.id === s.id);
                return line ? { ...s, quantity: s.quantity - line.qty } : s;
            }),
            cart: [],
            notifications: PushNote(
                prev.notifications,
                ADMIN_EMAIL,
                `New order ${orderRef(order.id)} from ${order.customer} (₦${order.total})`
            ),
        }));
        return order;
    };

    const markOrderPaid = (id: number, reference: string) => {
        updateStore((prev) => ({
            ...prev,
            orders: prev.orders.map((o) =>
                o.id === id
                    ? { ...o, paymentStatus: "Paid", paymentRef: reference }
                    : o
            ),
        }));
    };

    const markOrderPaymentFailed = (id: number) => {
        updateStore((prev) => ({
            ...prev,
            orders: prev.orders.map((o) =>
                o.id === id && o.paymentStatus !== "Paid"
                    ? { ...o, paymentStatus: "Failed" }
                    : o
            ),
        }));
    };

    const markOrdersSeen = () => 
            updateStore((prev) => ({
                ...prev,
                orders: prev.orders.map((o) => ({ ...o, seen: true})),
            }));
    const setSessionUser = (email: string | null) => {
        updateStore((prev) => (prev.user === email ? prev : { ...prev, user: email }));
    };

    const updateOrderStatus = (id: number, status: OrderStatus) => {
        updateStore((prev) => {
            const target = prev.orders.find((o) => o.id === id);
            if (!target || target.status === status || target.status === "Cancelled")
                return prev;
            return {
                ...prev,
                orders: prev.orders.map((o) => (o.id === id ? { ...o, status } : o)),
                stock:
                    status === "Cancelled" ? restoreStock(prev.stock, target) : prev.stock,
                notifications: PushNote(
                    prev.notifications,
                    target.customer,
                    `Order ${orderRef(id)} ${STATUS_MESSAGES[status]}`
                ),
            };
        });
    };

    const cancelOrder = (id: number) =>
        updateStore((prev) => {
            const target = prev.orders.find((o) => o.id === id);
            if (
                !target ||
                target.status !== "Pending" ||
                target.customer !== prev.user
            )
                return prev;
            return {
                ...prev,
                orders: prev.orders.map((o) =>
                    o.id === id ? { ...o, status: "Cancelled" as OrderStatus, seen: false } : o
                ),
                stock: restoreStock(prev.stock, target),
                notifications: PushNote(
                    prev.notifications,
                    ADMIN_EMAIL,
                    `${target.customer} cancelled order ${orderRef(id)}`
                ),
            };
        });

    const markNotificationsRead = () =>
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) =>
                n.to === prev.user ? { ...n, read: true } : n
            ),
        }));

    const markNotificationRead = (id: number) =>
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) =>
                n.id === id && n.to === prev.user ? { ...n, read: true } : n
            ),
        }));

    const clearReadNotifications = () =>
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.filter(
                (n) => !(n.to === prev.user && n.read)
            ),
        }));

    return (
        <AppContext.Provider
            value={{
                user,
                currentAccount,
                isAdmin,
                login,
                register,
                updateProfile,
                changePassword,
                logout,
                markOrdersSeen,
                updateOrderStatus,
                stock,
                addStock,
                updateStock,
                deleteStock,
                cart,
                addToCart,
                addPackageToCart,
                reorder,
                removeFromCart,
                orders,
                placeOrder,
                markOrderPaid,
                markOrderPaymentFailed,
                updateQty,
                notifications,
                markNotificationsRead,
                markNotificationRead,
                clearReadNotifications,
                cancelOrder,
                setSessionUser,
            }}
        >
            {children}
            {toast && (
                <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border border-neutral-700 bg-neutral-900 px-5 py-2.5 text-sm text-white shadow-lg">
                    {toast}
                </div>
            )}
        </AppContext.Provider>
    );
}