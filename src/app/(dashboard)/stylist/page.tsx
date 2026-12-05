'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Sparkles, Loader2, Save, Check, MapPin, Cloud, Palette } from 'lucide-react';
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

interface StylistOutfit {
  occasion: string;
  stylistNotes: string;
  items: ClothingItem[];
}

export default function StylistPage() {
  const [occasion, setOccasion] = useState('');
  const [weather, setWeather] = useState('');
  const [vibe, setVibe] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [outfits, setOutfits] = useState<StylistOutfit[]>([]);
  const [error, setError] = useState('');
  
  const [savingIndex, setSavingIndex] = useState<number | null>(null);
  const [savedIndexes, setSavedIndexes] = useState<Set<number>>(new Set());

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!occasion || !weather) {
      setError('Please fill out the occasion and weather fields.');
      return;
    }
    
    setError('');
    setLoading(true);
    setOutfits([]);
    setSavedIndexes(new Set());

    try {
      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasion, weather, vibe }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to generate outfits');
      }

      const data = await res.json();
      setOutfits(data.outfits || []);
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message || 'Something went wrong while styling.');
      } else {
        setError('Something went wrong while styling.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLookbook = async (outfit: StylistOutfit, index: number) => {
    setSavingIndex(index);
    try {
      const itemIds = outfit.items.map(item => item.id);
      const res = await fetch('/api/outfits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemIds,
          occasion: outfit.occasion,
          stylistNotes: outfit.stylistNotes
        }),
      });
      
      if (!res.ok) throw new Error('Failed to save');
      
      setSavedIndexes(new Set(savedIndexes).add(index));
    } catch (err) {
      console.error('Save outfit error:', err);
      alert('Failed to save outfit to lookbook.');
    } finally {
      setSavingIndex(null);
    }
  };

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* 3D Background Scene (Interactive) */}
      <ClosetScene3D selectedCategory="all" modelType="stylist" />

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
                AI Stylist<span style={{ color: 'var(--accent-lavender)' }}>.</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', fontWeight: 400, lineHeight: 1.4, marginBottom: '1rem' }}>
                Your personal fashion assistant. Give the AI some context, and it will build 3 unique outfits from your closet.
              </p>
            </header>

            <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {error && <p style={{ color: '#dc2626', fontSize: '0.85rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.06)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.15)' }}>{error}</p>}
              
              {/* Occasion Input */}
              <div style={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', padding: '1rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <MapPin size={14} color="var(--accent-lavender)" />
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>Where are you going?</label>
                </div>
                <input
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="e.g. First date, Office..."
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', background: 'var(--bg-white)', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'var(--font-jost)' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-lavender)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.05)'}
                  disabled={loading}
                />
              </div>
              
              {/* Weather Input */}
              <div style={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', padding: '1rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Cloud size={14} color="var(--accent-lavender)" />
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>What&apos;s the weather?</label>
                </div>
                <input
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  placeholder="e.g. Sunny & 75°F, Cold..."
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', background: 'var(--bg-white)', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'var(--font-jost)' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-lavender)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.05)'}
                  disabled={loading}
                />
              </div>

              {/* Vibe Input */}
              <div style={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', padding: '1rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Palette size={14} color="var(--accent-lavender)" />
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>Style Vibe (Optional)</label>
                </div>
                <input
                  value={vibe}
                  onChange={(e) => setVibe(e.target.value)}
                  placeholder="e.g. Minimalist, Edgy..."
                  style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', background: 'var(--bg-white)', fontSize: '0.95rem', outline: 'none', transition: 'border-color 0.2s', fontFamily: 'var(--font-jost)' }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-lavender)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.05)'}
                  disabled={loading}
                />
              </div>

              <button type="submit" className="btn btn-lime" disabled={loading} style={{ marginTop: '0.5rem', width: '100%', height: '64px', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 700, boxShadow: '0 10px 30px rgba(212,255,51,0.3)', flexShrink: 0 }}>
                {loading ? <Loader2 size={24} className="animate-spin" /> : <><Sparkles size={22} /> Generate Outfits</>}
              </button>
            </form>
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
                  Analyzing wardrobe...
                </h2>
                <div style={{ width: '100%', maxWidth: '300px', height: '4px', background: 'rgba(0,0,0,0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: '50%', height: '100%', background: 'linear-gradient(90deg, #d4ff33, #a891ea)', animation: 'progress 2s infinite ease-in-out' }} />
                </div>
              </div>
            )}

            {!loading && outfits.length > 0 && outfits.map((outfit, index) => (
              <div key={index} style={{ 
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                  <div>
                    <span style={{ display: 'inline-block', padding: '0.5rem 1rem', background: 'rgba(168,145,234,0.1)', color: 'var(--accent-lavender)', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.75rem' }}>
                      Outfit {index + 1}
                    </span>
                    <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                      {outfit.occasion}
                    </h2>
                  </div>
                  <button
                    onClick={() => handleSaveToLookbook(outfit, index)}
                    disabled={savingIndex === index || savedIndexes.has(index)}
                    className={savedIndexes.has(index) ? 'btn btn-lime' : 'btn btn-dark'}
                    style={{ borderRadius: '999px', padding: '1rem 2rem', fontWeight: 600, fontSize: '1.1rem', height: '54px', minWidth: '160px', ...(savedIndexes.has(index) ? { backgroundColor: '#22c55e', color: 'white', borderColor: '#22c55e', boxShadow: '0 10px 30px rgba(34, 197, 94, 0.3)' } : { boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }) }}
                  >
                    {savingIndex === index ? <Loader2 size={20} className="animate-spin" /> :
                     savedIndexes.has(index) ? <><Check size={20} /> Saved to Lookbook</> :
                     <><Save size={20} /> Save Look</>}
                  </button>
                </div>

                {/* Massive Interactive Item Cards */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '3rem' }}>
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

                {/* Stylist Notes Box */}
                <div style={{ background: 'linear-gradient(135deg, rgba(249,246,240,0.8) 0%, rgba(255,255,255,0.4) 100%)', borderRadius: '24px', padding: '2rem 2.5rem', borderLeft: '4px solid var(--accent-lavender)' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-lavender)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Sparkles size={16} /> Stylist Note
                  </h4>
                  <p style={{ color: 'var(--text-primary)', lineHeight: 1.6, fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>&quot;{outfit.stylistNotes}&quot;</p>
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
