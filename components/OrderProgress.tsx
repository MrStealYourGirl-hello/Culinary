import type { OrderStatus } from "./Providers";

const STEPS: Exclude<OrderStatus, "Cancelled">[] = [
    "Pending",
    "Confirmed",
    "Preparing",
    "Delivered",
];

export default function OrderProgress({ status }: { status: OrderStatus }) {
    if (status === "Cancelled") {
        return (
            <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                ❌ This order was cancelled.
            </div>
        );
    }

    const activeIdx = STEPS.indexOf(status);

    return (
        <div className="mt-3" aria-label={`Order status: ${status}`}>
            <div className="flex items-center">
                {STEPS.map((step, idx) => {
                    const done = idx <= activeIdx;
                    return (
                        <div key={step} className="flex flex-1 items-center last:flex-none">
                            <div className="flex flex-col items-center">
                                <span
                                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                        done
                                            ? "bg-orange-600 text-white"
                                            : "bg-gray-200 text-gray-500"
                                    }`}
                                >
                                    {idx < activeIdx ? "✓" : idx + 1}
                                </span>
                                <span
                                    className={`mt-1 text-[11px] ${
                                        done
                                            ? "font-medium text-orange-600"
                                            : "text-gray-500"
                                    }`}
                                >
                                    {step}
                                </span>
                            </div>
                            {idx < STEPS.length - 1 && (
                                <div
                                    className={`mx-1 mb-4 h-1 flex-1 rounded ${
                                        idx < activeIdx ? "bg-orange-600" : "bg-gray-200"
                                    }`}
                                />
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
