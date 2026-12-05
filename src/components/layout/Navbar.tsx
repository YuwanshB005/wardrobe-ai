'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{name: string} | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.user) setUser(data.user);
        else setUser(null);
      })
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/login');
    router.refresh();
  };

  const links = [
    { href: '/closet', label: 'Closet' },
    { href: '/canvas', label: 'Dressing Room' },
    { href: '/stylist', label: 'AI Stylist' },
    { href: '/lookbook', label: 'Lookbook' },
    { href: '/profile', label: 'Profile' },
  ];

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        WardrobeAi
      </Link>
      
      {user && (
        <div className="navbar-links">
          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? 'active' : ''}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user ? (
          <button onClick={handleLogout} className="btn btn-outline" style={{ height: '40px', padding: '0 1rem', fontSize: '0.85rem' }}>
            Logout
          </button>
        ) : (
          <>
            <Link href="/login" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)', textDecoration: 'none' }}>
              Log in
            </Link>
            <Link href="/signup" className="nav-cta" style={{ height: '40px', padding: '0 1.25rem', fontSize: '0.85rem' }}>
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
