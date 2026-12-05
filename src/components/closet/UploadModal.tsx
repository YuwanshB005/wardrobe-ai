'use client';

import React, { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, Check, ChevronDown } from 'lucide-react';

interface AITags {
  category: string;
  subcategory: string;
  colors: string[];
  formality: string;
  confidenceScore: number;
}

type UploadState = 'idle' | 'uploading' | 'review' | 'saving' | 'saved';

const CATEGORIES = ['top', 'bottom', 'footwear', 'outerwear', 'accessory', 'one_piece'];
const FORMALITIES = ['casual', 'smart_casual', 'business', 'formal', 'athletic'];

export function UploadModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [state, setState] = useState<UploadState>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [tags, setTags] = useState<AITags>({
    category: 'top',
    subcategory: '',
    colors: [],
    formality: 'casual',
    confidenceScore: 0,
  });
  const [colorInput, setColorInput] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setState('uploading');
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');

      const data = await res.json();
      setImageUrl(data.imageUrl);
      setTags(data.tags);
      setColorInput((data.tags.colors || []).join(', '));
      setState('review');
    } catch (err) {
      console.error(err);
      setError('Failed to process image. Please try again.');
      setState('idle');
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleSave = async () => {
    setState('saving');
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl,
          category: tags.category,
          subcategory: tags.subcategory,
          colors: colorInput.split(',').map(c => c.trim()).filter(Boolean),
          formality: tags.formality,
          confidenceScore: tags.confidenceScore,
        }),
      });

      if (!res.ok) throw new Error('Save failed');
      setState('saved');
      setTimeout(() => {
        onSaved();
        onClose();
      }, 1200);
    } catch (err) {
      console.error(err);
      setError('Failed to save item. Please try again.');
      setState('review');
    }
  };

  const selectStyle: React.CSSProperties = {
    width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--bg-white)', border: '1.5px solid rgba(0,0,0,0.1)',
    color: 'var(--text-primary)', outline: 'none', appearance: 'none', fontSize: '0.95rem',
    fontFamily: "'Manrope', sans-serif",
  };
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--bg-white)', border: '1.5px solid rgba(0,0,0,0.1)',
    color: 'var(--text-primary)', outline: 'none', fontSize: '0.95rem',
    fontFamily: "'Manrope', sans-serif",
  };
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)',
    marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em',
  };

  return (
    <div className="animate-fade-in" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
      <div className="card no-hover" style={{ width: '100%', maxWidth: '620px', margin: '1rem', padding: '2rem', display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 400, fontFamily: "'DM Serif Display', serif", color: 'var(--text-primary)' }}>
            {state === 'idle' && 'Upload Clothing'}
            {state === 'uploading' && 'Analyzing with AI...'}
            {state === 'review' && '1-Click Review'}
            {state === 'saving' && 'Saving...'}
            {state === 'saved' && 'Saved!'}
          </h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.3rem', borderRadius: '50%', transition: 'color 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            <X size={20} />
          </button>
        </div>

        {error && <p style={{ color: '#dc2626', backgroundColor: 'rgba(239,68,68,0.06)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.9rem', border: '1px solid rgba(239,68,68,0.15)' }}>{error}</p>}

        {/* IDLE */}
        {state === 'idle' && (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            style={{ border: '2px dashed rgba(0,0,0,0.12)', borderRadius: 'var(--radius-md)', padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: 'var(--bg-white)', transition: 'border-color 0.2s' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-lavender)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(0,0,0,0.12)'; }}
          >
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--bg-lavender)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Upload size={28} color="#A891EA" />
            </div>
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
              Drag & drop an image here, or <span style={{ color: 'var(--accent-lavender)', fontWeight: 700 }}>browse</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
            />
          </div>
        )}

        {/* UPLOADING */}
        {state === 'uploading' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem' }}>
            <Loader2 size={48} color="var(--accent-lavender)" className="animate-spin" />
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Removing background & extracting tags...</p>
          </div>
        )}

        {/* REVIEW */}
        {state === 'review' && (
          <div className="animate-fade-in" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
            <div style={{ flex: 1, backgroundColor: 'var(--bg-white)', border: '1px solid var(--card-border)', borderRadius: 'var(--radius-md)', padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img src={imageUrl || preview || ''} alt="Uploaded item" style={{ width: '100%', height: '260px', objectFit: 'contain', borderRadius: 'var(--radius-sm)' }} />
              <div className="pill pill-lavender" style={{ marginTop: '1rem' }}>
                ✨ AI Confidence: <strong style={{ marginLeft: '0.2rem' }}>{Math.round(tags.confidenceScore * 100)}%</strong>
              </div>
            </div>

            <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Category</label>
                <div style={{ position: 'relative' }}>
                  <select value={tags.category} onChange={(e) => setTags({ ...tags, category: e.target.value })} style={selectStyle}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                  </select>
                  <ChevronDown size={16} color="var(--text-muted)" style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Subcategory</label>
                <input value={tags.subcategory} onChange={(e) => setTags({ ...tags, subcategory: e.target.value })} style={inputStyle} placeholder="e.g. hoodie, jeans, sneakers" />
              </div>

              <div>
                <label style={labelStyle}>Colors</label>
                <input value={colorInput} onChange={(e) => setColorInput(e.target.value)} style={inputStyle} placeholder="e.g. navy, white" />
              </div>

              <div>
                <label style={labelStyle}>Formality</label>
                <div style={{ position: 'relative' }}>
                  <select value={tags.formality} onChange={(e) => setTags({ ...tags, formality: e.target.value })} style={selectStyle}>
                    {FORMALITIES.map(f => <option key={f} value={f}>{f.replace('_', ' ')}</option>)}
                  </select>
                  <ChevronDown size={16} color="var(--text-muted)" style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
              </div>

              <button onClick={handleSave} className="btn btn-lime" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Check size={18} /> Save to Closet
              </button>
            </div>
          </div>
        )}

        {/* SAVING */}
        {state === 'saving' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem' }}>
            <Loader2 size={48} color="var(--accent-lavender)" className="animate-spin" />
            <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Saving to your closet...</p>
          </div>
        )}

        {/* SAVED */}
        {state === 'saved' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--accent-lime)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check size={36} color="var(--accent-dark)" />
            </div>
            <p style={{ marginTop: '1.5rem', color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.25rem' }}>Item saved successfully!</p>
          </div>
        )}
      </div>
    </div>
  );
}