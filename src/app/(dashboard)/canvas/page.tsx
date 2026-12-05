'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Sparkles, Loader2, Save, Check, User, Shirt, ShoppingBag, X, Key } from 'lucide-react';
import { HoverCard } from '@/components/ui/ScrollReveal';

// Dynamic import for the 3D Scene to match the Closet vibe
const ClosetScene3D = dynamic(
  () => import('@/components/closet/ClosetScene3D').then(mod => ({ default: mod.ClosetScene3D })),
  { ssr: false, loading: () => <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, background: "var(--bg-primary)" }} /> }
);

interface ClothingItem {
  id: string;
  category: string;
  subcategory: string;
  colors: string;
  imageUrl: string;
}



export default function VirtualTryOnStudio() {
  const [items, setItems] = useState<ClothingItem[]>([]);
  
  // Equipment State
  const [selectedTop, setSelectedTop] = useState<ClothingItem | null>(null);
  const [selectedBottom, setSelectedBottom] = useState<ClothingItem | null>(null);
  const [selectedFootwear, setSelectedFootwear] = useState<ClothingItem | null>(null);
  const [userGender, setUserGender] = useState('female');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<'top' | 'bottom' | 'footwear' | null>(null);

  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [geminiApiKey, setGeminiApiKey] = useState('');
  
  // Save State
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [occasion, setOccasion] = useState('');

  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setGeminiApiKey(savedKey);

    fetch('/api/items')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch(err => console.error("Failed to fetch items:", err));

    fetch('/api/auth/profile')
      .then(res => res.json())
      .then(data => {
        if (data?.styleProfile?.gender) {
          setUserGender(data.styleProfile.gender);
        }
      })
      .catch(err => console.error("Failed to fetch profile:", err));
  }, []);

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setGeminiApiKey(val);
    localStorage.setItem('gemini_api_key', val);
  };

  const openSelectionModal = (category: 'top' | 'bottom' | 'footwear') => {
    setModalCategory(category);
    setIsModalOpen(true);
  };

  const handleSelectItem = (item: ClothingItem) => {
    if (modalCategory === 'top') setSelectedTop(item);
    if (modalCategory === 'bottom') setSelectedBottom(item);
    if (modalCategory === 'footwear') setSelectedFootwear(item);
    setIsModalOpen(false);
    setResultImage(null);
    setSaved(false);
  };

  const handleGenerate = async () => {
    if (!selectedTop && !selectedBottom && !selectedFootwear) return;
    if (!geminiApiKey) {
      alert("Please connect your Gemini API Key to use the Vision pipeline.");
      return;
    }
    
    setIsGenerating(true);
    setResultImage(null);
    setGenerationStep(1);

    try {
      const imageUrls = [selectedTop?.imageUrl, selectedBottom?.imageUrl, selectedFootwear?.imageUrl].filter(Boolean);
      setGenerationStep(2);

      const visionRes = await fetch('/api/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geminiApiKey, imageUrls })
      });

      const visionData = await visionRes.json();
      
      if (!visionRes.ok) throw new Error(visionData.error || 'API failed');

      setGenerationStep(3);

      if (visionData.base64Image) {
        const dynamicImageUrl = `data:image/jpeg;base64,${visionData.base64Image}`;
        const img = new Image();
        img.src = dynamicImageUrl;
        img.onload = () => {
          setResultImage(dynamicImageUrl);
          setIsGenerating(false);
        };
      } else if (visionData.fallbackPrompt) {
        const superPrompt = visionData.fallbackPrompt;
        const gender = userGender === 'male' ? 'male' : userGender === 'non_binary' ? 'androgynous' : 'female';
        const finalPrompt = `Wide-angle full body shot from head to toe of a ${gender} fashion model wearing exactly the following: ${superPrompt}. The model is standing in a brightly lit modern studio. Must show the entire body including the shoes. High fashion editorial photography, 8k resolution, highly detailed, photorealistic.`;
        
        const encodedPrompt = encodeURIComponent(finalPrompt);
        const randomSeed = Math.floor(Math.random() * 100000);
        const dynamicImageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=1200&nologo=true&seed=${randomSeed}`;
        
        const img = new Image();
        img.src = dynamicImageUrl;
        img.onload = () => {
          setResultImage(dynamicImageUrl);
          setIsGenerating(false);
        };
      } else {
        throw new Error("No image data returned from Gemini.");
      }
      
    } catch (error: unknown) {
      console.error(error);
      if (error instanceof Error) alert("Generation failed: " + error.message);
      else alert("Generation failed");
      setIsGenerating(false);
    }
  };

  const handleSaveLook = async () => {
    if (!resultImage || saving || saved) return;
    setSaving(true);
    try {
      const selectedIds = [selectedTop?.id, selectedBottom?.id, selectedFootwear?.id].filter(Boolean) as string[];
      await fetch('/api/outfits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occasion: occasion || 'Virtual Try-On',
          itemIds: selectedIds,
          stylistNotes: "AI Virtual Try-On Studio Generation"
        })
      });
      setSaved(true);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const EquipmentSlot = ({ title, category, selectedItem, icon: Icon }: { title: string, category: 'top' | 'bottom' | 'footwear', selectedItem: ClothingItem | null, icon: React.ElementType }) => (
    <div 
      onClick={() => openSelectionModal(category)}
      style={{ 
        width: '100%',
        height: '110px', 
        background: selectedItem ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)', 
        border: selectedItem ? '1px solid rgba(0,0,0,0.05)' : '1px solid rgba(255,255,255,0.6)', 
        borderRadius: '20px', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: selectedItem ? '0 10px 20px rgba(0,0,0,0.04)' : 'inset 0 2px 4px rgba(255,255,255,0.3)'
      }}
      onMouseEnter={(e) => {
        if (!selectedItem) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.6)';
        }
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        if (!selectedItem) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.4)';
        }
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {selectedItem ? (
        <img src={selectedItem.imageUrl} alt={title} style={{ width: '85%', height: '85%', objectFit: 'contain' }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 0.6 }}>
          <Icon size={26} strokeWidth={1.5} color="var(--text-primary)" />
          <span style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.5rem', color: 'var(--text-primary)' }}>{title}</span>
        </div>
      )}
    </div>
  );

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      {/* 3D Background Scene (Interactive!) */}
      <ClosetScene3D selectedCategory="all" modelType="wardrobe" />

      {/* Floating UI Overlay: pointer-events: none allows clicking through to the 3D scene in empty areas */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none', display: 'flex' }}>
        
        {/* LEFT SIDE: Controls Panel (Similar to Closet Page gradient layout) */}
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
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1 }}>
                Try-On<br />Studio<span style={{ color: 'var(--accent-lavender)' }}>.</span>
              </h1>
            </header>

            {/* Gemini Key Panel */}
            <div style={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', padding: '1.25rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Key size={14} color="var(--accent-lavender)" />
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>Gemini Key</h3>
              </div>
              <input
                type="password"
                placeholder="Enter API Key..."
                value={geminiApiKey}
                onChange={handleApiKeyChange}
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)', background: 'var(--bg-white)', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.target.style.borderColor = 'var(--accent-lavender)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(0,0,0,0.05)'}
              />
            </div>

            {/* Equipment Selection */}
            <div style={{ background: 'rgba(255, 255, 255, 0.6)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.8)', padding: '1.25rem', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <Shirt size={14} color="var(--accent-lavender)" />
                <h3 style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)' }}>Equip Items</h3>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <EquipmentSlot title="Top" category="top" selectedItem={selectedTop} icon={Shirt} />
                <EquipmentSlot title="Bottom" category="bottom" selectedItem={selectedBottom} icon={User} />
              </div>
              <EquipmentSlot title="Footwear" category="footwear" selectedItem={selectedFootwear} icon={ShoppingBag} />
            </div>

            <button 
              onClick={handleGenerate} 
              disabled={isGenerating || (!selectedTop && !selectedBottom && !selectedFootwear)}
              className="btn btn-lime" 
              style={{ width: '100%', height: '64px', borderRadius: '20px', fontSize: '1.1rem', fontWeight: 700, boxShadow: '0 10px 30px rgba(212,255,51,0.3)', flexShrink: 0, marginTop: '1rem' }}
            >
              {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <><Sparkles size={22} /> Generate Image</>}
            </button>

          </div>
        </div>

        {/* RIGHT SIDE: Main Stage (Image Result) */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 4rem 3rem', pointerEvents: 'none', gap: '1.5rem', position: 'relative' }}>
          
          <div style={{ 
            width: '100%', maxWidth: '750px', height: '100%', maxHeight: '75vh', 
            background: resultImage || isGenerating ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.2)', 
            backdropFilter: 'blur(20px)', 
            border: '1px solid rgba(255, 255, 255, 0.5)', 
            borderRadius: '40px', 
            boxShadow: '0 30px 60px rgba(0,0,0,0.08)',
            position: 'relative',
            overflow: 'hidden',
            pointerEvents: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            opacity: (!isGenerating && !resultImage) ? 0 : 1 // Hide panel completely when empty so user can see 3D model
          }}>
            
            {isGenerating && (
              <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.9)', zIndex: 10, padding: '4rem', textAlign: 'center' }}>
                <div style={{ width: '80px', height: '80px', background: 'var(--accent-lime)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2.5rem', boxShadow: '0 0 40px rgba(212,255,51,0.6)', animation: 'pulse 2s infinite' }}>
                  <Sparkles size={36} color="var(--accent-dark)" />
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '1.5rem', lineHeight: 1.1 }}>
                  {generationStep === 1 && "Connecting..."}
                  {generationStep === 2 && "Analyzing fabrics..."}
                  {generationStep === 3 && "Rendering image..."}
                  {generationStep === 4 && "Final polish..."}
                </h2>
                <div style={{ width: '100%', maxWidth: '400px', height: '6px', background: 'rgba(0,0,0,0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ width: `${(generationStep / 4) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #d4ff33, #a891ea)', transition: 'width 1s ease' }} />
                </div>
              </div>
            )}

            {resultImage && !isGenerating && (
              <img src={resultImage} alt="Generated Try-On" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>

          {resultImage && !isGenerating && (
            <div style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', padding: '0.5rem 0.5rem 0.5rem 1.5rem', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '1rem', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.8)', pointerEvents: 'auto' }}>
              <input
                placeholder="Occasion (e.g. Date Night)"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '1.05rem', color: 'var(--text-primary)', width: '200px', fontFamily: 'var(--font-montserrat)', fontWeight: 500 }}
              />
              <button onClick={handleSaveLook} disabled={saving} className="btn btn-dark" style={{ borderRadius: '999px', padding: '0.75rem 1.75rem', fontWeight: 600, height: '48px', ...(saved ? { backgroundColor: '#22c55e', borderColor: '#22c55e' } : {}) }}>
                {saving ? <Loader2 size={18} className="animate-spin" /> :
                 saved ? <><Check size={18} /> Saved!</> :
                 <><Save size={18} /> Save</>}
              </button>
            </div>
          )}

          <p style={{ position: 'absolute', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, pointerEvents: 'none', fontWeight: 500, letterSpacing: '0.05em' }}>
            Tip: Click and drag to rotate the 3D model, scroll to zoom.
          </p>
        </div>

      </div>

      {/* Full Screen Item Selection Modal (Frosted Glass) */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(249, 246, 240, 0.85)', backdropFilter: 'blur(30px)', zIndex: 100, display: 'flex', flexDirection: 'column', animation: 'fadeIn 0.3s ease', pointerEvents: 'auto' }}>
          
          <div style={{ padding: '3rem 5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '3.5rem', fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>Select {modalCategory}</h2>
            <button onClick={() => setIsModalOpen(false)} style={{ padding: '1rem', background: 'var(--bg-white)', borderRadius: '50%', cursor: 'pointer', border: '1px solid var(--card-border)', boxShadow: 'var(--card-shadow)', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              <X size={28} />
            </button>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', padding: '4rem 5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '2rem' }}>
              {items.filter(item => item.category === modalCategory || (modalCategory === 'top' && ['top', 'outerwear', 'one_piece'].includes(item.category))).map(item => (
                <HoverCard key={item.id} style={{ background: 'var(--bg-white)', borderRadius: '32px', padding: '1.5rem', border: '1px solid var(--card-border)', cursor: 'pointer', boxShadow: '0 10px 30px rgba(0,0,0,0.03)' }}>
                  <div onClick={() => handleSelectItem(item)} style={{ width: '100%', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={item.imageUrl} alt={item.subcategory} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <p style={{ fontWeight: 600, textTransform: 'capitalize', color: 'var(--text-primary)' }}>{item.subcategory}</p>
                  </div>
                </HoverCard>
              ))}
              {items.filter(item => item.category === modalCategory || (modalCategory === 'top' && ['top', 'outerwear', 'one_piece'].includes(item.category))).length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '5rem', color: 'var(--text-secondary)' }}>
                  <Shirt size={48} style={{ margin: '0 auto', opacity: 0.2 }} />
                  <p style={{ marginTop: '1rem', fontSize: '1.2rem' }}>No items found in your closet for this category.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global CSS for animations & scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(212,255,51,0.7); }
          70% { box-shadow: 0 0 0 20px rgba(212,255,51,0); }
          100% { box-shadow: 0 0 0 0 rgba(212,255,51,0); }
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
