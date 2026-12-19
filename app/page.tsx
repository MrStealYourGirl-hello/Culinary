import Link from "next/link";
import FeaturedStock from "@/components/FeaturedStock";

const steps = [
  {icon: "🔐", title: "Log in", desc: "Create an account in seconds."},
  {icon: "📦", title: "Browse stock", desc: "See what is available right now."},
  {icon: "🛒", title: "Place your order", desc: "Pick quantities and confirm."},
];


export default function Home() {
  return (
    <main>
      <section className="bg-gradient-to-b from-orange-100 to-white px-6 py-24 text-center">
        <h1 className="mx-auto max-w-2xl text-4xl font-bold sm:text-5xl">
          Home of Tasty Treats and confectionaries
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-gray-600">Snacks, Baking, exquisite dishes and much more.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/stock" className="rounded-md bg-orange-600 px-6 py-3 font-medium text-white hover:bg-orange-500">Browse stock</Link>
          <Link href="/packages" className="rounded-md border border-orange-600 px-6 py-3 font-medium text-orange-600 hover:bg-orange-50">Event packages</Link>
          <Link href="/login" className="rounded-md border border-orange-600 px-6 py-3 font-medium text-orange-600 hover:bg-orange-50">Log in</Link>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-14">
        <h2 className="mb-8 text-center text-2xl font-semibold">How it works</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.title} className="rounded-xl border p-6 text-center">
              <div className="text-4xl">{s.icon}</div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="text-sm text-gray-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <FeaturedStock />
    </main>
  );
}