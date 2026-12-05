'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { BookHeart, Calendar, Trash2, Loader2, Sparkles } from 'lucide-react';
import { HoverCard } from '@/components/ui/ScrollReveal';

// Dynamic import for the 3D Scene
const ClosetScene3D = dynamic(
  () => import('@/components/closet/ClosetScene3D').then(mod => ({ default: mod.ClosetScene3D })),
  { ssr: false, loading: () => <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, background: "var(--bg-primary)" }} /> }
);

interface ClothingItem {
  id: string;
  category: string;
  subcategory: string;
  imageUrl: string;
}

interface Outfit {
  id: string;
  occasion: string;
  createdAt: string;
  stylistNotes?: string;
  items: ClothingItem[];
}

export default function LookbookPage() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/outfits')
      .then((res) => res.json())
      .then((data) => {
        setOutfits(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Fetch outfits error:', err);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this outfit?')) return;
    
    setDeletingId(id);
    try {
      const res = await fetch(`/api/outfits/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      
      setOutfits(prev => prev.filter(o => o.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete outfit');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* 3D Background Scene (Interactive) */}
      <ClosetScene3D selectedCategory="all" modelType="pedestal" />

      {/* Floating UI Overlay */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none', display: 'flex' }}>
        
        {/* LEFT SIDE: Controls Panel */}
        <div style={{ 
          width: '420px', 
          padding: '60px 2.5rem 2rem', 
          display: 'flex', 
          flexDirection: 'column', 
          pointerEvents: 'auto', 
          background: 'linear-gradient(to right, rgba(249, 246, 240, 0.95) 0%, rgba(249, 246, 240, 0.8) 50%, transparent 100%)',
          overflowY: 'auto'
        }}>
          
          <div className="sidebar-scroll" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <header>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '0.5rem' }}>
                My Lookbook<span style={{ color: 'var(--accent-lavender)' }}>.</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', fontWeight: 400, lineHeight: 1.4, marginBottom: '2rem' }}>
                Your curated gallery of saved outfits and personal style inspirations.
              </p>
            </header>

            {!loading && outfits.length === 0 && (
              <div style={{ padding: '3rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'rgba(255,255,255,0.5)', border: '1px dashed var(--card-border)', borderRadius: '32px', backdropFilter: 'blur(10px)' }}>
                <BookHeart size={64} color="var(--text-muted)" strokeWidth={1} />
                <h3 style={{ marginTop: '1.5rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', fontSize: '1.75rem', fontWeight: 600 }}>Gallery is empty</h3>
                <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem', fontSize: '1rem', lineHeight: 1.5 }}>
                  Go to the AI Stylist or Dressing Room, mix and match some clothes, and save your first outfit to see it displayed here!
                </p>
              </div>
            )}
            
            {!loading && outfits.length > 0 && (
              <div style={{ padding: '2rem', background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-lavender)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>Collection Stats</h4>
                <p style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 600, color: 'var(--text-primary)' }}>{outfits.length} Outfits</p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Results Stage (Scrollable) */}
        <div className="sidebar-scroll" style={{ flex: 1, padding: '80px 4rem 4rem', pointerEvents: 'none', overflowY: 'auto' }}>
          
          <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem', position: 'relative' }}>
            
            {loading && (
              <div style={{ width: '100%', minHeight: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)', borderRadius: '40px', border: '1px solid rgba(255,255,255,0.5)', textAlign: 'center', animation: 'fadeIn 0.5s ease', pointerEvents: 'auto' }}>
                <div style={{ width: '80px', height: '80px', background: 'var(--accent-lime)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2.5rem', boxShadow: '0 0 40px rgba(212,255,51,0.6)', animation: 'pulse 2s infinite' }}>
                  <Sparkles size={36} color="var(--accent-dark)" />
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1rem' }}>
                  Loading Lookbook...
                </h2>
                <div style={{ width: '100%', maxWidth: '300px', height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '50%', height: '100%', background: 'linear-gradient(90deg, #d4ff33, #a891ea)', animation: 'progress 2s infinite ease-in-out' }} />
                </div>
              </div>
            )}

            {!loading && outfits.length > 0 && outfits.map((outfit, index) => (
              <div key={outfit.id} style={{ 
                background: 'rgba(255, 255, 255, 0.8)', 
                backdropFilter: 'blur(30px)', 
                borderRadius: '40px', 
                padding: '3rem', 
                border: '1px solid rgba(255, 255, 255, 0.6)', 
                boxShadow: '0 30px 60px rgba(0,0,0,0.08)',
                position: 'relative',
                animation: `fadeIn 0.5s ease forwards ${index * 0.15}s`,
                opacity: 0,
                pointerEvents: 'auto'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
                  <div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'rgba(168,145,234,0.1)', color: 'var(--accent-lavender)', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>
                      <Calendar size={14} /> {new Date(outfit.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1, textTransform: 'capitalize' }}>
                      {outfit.occasion || 'Saved Outfit'}
                    </h2>
                  </div>
                  
                  <button
                    onClick={() => handleDelete(outfit.id)}
                    disabled={deletingId === outfit.id}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem',
                      padding: '1rem 1.5rem', 
                      borderRadius: '999px', 
                      background: 'rgba(239, 68, 68, 0.1)', 
                      color: '#ef4444', 
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      fontWeight: 600, 
                      fontSize: '1rem', 
                      cursor: deletingId === outfit.id ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (deletingId !== outfit.id) {
                        e.currentTarget.style.background = '#ef4444';
                        e.currentTarget.style.color = '#ffffff';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (deletingId !== outfit.id) {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                        e.currentTarget.style.color = '#ef4444';
                      }
                    }}
                  >
                    {deletingId === outfit.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                    Delete
                  </button>
                </div>

                {/* Massive Interactive Item Cards */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: outfit.stylistNotes ? '3rem' : '0' }}>
                  {outfit.items.map((item) => (
                    <HoverCard key={item.id} style={{ 
                      flex: '1 1 200px', 
                      minHeight: '280px', 
                      background: 'rgba(255, 255, 255, 0.95)', 
                      borderRadius: '24px', 
                      padding: '1.5rem', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      border: '1px solid rgba(0,0,0,0.03)',
                      boxShadow: '0 10px 20px rgba(0,0,0,0.03)',
                      cursor: 'pointer'
                    }}>
                      <div style={{ width: '100%', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                        <img src={item.imageUrl} alt={item.subcategory} style={{ width: '100%', height: '100%', maxHeight: '180px', objectFit: 'contain' }} />
                      </div>
                      <div style={{ width: '100%', textAlign: 'center', paddingTop: '1rem', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>{item.category.replace('_', ' ')}</p>
                        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{item.subcategory}</p>
                      </div>
                    </HoverCard>
                  ))}
                </div>

              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Global CSS for animations & scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(212,255,51,0.7); }
          70% { box-shadow: 0 0 0 20px rgba(212,255,51,0); }
          100% { box-shadow: 0 0 0 0 rgba(212,255,51,0); }
        }
        @keyframes progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .sidebar-scroll::-webkit-scrollbar {
          width: 4px;
        }
        .sidebar-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-scroll::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.1);
          border-radius: 4px;
        }
      `}} />
    </main>
  );
}
