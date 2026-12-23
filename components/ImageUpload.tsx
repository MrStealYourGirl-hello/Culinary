"use client";

import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/client";
import ItemImage from "./ItemImage";

async function shrink(file:File, maxSize = 800): Promise<Blob> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0,0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject ) =>
        canvas.toBlob(
            (b) =>
                b ? resolve(b) : reject(new Error("Could not process the image.")),
            "image/jpeg",
            0.85
        ) 
    );
}

export default function ImageUpload({
    value,
    onChange,
} : {
    value?: string;
    onChange: (url: string) => void;
}) {
    const supabase = useMemo(() => createClient(), []);
    const inputRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setError("");
        if (!file.type.startsWith("image/"))
            return setError("Choose an image file.");
        if (file.size > 8 * 1024 * 1024)
            return setError("The image must be under 8 MB.");

        setBusy(true);
        try {
            const blob = await shrink(file);
            const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
            const { error: upErr } = await supabase.storage
               .from("item-images")
               .upload(path, blob, { contentType: "image/jpeg" });
            if (upErr) throw upErr;
            const { data } = supabase.storage.from("item-images").getPublicUrl(path);
            onChange(data.publicUrl);
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Upload failed.";
            setError(
                msg.toLowerCase().includes("row-level security")
                ? "Upload not allowed. Log in with the real admin account."
                : msg
            );
        } finally {
            setBusy(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    return (
        <div>
            <label className="mb-1 block text-sm font-medium">Photo (optional)</label>
            <div className="flex items-center gap-3">
                <ItemImage
                   image={value}
                   emoji="📷"
                   name="Preview"
                   className="h-16 w-16 rounded-md text-2xl"
                />
                <input
                   ref={inputRef}
                   type="file"
                   accept="image/*"
                   onChange={handleFile}
                   disabled={busy}
                   className="hidden"
                />
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={busy}
                    className="rounded-md border px-3 py-1.5 text-sm hover:bg-orange-50 disabled:opacity-60"
                >
                    {busy ? "Uploading..." : value ? "Change photo" : "Choose photo" }
                </button>
                {value && !busy && (
                    <button
                      type="button"
                      onClick={() => onChange("")}
                      className="text-sm text-red-600 hover:underline"
                    >
                        Remove
                    </button>
                )}
            </div>
            {error && (
                <p className="mt-2 rounded-md bg-red-50 p-2 text-sm text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
}