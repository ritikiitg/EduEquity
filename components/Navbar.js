'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_LINKS = [
    { href: '/', label: 'Home' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/fairness', label: 'Fairness Audit' },
    { href: '/methodology', label: 'Methodology' },
];

export default function Navbar() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const isActive = (href) => {
        if (href === '/') return pathname === '/';
        return pathname.startsWith(href);
    };

    return (
        <nav className="navbar">
            <Link href="/" className="navbar-brand">
                <div className="logo-icon">E</div>
                <span>EduEquity AI</span>
            </Link>
            <button
                className="mobile-toggle"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation"
            >
                {mobileOpen ? '✕' : '☰'}
            </button>
            <ul className={`navbar-links${mobileOpen ? ' open' : ''}`}>
                {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            className={isActive(link.href) ? 'active' : ''}
                            onClick={() => setMobileOpen(false)}
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
