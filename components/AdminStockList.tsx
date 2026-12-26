"use client";

import { useState } from "react";
import { useApp } from "./Providers";
import type { Item } from "@/data/stock";
import ImageUpload from "./ImageUpload";
import ItemImage from "./ItemImage";


const input = "w-full rounded-md border border-gray-300 bg-white p-2 text-sm text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

export default function AdminStockList() {
    const { stock, updateStock, deleteStock } = useApp();
    const [editId, setEditId] = useState<number | null>(null);
    const [confirmId, setConfirmId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState({
        name: "",
        emoji: "",
        category: "",
        quantity: "",
        price: "",
        image: "",
    });

    const startEdit = (i: Item) => {
        setConfirmId(null);
        setError("");
        setEditId(i.id);
        setForm({
            name: i.name,
            emoji: i.emoji,
            category: i.category,
            quantity: String(i.quantity),
            price: String(i.price),
            image: i.image ?? "",
        });
    };
    
    const save = async (id: number) => {
        const quantity = Number(form.quantity);
        const price = Number(form.price);
        if (!form.name.trim() || !form.category.trim())
            return setError("Name and category are required.");
        if (!Number.isInteger(quantity) || quantity < 0)
            return setError("Quantity must be a whole number, 0 or more.");
        if (!(price > 0)) return setError("Price must be greater than 0.");

        setBusy(true);
        const err = await updateStock(id, {
            name: form.name.trim(),
            emoji: form.emoji.trim() || "📦",
            category: form.category.trim(),
            quantity, 
            price,
            image: form.image || undefined,
        });
        setBusy(false);
        if (err) return setError(err);

        setError("");
        setEditId(null);
    };

    return (
        <section>
            <h2 className="mb-3 mt-10 text-xl font-semibold">
                Current stock ({stock.length})
            </h2>

            {stock.length === 0 && (
                <p className="text-gray-600">No items yet. Add one above.</p>
            )}

            {stock.map((i) =>
               editId === i.id ? (
                <div key={i.id} className="mb-3 rounded-xl border bg-white p-4 shadow-sm">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <input
                           className={input}
                           placeholder="Name"
                           value={form.name}
                           onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                        <input
                           className={input}
                           placeholder="Emoji"
                           value={form.emoji}
                           onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                        />
                        <input
                           className={input}
                           placeholder="Category"
                           value={form.category}
                           onChange={(e) => setForm({ ...form, category: e.target.value })}
                        />
                        <input
                           className={input}
                           type="number"
                           min="0"
                           placeholder="Quantity"
                           value={form.quantity}
                           onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                        />
                        <input
                           className={input}
                           type="number"
                           min="0"
                           step="500"
                           placeholder="Price"
                           value={form.price}
                           onChange={(e) => setForm({ ...form, price: e.target.value })}
                        />
                        <ImageUpload
                          value={form.image}
                          onChange={(url) =>
                            setForm({...form, image:url})
                          }
                        />
                    </div>
                    {error && (
                        <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-600">
                            {error}
                        </p>
                    )}
                    <div className="mt-3 flex gap-2">
                        <button disabled={busy} onClick={() => save(i.id)} className="rounded-md bg-orange-600 px-4 py-1.5 text-sm text-white hover:bg-orange-500 disabled:opacity-60">
                            {busy ? "Saving..." : "Save"}
                        </button>
                        <button onClick={() => setEditId(null)} className="rounded-md border px-4 py-1.5 text-sm hover:bg-orange-50">
                            Cancel
                        </button>
                    </div>
                </div>
               ) : (
                <div key={i.id} className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                        <ItemImage
                           image={i.image}
                           emoji={i.emoji}
                           name={i.name}
                           className="h-12 w-12 rounded-md text-2xl"
                        />
                        <div>
                            <p className="font-medium">
                                {i.name}
                            </p>
                            <p className="text-sm text-gray-600">
                                {i.category} . {i.quantity} units . ₦{i.price}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        {confirmId === i.id ? (
                            <>
                              <span className="text-gray-700">Delete?</span>
                              <button onClick={async () => {
                                await deleteStock(i.id);
                                setConfirmId(null);
                              }} className="rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-500">
                                Yes
                              </button>
                              <button onClick={() => setConfirmId(null)} className="rounded-md border px-3 py-1 hover:bg-orange-50">
                                No
                              </button>
                            </>
                        ) : (
                            <>
                              <button onClick={() => startEdit(i)} className="text-orange-600 hover:underline">
                                Edit
                              </button>
                              <button onClick={() => setConfirmId(i.id)} className="text-red-600 hover:underline">
                                Delete
                              </button>
                            </>
                        )}
                    </div>
                </div>
               )
            )}
        </section>
    );
}