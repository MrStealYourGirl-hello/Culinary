import Link from "next/link";

const iconProps = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
};

const socials = [
    {
       name: "Facebook",
       href: "https://facebook.com",
       icon: (
          <svg {...iconProps}>
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
         </svg>
    ),
},
    {
       name: "X",
       href: "https://x.com",
       icon: (
          <svg {...iconProps}>
            <path d="M4 4l11.7 16H20L8.3 4z" />
            <path d="M4 20l6.8-6.8M13.2 10.8L20 4" />
         </svg>
    ),
},
    {
       name: "YouTube",
       href: "https://youtube.com",
       icon: (
          <svg {...iconProps}>
            <rect x="2" y="5" width="20" height="14" rx="4" />
            <polygon points="10 9 15 12 10 15 10 9"/> 
          </svg>
    ),
},
    {
       name: "Instagram",
       href: "https://instagram.com",
       icon: (
          <svg {...iconProps}>
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
         </svg>
    ),
},

];

export default function Footer() {
    return (
        <footer className="bg-neutral-900 text-gray-300">
            <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 sm:grid-cols-3">
                <div>
                    <h3 className="text-lg font-bold text-orange-400">
                       🍽️ Catering Service
                    </h3>
                    <p className="mt-2 text-sm">
                        Available for any kind of event, order in a few taps.
                    </p>
                    <div className="mt-4 flex gap-3">
                        {socials.map((s) => (
                            <a
                             key={s.name} 
                             href={s.href}
                             target="_blank"
                             rel="noopener noreferrer"
                             aria-label={s.name}
                             className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-white transition hover:bg-orange-600"
                             >
                                {s.icon}
                             </a>
                        ))}
                    </div>
                </div>
                <div>
                        <h4 className="font-semibold text-white">Quick links</h4>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>
                                <Link href="/about" className="hover:text-orange-400">
                                   About us 
                                </Link>
                            </li>
                            <li>
                                <Link href="/contact" className="hover:text-orange-400">
                                   Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/stock" className="hover:text-orange-400">
                                    Stock
                                </Link>
                            </li>
                            <li>
                                <Link href="/packages" className="hover:text-orange-400">
                                    Event Packages
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-white">Get in touch</h4>
                        <ul className="mt-3 space-y-2 text-sm">
                            <li>🚩 2199 Minning Quarters, Jos, Plateau State</li>
                            <li>
                                📞{" "}
                                 <a href="tel:+2340000000000" className="hover:text-orange-400">
                                    +234 000 000 0000
                                 </a>
                            </li>
                        </ul>
                    </div>
            </div>
             <div className="border-t border-neutral-800 py-4 text-center text-xs text-gray-400">
                    © 2026 Catering Service. All rights reserved.
                </div>
        </footer>
    );
}