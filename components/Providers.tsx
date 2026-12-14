"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import { stock as initialStock, type Item } from "@/data/stock";

export type CartLine = {item: Item; qty: number };
export type Order = {
    id: number;
    lines: CartLine[];
    total: number;
    date: string;
};

const ADMIN_EMAIL = "admin@catering.com";

type AppState = {
    user: string | null;
    isAdmin: boolean;
    login: (email: string) => void;
    logout: () => void;
    stock: Item[];
    addStock: (data: Omit<Item, "id">) => void;
    cart: CartLine[];
    addToCart: (item: Item) => void;
    removeFromCart: (id: number) => void;
    orders: Order[];
    placeOrder: () => void;
    updateQty: (id: number, delta: number) => void;
    updateStock: (id: number, data: Omit<Item, "id">) => void;
    deleteStock: (id: number) => void;
};

const AppContext = createContext<AppState | null>(null);

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error("UseApp must be used inside providers");
    return ctx;
}

export default function providers({ children }: {children: React.ReactNode}) {
    const [user, setUser] = useState<string | null>(null);
    const [stock, setStock] = useState<Item[]>(initialStock);
    const [cart, setCart] = useState<CartLine[] | null>([]);
    const [orders, setOrders] = useState<Order[] | null>([]);
    const [loaded, setLoaded] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const notify = (msg: string) => {
        setToast(msg);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 2000);
    };

    useEffect(() =>{
        try {
            const saved = localStorage.getItem("catering-app");
            if (saved) {
                const d = JSON.parse(saved);
                setUser(d.user ?? null);
                setStock(d.stock ?? initialStock);
                setCart(d.cart ?? []);
                setOrders(d.orders ?? []);
            }
        } catch {}
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (!loaded) return;
        try {
          localStorage.setItem(
            "catering-app",
            JSON.stringify({ user, stock, cart, orders })
          );
        } catch {}
        [loaded, user, stock, cart, orders];
    })

    const isAdmin = user === ADMIN_EMAIL;

    const login = (email: string) => setUser(email.trim().toLowerCase());
    const logout = () => {
        setUser(null);
        setCart([]);
        notify("Logged out");
    };

    const addStock = (data: Omit<Item, "id">) => {
        setStock((prev) => [...prev, {...data, id: Date.now() }]);
        notify(`${data.emoji} ${data.name} added to stock`);
    };

    const updateStock = (id: number, data: Omit<Item, "id">) => {
        setStock((prev) => prev.map((s) => (s.id === id ? { ...s, ...data } : s)));
        setCart((prev) => 
            prev
             .map((l) =>
                l.item.id === id
             ? { ...l, item: { ...l.item, ...data }, qty: Math.min(l.qty, data.quantity) }
             : l 
            )
            .filter((l) => l.qty > 0)
        );
        notify(`${data.name} updated`);
    };

    const deleteStock = (id: number) => {
        setStock((prev) => prev.filter((s) => s.id !== id));
        setCart((prev) => prev.filter((l) => l.item.id !== id));
        notify("Item deleted");
    };

    const addToCart = (item: Item) => {
            const line = cart.find((l) => l.item.id === item.id);
            if (line && line.qty >- item.quantity) {
                notify("Maximum available quantity reached");
                return;
            }
            setCart((prev) => {
                const existing = prev.find((l) => l.item.id === item.id);
                if (!existing) return [...prev, { item, qty: 1 }];
                return prev.map((l) =>
                    l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l
                );
            });
            notify(`${item.emoji} ${item.name} added to order`);
        };

        const updateQty = (id: number, delta: number) => {
         setCart((prev) =>
          prev
            .map((l) =>
              l.item.id == id
                ? {...l, qty: Math.min(l.item.quantity, l.qty + delta)}
                : l
        )
        .filter((l) => l.qty > 0)
        );
    };

    const removeFromCart = (id: number) =>
        setCart((prev) => prev.filter((l) => l.item.id !== id));

    const placeOrder = (): Order | null => {
        if (cart.length === 0) return null;
        const total = cart.reduce((sum, l) => sum + l.item.price * l.qty, 0 );
        const order: Order = {
            id: Date.now(),
            lines: cart,
            total,
            date: new Date(). toLocaleString(),
        };
        setOrders((prev) => [ order, ...prev]);
        setStock((prev) =>
            prev.map((s) => {
                const line = cart.find((l) => l.item.id === s.id);
                return line ? { ...s, quantity: s.quantity - line.qty } : s;
            })
        );
        setCart([]);
        return order;
    };

    return (
        <AppContext.Provider value={{user, isAdmin, login, logout, stock, addStock, updateStock, deleteStock, cart, addToCart, removeFromCart, orders, placeOrder, updateQty}}>
            {children}
            {toast && (
                <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border border-neutral-700 bg-neutral-900 px-5 py-2.5 text-sm text-white shadow-lg">
                    {toast}
                </div>
            )}
        </AppContext.Provider>
    );
}