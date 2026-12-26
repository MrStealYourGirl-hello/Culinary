"use client"

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Providers";
import AdminStockList from "@/components/AdminStockList";
import AdminOrders from "@/components/AdminOrders";
import AdminDashboard from "@/components/AdminDashboard";
import { useAuth } from "@/components/AuthProvider";
import ImageUpload from "@/components/ImageUpload";

export default function AdminPage() {
    const { stock, addStock } = useApp();
    const { isAdmin, loading } = useAuth();
    const [name, setName] = useState("");
    const [emoji, setEmoji] = useState("📦");
    const [category, setCategory] = useState("");
    const [quantity, setQuantity] = useState("");
    const [price, setPrice] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [image, setImage] = useState("");
    const [busy, setBusy] = useState(false);

    if (loading) {
        return <p className="p-8 text-gray-900">Loading...</p>
    }

    if (!isAdmin) {
        return (
            <main className="p-8 text-gray-900">
                <p>
                    Unauthorized access, admins only. Go back{" "}
                    <Link href="/" className="underline">home</Link>.
                </p>
            </main>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setMessage("");
      const qty = Number(quantity);
      const cost = Number(price);

      if (!name.trim() || !category.trim())
        return setError("Name and category are required.");
      if (!Number.isInteger(qty) || qty < 0)
        return setError("Quantity must be a whole number, 0 or more.");
      if (!(cost > 0)) return setError("Price must be greater than 0.");

      setBusy(true);
      const err = await addStock({
        name: name.trim(),
        emoji: emoji.trim() || "📦",
        category: category.trim(),
        quantity: qty,
        price: cost,
        image: image || undefined,
      });
      setBusy(false);
      if (err) return setError(err);

      setError("");
      setMessage(`✅ "${name.trim()}" added to stock.`);
      setName("");
      setEmoji("📦");
      setCategory("");
      setQuantity("");
      setPrice("");
      setImage("");
    };

    const input = "w-full rounded-md border border-gray-300 bg-white p-2.5 text-gray-900 placeholder-gray-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";
    const categories = Array.from(new Set(stock.map((i) => i.category)));

    return (
        <main className="mx-auto max-w-2xl px-6 py-10 text-gray-900">
            <h1 className="text-3xl font-bold">Admin: Add Stock</h1>
            <AdminDashboard />
            <AdminOrders />

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl border bg-white p-6 shadow-sm">
                <div>
                    <label className="mb-1 block text-sm font-medium">Item name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Pizza (whole)"
                      className={input}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium">Emoji</label>
                    <input
                      value={emoji}
                      onChange={(e) => setEmoji(e.target.value)}
                      className={input}
                    />
                  </div>

                  <div className="col-span-2">
                    <ImageUpload
                       value={image}
                       onChange={setImage}
                    />
                  </div>
                  
                  <div>
                    <label className="mb-1 block text-sm font-medium">Category</label>
                    <input
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      list="categories"
                      placeholder="e.g. snacks"
                      className={input}
                    />
                    <datalist id="categories">
                        {categories.map((c) => (
                            <option key={c} value={c} />
                        ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium">Quantity</label>
                        <input
                           type="number"
                           min="0"
                           value={quantity}
                           onChange={(e) => setQuantity(e.target.value)}
                           className={input}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium">Price (₦)</label>
                        <input
                           type="number"
                           min="0"
                           step="500"
                           value={price}
                           onChange={(e) => setPrice(e.target.value)}
                           className={input}
                        />
                    </div>
                </div>

                {error && (
                    <p className="rounded-md bg-red-50 p-2 text-sm text-red-600">{error}</p>
                )}
                {message && (
                    <p className="rounded-md bg-green-50 p-2 text-sm text-green-700">{message}</p>
                )}

                <button disabled={busy} className="rounded-md bg-orange-600 py-2.5 font-medium text-white hover:bg-orange-500 disabled:opacity-60">
                    {busy ? "Saving..." : "Add item"}
                </button>
            </form>
           <AdminStockList />
        </main>
    );
}