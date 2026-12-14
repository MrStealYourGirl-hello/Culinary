import Link from "next/link";

export default function NotFound() {
    return (
        <main className="mx-auto max-w-md px-6 py-24 text-center text-gray-900 ">
            <div className="text-6xl">🍥</div>
            <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
            <p className="mt-2 text-gray-700">
                This page is not on the menu. Let&apos;s get you back.
            </p>
            <div className="mt-6 flex justify-center gap-3">
                <Link href="/" className="rounded-md bg-orange-600 px-5 py-2.5 font-medium text-white hover:bg-orange-500">
                    Go home
                </Link>
                <Link href="/stock" className="rounded-md border border-orange-600 px-5 py-2.5 font-medium text-orange-600 hover:bg-orange-50">
                    View stock
                </Link>
            </div>
        </main>
    );
}