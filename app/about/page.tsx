export default function AboutPage() {
    return (
        <main className="mx-auto max-w-2xl px-6 py-12 text-gray-900">
            <h1 className="text-3xl font-bold">About us</h1>
            <p className="mt-4 text-gray-700">
                We supply fresh, tasty snacks, meals, and much more. Check live stock, build your order and place it in a few taps. 
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                    { icon: "🌿", title: "Fresh", desc: "Stocked daily." },
                    { icon: "🚀", title: "Fast", desc: "Order in minutes." },
                    { icon: "🤝", title: "Reliable", desc: "Built for you." },
                ].map((v) => (
                    <div key={v.title} className="rounded-xl border bg-white p-5 text-center shadown-sm">
                        <div className="text-3xl">{v.icon}</div>
                        <h3 className="mt-2 font-semibold">{v.title}</h3>
                        <p className="text-sm text-gray-600">{v.desc}</p>
                    </div>
                ))}
            </div>
        </main>
    );
}