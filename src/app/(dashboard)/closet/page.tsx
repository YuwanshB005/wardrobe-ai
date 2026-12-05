'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { UploadModal } from '@/components/closet/UploadModal';
import { Plus, Shirt, Trash2 } from 'lucide-react';
import { HoverCard } from '@/components/ui/ScrollReveal';

// Dynamically import 3D scene to avoid SSR issues
const ClosetScene3D = dynamic(
  () => import('@/components/closet/ClosetScene3D').then(mod => ({ default: mod.ClosetScene3D })),
  { ssr: false, loading: () => <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, background: "var(--bg-primary)" }} /> }
);

interface ClothingItem {
  id: string;
  category: string;
  subcategory: string;
  colors: string;
  formality: string;
  imageUrl: string;
  confidenceScore: number;
  createdAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  all: 'All',
  top: 'Tops',
  bottom: 'Bottoms',
  footwear: 'Footwear',
  outerwear: 'Outerwear',
  accessory: 'Accessories',
  one_piece: 'One-Piece',
};

export default function ClosetPage() {
  const [showUpload, setShowUpload] = useState(false);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [userGender, setUserGender] = useState('female');

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    fetch('/api/auth/profile')
      .then(res => res.json())
      .then(data => {
        if (data?.styleProfile?.gender) {
          setUserGender(data.styleProfile.gender);
        }
      })
      .catch(err => console.error("Failed to fetch profile:", err));
  }, []);

  const handleDeleteItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems(items.filter(item => item.id !== id));
      } else {
        alert('Failed to delete item.');
      }
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  };

  const filteredItems = filter === 'all' ? items : items.filter(item => item.category === filter);

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* 3D Background Scene */}
      <ClosetScene3D selectedCategory={filter} modelType={userGender === 'male' ? 'male' : 'female'} />

      {/* Floating UI Overlay */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none', display: 'flex' }}>
        
        {/* Left Side: Header & Filters */}
        <div style={{ 
          width: '420px', 
          padding: '60px 2.5rem 2rem', 
          display: 'flex', 
          flexDirection: 'column', 
          pointerEvents: 'auto', 
          background: 'linear-gradient(to right, rgba(249, 246, 240, 0.95) 0%, rgba(249, 246, 240, 0.8) 50%, transparent 100%)',
          overflowY: 'auto'
        }}>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '0.5rem' }}>
            My Closet<span style={{ color: 'var(--accent-lavender)' }}>.</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 400, marginBottom: '3rem' }}>{items.length} item{items.length !== 1 ? 's' : ''} in your wardrobe</p>
          
          <button onClick={() => setShowUpload(true)} className="btn btn-lime" style={{ padding: '1rem 2rem', borderRadius: '999px', fontWeight: 600, boxShadow: '0 4px 20px rgba(212,255,51,0.3)', width: 'fit-content', marginBottom: '4rem' }}>
            <Plus size={20} style={{ marginRight: '8px' }} /> Upload Item
          </button>

          <h3 style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Categories</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                style={{
                  padding: '0.85rem 2rem',
                  borderRadius: '999px',
                  fontSize: '1.1rem',
                  fontWeight: 500,
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  background: filter === key ? 'var(--accent-dark)' : 'rgba(255, 255, 255, 0.6)',
                  color: filter === key ? 'var(--text-white)' : 'var(--text-primary)',
                  border: filter === key ? '1px solid var(--accent-dark)' : '1px solid var(--card-border)',
                  boxShadow: filter === key ? '0 10px 20px rgba(0,0,0,0.1)' : 'none',
                  cursor: 'pointer'
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Items Grid (Appears based on filter/zoom) */}
        <div style={{ flex: 1, padding: '120px 4rem 3rem', overflowY: 'auto', pointerEvents: 'auto', display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ width: '100%', maxWidth: '900px' }}>
          {loading ? (
            <div style={{ display: 'flex', padding: '5rem', justifyContent: 'center', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)', borderRadius: '32px' }}>
              <p style={{ color: 'var(--text-secondary)' }}>Loading your wardrobe...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '8rem 2rem', textAlign: 'center', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.5)', borderRadius: '32px' }}>
              <Shirt size={64} color="var(--text-muted)" strokeWidth={1} />
              <h3 style={{ marginTop: '1.5rem', fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '2rem', color: 'var(--text-primary)' }}>
                {filter !== 'all' ? `No ${filter} items yet` : 'Your closet is empty'}
              </h3>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                Upload your first clothing item to start building outfits.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '2rem' }}>
              {filteredItems.map((item) => {
                let colors: string[] = [];
                try { colors = JSON.parse(item.colors); } catch { colors = []; }

                return (
                  <HoverCard key={item.id} style={{ overflow: 'hidden', cursor: 'pointer', position: 'relative', padding: 0, background: 'rgba(255, 255, 255, 0.75)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255, 255, 255, 0.5)', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
                    <div style={{ width: '100%', height: '280px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', position: 'relative' }}>
                      <img src={item.imageUrl} alt={item.subcategory} style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '1.5rem' }} />
                      <button 
                        onClick={(e) => handleDeleteItem(e, item.id)}
                        className="btn btn-danger"
                        style={{ position: 'absolute', top: '1rem', right: '1rem', padding: '0.6rem', borderRadius: '50%', minWidth: 'auto', opacity: 0, transition: 'opacity 0.2s', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.7'}
                        title="Delete item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.5)' }}>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--accent-lavender)' }}>{item.category.replace('_', ' ')}</p>
                      <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.4rem', textTransform: 'capitalize' }}>{item.subcategory}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                        {colors.slice(0, 3).map((c, i) => (
                          <span key={i} style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem', borderRadius: '999px', background: 'var(--bg-white)', color: '#6c5ce7', fontWeight: 600, border: '1px solid rgba(168,145,234,0.3)' }}>{c}</span>
                        ))}
                        <span style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem', borderRadius: '999px', border: '1px solid var(--card-border)', background: 'var(--bg-white)', color: 'var(--text-secondary)', fontWeight: 600 }}>{item.formality?.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </HoverCard>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSaved={() => fetchItems()}
        />
      )}
    </main>
  );
}
