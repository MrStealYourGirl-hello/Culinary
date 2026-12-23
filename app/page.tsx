import Link from "next/link";
import FeaturedStock from "@/components/FeaturedStock";
import PageBackground from "@/components/PageBackground";

const steps = [
  {icon: "🔐", title: "Log in", desc: "Create an account in seconds."},
  {icon: "📦", title: "Browse stock", desc: "See what is available right now."},
  {icon: "🛒", title: "Place your order", desc: "Pick quantities and confirm."},
];


export default function Home() {
  return (
    <main className="relative isolate overflow-hidden">
       <PageBackground />

        <section className="px-6 py-24 text-center">
           <h1 className="mx-auto max-w-2xl text-4xl font-bold sm:text-5xl">
            Home of Tasty Treats and {" "}
            <span className="text-orange-600">Confectioneries</span>
           </h1>
           <p className="mx-auto mt-4 max-w-xl text-gray-700">
            Snacks, Pastries, exquisite dishes and much more.
           </p>
           <div className="mt-8 flex justify-center gap-3">
             <Link
               href="/stock"
               className="rounded-md bg-orange-600 px-6 py-3 font-medium text-white hover:bg-orange-500"
             >
               See all items →
             </Link>
             <Link
                href="/login"
                className="rounded-md border border-orange-600 bg-white px-6 py-3 font-medium text-orange-600 hover:bg-orange-50"
              >
                Log in
             </Link>
           </div>
        </section>

        <section className="mx-auto max-w-4xl px-6 py-14">
          <h2 className="mb-8 text-center text-2xl font-semibold">How it works</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.title}
                className="rounded-xl border bg-white p-6 text-center shadow-sm"
              >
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