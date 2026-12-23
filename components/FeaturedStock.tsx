"use client";

import Link from "next/link";
import { useApp } from "./Providers";
import AddToCartButton from "./AddToCartButton";
import ItemImage from "./ItemImage";

export default function FeaturedStock() {
    const { stock } = useApp();
    const items = stock.filter((i) => i.quantity > 0).slice(0, 4);

    return (
        <section className="bg-orange-50 px-6 py-14 text-gray-900">
            <h2 className="text-center text-2xl font-semibold">Available now</h2>
            <p className="mb-8 mt-1 text-center text-gray-700">
                A quick look at what&apos;s in store.
            </p>

            <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => (
                    <div key={item.id} className="flex flex-col rounded-xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                        <ItemImage
                           image={item.image}
                           emoji={item.emoji}
                           name={item.name} 
                           className="mb-3 h-28 w-full rounded-lg text-4xl"
                        />
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="mt-1 text-lg font-bold text-orange-600">
                            ₦{item.price}
                        </p>
                        <div className="mt-3">
                            <AddToCartButton item={item} />
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 text-center">
                <Link href="/stock" className="font-medium text-orange-600 hover:underline">
                    See all items →
                </Link>
            </div>
        </section>
    );
}