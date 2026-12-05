'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { Loader2 } from 'lucide-react';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to sign up');
      }

      router.push('/closet');
      router.refresh();
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'transparent' }}>
      
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10, pointerEvents: 'none' }}>
        <ScrollReveal>
          <div style={{ 
            width: '100%', 
            maxWidth: '480px', 
            background: 'rgba(255, 255, 255, 0.65)', 
            backdropFilter: 'blur(30px)', 
            border: '1px solid rgba(255, 255, 255, 0.8)', 
            borderRadius: '40px', 
            padding: '3rem',
            boxShadow: '0 30px 60px rgba(0,0,0,0.08)',
            pointerEvents: 'auto'
          }}>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.5rem', textAlign: 'center' }}>
              Create Account
            </h1>
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
              Your digital wardrobe awaits.
            </p>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#dc2626', padding: '0.75rem', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.85rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input input-light" 
                  style={{ borderRadius: '16px', padding: '1rem 1.25rem' }} 
                  required 
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input input-light" 
                  style={{ borderRadius: '16px', padding: '1rem 1.25rem' }} 
                  required 
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input input-light" 
                  style={{ borderRadius: '16px', padding: '1rem 1.25rem' }} 
                  required 
                  minLength={6}
                />
              </div>
              
              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-dark" 
                style={{ width: '100%', height: '56px', borderRadius: '16px', fontSize: '1rem', marginTop: '1rem' }}
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Create Account'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Already have an account? <Link href="/login" style={{ color: 'var(--accent-lavender)', fontWeight: 600, textDecoration: 'none' }}>Log in</Link>
            </p>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
