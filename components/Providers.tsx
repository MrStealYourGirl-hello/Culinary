"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
} from "react";
import { stock as initialStock, type Item } from "@/data/stock";
import { createClient } from "@/lib/client";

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
    Pending: "bg-yellow-100 text-yellow-800",
    Confirmed: "bg-blue-100 text-blue-700",
    Preparing: "bg-green-100 text-green-700",
    Delivered: "bg-purple-100 text-purple-700",
    Cancelled: "bg-red-100 text-red-700",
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

type PersistedState = {
    user: string | null;
    stock: Item[];
    cart: CartLine[];
    orders: Order[];
    accounts: Account[];
    notifications: AppNotification[];
};

const DEFAULT_STATE: PersistedState = {
    user: null,
    stock: initialStock,
    cart: [],
    orders: [],
    accounts: [],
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
                accounts: Array.isArray(d.accounts) ? d.accounts : [],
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

type DbStockRow = {
    id: number;
    name: string;
    emoji: string;
    category: string;
    quantity: number;
    price: number | string;
    image: string | null;
};

type DbOrderItemRow = {
    item_id: number | null;
    item_name: string;
    item_emoji: string | null;
    unit_price: number | string;
    qty: number;
};

type DbOrderRow = {
    id: number;
    customer_email: string;
    seen: boolean;
    status: OrderStatus;
    payment_status?: PaymentStatus;
    payment_ref?: string | null;
    event_date: string | null;
    address: string | null;
    phone: string | null;
    notes: string | null;
    total: number | string;
    created_at: string;
    order_items?: DbOrderItemRow[];
};

type DbNotificationRow = {
    id: number;
    recipient_email: string;
    message: string;
    read: boolean;
    created_at: string;
};

function mapStockRow(row: DbStockRow): Item {
    return {
        id: Number(row.id),
        name: row.name,
        emoji: row.emoji || "📦",
        category: row.category,
        quantity: Number(row.quantity),
        price: Number(row.price),
        image: row.image || undefined,
    };
}

function mapOrderRow(row: DbOrderRow, stockList: Item[]): Order {
    return {
        id: Number(row.id),
        customer: row.customer_email,
        seen: Boolean(row.seen),
        status: row.status,
        paymentStatus: row.payment_status ?? "Unpaid",
        paymentRef: row.payment_ref ?? undefined,
        delivery: {
            eventDate: row.event_date ?? "",
            address: row.address ?? "",
            phone: row.phone ?? "",
            notes: row.notes ?? "",
        },
        lines: (row.order_items ?? []).map((oi) => {
            const matched = oi.item_id
                ? stockList.find((s) => s.id === Number(oi.item_id))
                : undefined;
            return {
                item: matched ?? {
                    id: Number(oi.item_id ?? 0),
                    name: oi.item_name,
                    emoji: oi.item_emoji ?? "📦",
                    category: "",
                    quantity: 0,
                    price: Number(oi.unit_price),
                },
                qty: Number(oi.qty),
            };
        }),
        total: Number(row.total),
        date: new Date(row.created_at).toLocaleString(),
    };
}

type AppState = {
    user: string | null;
    currentAccount: Account | null;
    isAdmin: boolean;
    login: (email: string, password: string) => string | null;
    register: (name: string, email: string, password: string) => string | null;
    updateProfile: (data: { name: string; phone: string; address: string }) => Promise<string | null>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<string | null>;
    logout: () => void;
    markOrdersSeen: () => Promise<void>;
    stock: Item[];
    addStock: (data: Omit<Item, "id">) => Promise<string | null>;
    cart: CartLine[];
    addToCart: (item: Item) => void;
    addPackageToCart: (entries: { itemId: number; qty: number }[]) => void;
    reorder: (order: Order) => void;
    removeFromCart: (id: number) => void;
    orders: Order[];
    placeOrder: (delivery: Delivery, paymentStatus?: PaymentStatus) => Promise<Order | null>;
    markOrderPaid: (id: number, reference: string) => Promise<void>;
    markOrderPaymentFailed: (id: number) => void;
    updateOrderStatus: (id: number, status: OrderStatus) => Promise<void>;
    updateQty: (id: number, delta: number) => void;
    updateStock: (id: number, data: Omit<Item, "id">) => Promise<string | null>;
    deleteStock: (id: number) => Promise<string | null>;
    notifications: AppNotification[];
    markNotificationsRead: () => Promise<void>;
    markNotificationRead: (id: number) => Promise<void>;
    clearReadNotifications: () => Promise<void>;
    cancelOrder: (id: number) => Promise<void>;
    setSessionUser: (email: string | null) => void;
    refreshData: () => Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("useApp must be used inside Providers");
    return ctx;
}

export default function Providers({ children }: { children: React.ReactNode }) {
    const supabase = useMemo(() => createClient(), []);
    const { user, stock, cart, orders, accounts, notifications } = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const notify = useCallback((msg: string) => {
        setToast(msg);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 2500);
    }, []);

    const isAdmin = user === ADMIN_EMAIL;
    const currentAccount = user
        ? accounts.find((a) => a.email === user) ?? null
        : null;

    const refreshData = useCallback(async () => {
        const { data: stockData, error: stockErr } = await supabase
            .from("stock_items")
            .select("id, name, emoji, category, quantity, price, image")
            .order("id", { ascending: true });

        let nextStock = getSnapshot().stock;
        if (!stockErr && stockData) {
            nextStock = (stockData as DbStockRow[]).map(mapStockRow);
            updateStore((prev) => ({
                ...prev,
                stock: nextStock,
                cart: prev.cart
                    .map((line) => {
                        const fresh = nextStock.find((s) => s.id === line.item.id);
                        return fresh
                            ? { item: fresh, qty: Math.min(line.qty, fresh.quantity) }
                            : line;
                    })
                    .filter((l) => l.qty > 0),
            }));
        }

        const { data: authData } = await supabase.auth.getUser();
        const authUser = authData.user;
        if (!authUser) {
            updateStore((prev) => ({ ...prev, orders: [], notifications: [] }));
            return;
        }

        const [{ data: profileData }, { data: ordersData }, { data: notesData }] =
            await Promise.all([
                supabase
                    .from("profile")
                    .select("name, email, phone, address")
                    .eq("id", authUser.id)
                    .maybeSingle(),
                supabase
                    .from("orders")
                    .select("*, order_items(*)")
                    .order("created_at", { ascending: false }),
                supabase
                    .from("notifications")
                    .select("id, recipient_email, message, read, created_at")
                    .order("created_at", { ascending: false }),
            ]);

        updateStore((prev) => {
            const nextAccounts = profileData
                ? [
                      ...prev.accounts.filter((a) => a.email !== profileData.email),
                      {
                          name: profileData.name,
                          email: profileData.email,
                          password: "",
                          phone: profileData.phone ?? "",
                          address: profileData.address ?? "",
                      },
                  ]
                : prev.accounts;

            const nextOrders = ordersData
                ? (ordersData as DbOrderRow[]).map((r) => mapOrderRow(r, nextStock))
                : prev.orders;

            const nextNotes = notesData
                ? (notesData as DbNotificationRow[]).map((n) => ({
                      id: Number(n.id),
                      to: n.recipient_email,
                      message: n.message,
                      date: new Date(n.created_at).toLocaleString(),
                      read: Boolean(n.read),
                  }))
                : prev.notifications;

            return {
                ...prev,
                accounts: nextAccounts,
                orders: nextOrders,
                notifications: nextNotes,
            };
        });
    }, [supabase]);

    useEffect(() => {
        refreshData();
    }, [refreshData, user]);

    const login = () => "Use Supabase login.";
    const register = () => "Use Supabase signup.";

    const updateProfile = async (data: {
        name: string;
        phone: string;
        address: string;
    }): Promise<string | null> => {
        if (!user) return "You must be logged in.";
        if (data.name.trim().length < 2) return "Enter your name.";

        const { data: authData } = await supabase.auth.getUser();
        if (authData.user) {
            const { error } = await supabase
                .from("profile")
                .update({
                    name: data.name.trim(),
                    phone: data.phone.trim(),
                    address: data.address.trim(),
                })
                .eq("id", authData.user.id);
            if (error) return error.message;
        }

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

    const changePassword = async (
        currentPassword: string,
        newPassword: string
    ): Promise<string | null> => {
        if (!user) return "You must be logged in.";
        if (!currentPassword) return "Enter your current password.";
        if (newPassword.length < 6)
            return "New password must be at least 6 characters.";

        const { error: checkErr } = await supabase.auth.signInWithPassword({
            email: user,
            password: currentPassword,
        });
        if (checkErr) return "Current password is incorrect.";

        const { error } = await supabase.auth.updateUser({
            password: newPassword,
        });
        if (error) return error.message;

        notify("Password updated");
        return null;
    };

    const logout = () => {
        updateStore((prev) => ({
            ...prev,
            user: null,
            cart: [],
            orders: [],
            notifications: [],
        }));
        notify("Thanks for Visiting Catering Service. See you soon!");
    };

    const addStock = async (data: Omit<Item, "id">): Promise<string | null> => {
        const { data: inserted, error } = await supabase
            .from("stock_items")
            .insert({
                name: data.name,
                emoji: data.emoji,
                category: data.category,
                quantity: data.quantity,
                price: data.price,
                image: data.image || null,
            })
            .select("id, name, emoji, category, quantity, price, image")
            .single();

        if (error || !inserted) {
            const msg = error?.message || "Failed to add stock item.";
            notify(msg);
            return msg;
        }

        const item = mapStockRow(inserted as DbStockRow);
        updateStore((prev) => ({
            ...prev,
            stock: [...prev.stock, item],
        }));
        notify(`${item.emoji} ${item.name} added to stock`);
        return null;
    };

    const updateStock = async (
        id: number,
        data: Omit<Item, "id">
    ): Promise<string | null> => {
        const { data: updated, error } = await supabase
            .from("stock_items")
            .update({
                name: data.name,
                emoji: data.emoji,
                category: data.category,
                quantity: data.quantity,
                price: data.price,
                image: data.image || null,
            })
            .eq("id", id)
            .select("id, name, emoji, category, quantity, price, image")
            .single();

        if (error || !updated) {
            const msg = error?.message || "Failed to update stock item.";
            notify(msg);
            return msg;
        }

        const item = mapStockRow(updated as DbStockRow);
        updateStore((prev) => ({
            ...prev,
            stock: prev.stock.map((s) => (s.id === id ? item : s)),
            cart: prev.cart
                .map((l) =>
                    l.item.id === id
                        ? { item, qty: Math.min(l.qty, item.quantity) }
                        : l
                )
                .filter((l) => l.qty > 0),
        }));
        notify(`${item.name} updated`);
        return null;
    };

    const deleteStock = async (id: number): Promise<string | null> => {
        const { error } = await supabase.from("stock_items").delete().eq("id", id);
        if (error) {
            notify(error.message);
            return error.message;
        }

        updateStore((prev) => ({
            ...prev,
            stock: prev.stock.filter((s) => s.id !== id),
            cart: prev.cart.filter((l) => l.item.id !== id),
        }));
        notify("Item deleted");
        return null;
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

    const placeOrder = async (
        delivery: Delivery,
        paymentStatus: PaymentStatus = "Unpaid"
    ): Promise<Order | null> => {
        const current = getSnapshot();
        if (current.cart.length === 0) return null;

        const { data: orderId, error } = await supabase.rpc("place_order", {
            p_event_date: delivery.eventDate,
            p_address: delivery.address,
            p_phone: delivery.phone,
            p_notes: delivery.notes,
            p_items: current.cart.map((l) => ({
                item_id: l.item.id,
                qty: l.qty,
            })),
        });

        if (error || !orderId) {
            notify(error?.message || "Failed to place order.");
            return null;
        }

        const createdId = Number(orderId);
        const total = current.cart.reduce((sum, l) => sum + l.item.price * l.qty, 0);
        const order: Order = {
            id: createdId,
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
            cart: [],
            orders: [order, ...prev.orders],
        }));

        await refreshData();
        return order;
    };

    const markOrderPaid = async (id: number, reference: string) => {
        const { error } = await supabase.rpc("mark_order_paid", {
            p_order_id: id,
            p_reference: reference,
        });
        if (error) {
            console.warn("mark_order_paid RPC unavailable or failed:", error.message);
        }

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

    const markOrdersSeen = async () => {
        const { error } = await supabase
            .from("orders")
            .update({ seen: true })
            .eq("seen", false);
        if (error) {
            notify(error.message);
            return;
        }
        updateStore((prev) => ({
            ...prev,
            orders: prev.orders.map((o) => ({ ...o, seen: true })),
        }));
    };

    const setSessionUser = (email: string | null) => {
        updateStore((prev) => (prev.user === email ? prev : { ...prev, user: email }));
    };

    const updateOrderStatus = async (id: number, status: OrderStatus) => {
        const { error } = await supabase.rpc("update_order_status", {
            p_order_id: id,
            p_status: status,
        });
        if (error) {
            notify(error.message);
            return;
        }
        notify(`Order ${orderRef(id)} updated to ${status}`);
        await refreshData();
    };

    const cancelOrder = async (id: number) => {
        const { error } = await supabase.rpc("cancel_order", {
            p_order_id: id,
        });
        if (error) {
            notify(error.message);
            return;
        }
        notify(`Order ${orderRef(id)} cancelled`);
        await refreshData();
    };

    const markNotificationsRead = async () => {
        const ids = getSnapshot().notifications.filter((n) => !n.read).map((n) => n.id);
        if (ids.length > 0) {
            await supabase.from("notifications").update({ read: true }).in("id", ids);
        }
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
        }));
    };

    const markNotificationRead = async (id: number) => {
        await supabase.from("notifications").update({ read: true }).eq("id", id);
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) =>
                n.id === id ? { ...n, read: true } : n
            ),
        }));
    };

    const clearReadNotifications = async () => {
        const ids = getSnapshot().notifications.filter((n) => n.read).map((n) => n.id);
        if (ids.length > 0) {
            await supabase.from("notifications").delete().in("id", ids);
        }
        updateStore((prev) => ({
            ...prev,
            notifications: prev.notifications.filter((n) => !n.read),
        }));
    };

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
                refreshData,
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
