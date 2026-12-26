import Image from "next/image";

export default function Logo({ className = "h-10 w-auto" }: { className?: string }) {
    return (
        <Image
            src="/images/Logo.png"
            alt="Isha's Delights"
            width={120}
            height={40}
            className={className}
        />
    );
}