'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { User, Save, Check, Loader2, Mail, Calendar, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const ClosetScene3D = dynamic(
  () => import('@/components/closet/ClosetScene3D').then(mod => ({ default: mod.ClosetScene3D })),
  { ssr: false, loading: () => <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 0, background: "var(--bg-primary)" }} /> }
);

interface StyleProfile {
  gender?: string;
  ageRange?: string;
  bodyType?: string;
  styleArchetype?: string;
  colorPalette?: string;
  preferredFit?: string;
  fashionPriority?: string;
  typicalOccasions?: string[];
  climate?: string;
  avoidList?: string[];
}

const PROFILE_FIELDS: { key: keyof StyleProfile; label: string; emoji: string; options: { value: string; label: string }[]; multiSelect?: boolean }[] = [
  {
    key: 'gender', label: 'Gender', emoji: '👤',
    options: [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'non_binary', label: 'Non-binary' }],
  },
  {
    key: 'ageRange', label: 'Age Range', emoji: '📅',
    options: [{ value: '18-24', label: '18–24' }, { value: '25-34', label: '25–34' }, { value: '35-44', label: '35–44' }, { value: '45-54', label: '45–54' }, { value: '55+', label: '55+' }],
  },
  {
    key: 'bodyType', label: 'Body Type', emoji: '🪶',
    options: [{ value: 'slim', label: 'Slim' }, { value: 'athletic', label: 'Athletic' }, { value: 'average', label: 'Average' }, { value: 'curvy', label: 'Curvy' }, { value: 'plus_size', label: 'Plus-size' }],
  },
  {
    key: 'styleArchetype', label: 'Style', emoji: '🎨',
    options: [{ value: 'minimalist', label: 'Minimalist' }, { value: 'streetwear', label: 'Streetwear' }, { value: 'classic', label: 'Classic' }, { value: 'bohemian', label: 'Bohemian' }, { value: 'edgy', label: 'Edgy' }, { value: 'sporty', label: 'Sporty' }, { value: 'elegant', label: 'Elegant' }],
  },
  {
    key: 'colorPalette', label: 'Colors', emoji: '🎨',
    options: [{ value: 'neutrals', label: 'Neutrals' }, { value: 'earth_tones', label: 'Earth Tones' }, { value: 'pastels', label: 'Pastels' }, { value: 'bold_bright', label: 'Bold & Bright' }, { value: 'monochrome', label: 'Monochrome' }, { value: 'no_preference', label: 'No Preference' }],
  },
  {
    key: 'preferredFit', label: 'Fit', emoji: '👕',
    options: [{ value: 'slim_fitted', label: 'Slim / Fitted' }, { value: 'regular', label: 'Regular' }, { value: 'oversized', label: 'Oversized' }],
  },
  {
    key: 'fashionPriority', label: 'Priority', emoji: '⭐',
    options: [{ value: 'comfort', label: 'Comfort' }, { value: 'aesthetics', label: 'Aesthetics' }, { value: 'versatility', label: 'Versatility' }, { value: 'trendiness', label: 'Trendiness' }],
  },
  {
    key: 'typicalOccasions', label: 'Occasions', emoji: '📍', multiSelect: true,
    options: [{ value: 'casual', label: 'Casual' }, { value: 'office', label: 'Office' }, { value: 'night_out', label: 'Night Out' }, { value: 'active', label: 'Active' }, { value: 'formal', label: 'Formal' }, { value: 'travel', label: 'Travel' }],
  },
  {
    key: 'climate', label: 'Climate', emoji: '🌡️',
    options: [{ value: 'hot_humid', label: 'Hot & Humid' }, { value: 'warm', label: 'Warm' }, { value: 'temperate', label: 'Temperate' }, { value: 'cold', label: 'Cold' }, { value: 'varies', label: 'Varies Seasonally' }],
  },
  {
    key: 'avoidList', label: 'Avoid', emoji: '🚫', multiSelect: true,
    options: [{ value: 'crop_tops', label: 'Crop Tops' }, { value: 'shorts', label: 'Shorts' }, { value: 'bright_colors', label: 'Bright Colors' }, { value: 'patterns', label: 'Patterns' }, { value: 'tight_fits', label: 'Tight Fits' }, { value: 'nothing', label: 'Nothing' }],
  },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<{ name: string; email: string; createdAt: string; styleProfile: StyleProfile | null } | null>(null);
  const [editedProfile, setEditedProfile] = useState<StyleProfile>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetch('/api/auth/profile')
      .then(res => res.json())
      .then(data => {
        setProfile(data);
        setEditedProfile(data.styleProfile || {});
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleOptionChange = (key: keyof StyleProfile, value: string, multiSelect?: boolean) => {
    setHasChanges(true);
    setSaved(false);
    if (multiSelect) {
      const current = (editedProfile[key] as string[]) || [];
      if (value === 'nothing') {
        setEditedProfile({ ...editedProfile, [key]: ['nothing'] });
      } else {
        const filtered = current.filter(v => v !== 'nothing');
        if (filtered.includes(value)) {
          setEditedProfile({ ...editedProfile, [key]: filtered.filter(v => v !== value) });
        } else {
          setEditedProfile({ ...editedProfile, [key]: [...filtered, value] });
        }
      }
    } else {
      setEditedProfile({ ...editedProfile, [key]: value });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ styleProfile: editedProfile }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setSaved(true);
      setHasChanges(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      <ClosetScene3D 
        selectedCategory="all" 
        modelType={editedProfile.gender === 'male' ? 'male' : 'female'} 
      />

      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none', display: 'flex' }}>

        {/* LEFT SIDE: User Info */}
        <div style={{
          width: '420px', padding: '60px 2.5rem 2rem', display: 'flex', flexDirection: 'column',
          pointerEvents: 'auto',
          background: 'linear-gradient(to right, rgba(249, 246, 240, 0.95) 0%, rgba(249, 246, 240, 0.8) 50%, transparent 100%)',
          overflowY: 'auto',
        }}>
          <div className="sidebar-scroll" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <header>
              <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '3rem', fontWeight: 400, color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: '0.5rem' }}>
                My Profile.
              </h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', fontWeight: 400, lineHeight: 1.4, marginBottom: '2rem' }}>
                Your style DNA. Edit anytime to refine AI recommendations.
              </p>
            </header>

            {!loading && profile && (
              <>
                {/* User Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(10px)',
                  border: '1px solid var(--glass-border)', padding: '1.5rem', borderRadius: '16px',
                }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--text-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                    <User size={24} color="#ffffff" />
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.6rem', fontWeight: 400, color: 'var(--text-primary)', marginBottom: '0.75rem' }}>
                    {profile.name}
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <Mail size={14} /> {profile.email}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      <Calendar size={14} /> Joined {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <button
                  onClick={handleSave}
                  disabled={!hasChanges || saving}
                  className="btn"
                  style={{
                    width: '100%', height: '52px', borderRadius: '12px', fontSize: '1rem', fontWeight: 500,
                    background: saved ? '#22c55e' : hasChanges ? 'var(--text-primary)' : 'rgba(0,0,0,0.05)',
                    color: saved ? '#fff' : hasChanges ? '#fff' : 'var(--text-muted)',
                    border: hasChanges ? 'none' : '1px solid rgba(0,0,0,0.1)', cursor: hasChanges ? 'pointer' : 'not-allowed',
                    transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  }}
                >
                  {saving ? <Loader2 size={20} className="animate-spin" /> :
                    saved ? <><Check size={20} /> Saved!</> :
                    <><Save size={20} /> Save Changes</>}
                </button>
              </>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: Editable Style Preferences */}
        <div className="sidebar-scroll" style={{ flex: 1, padding: '80px 4rem 4rem', pointerEvents: 'auto', overflowY: 'auto' }}>
          <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(10px)', borderRadius: '24px', border: '1px solid var(--glass-border)' }}>
                <Sparkles size={32} color="var(--text-muted)" />
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '1rem' }}>Loading profile...</p>
              </div>
            ) : (
              PROFILE_FIELDS.map((field, index) => {
                const currentValue = editedProfile[field.key];
                return (
                  <motion.div
                    key={field.key}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      background: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(20px)',
                      borderRadius: '16px', padding: '1.5rem 2rem',
                      border: '1px solid var(--glass-border)',
                    }}
                  >
                    <h3 style={{
                      fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      letterSpacing: '0.05em', color: 'var(--text-secondary)',
                      marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
                    }}>
                      <span>{field.emoji}</span> {field.label}
                      {field.multiSelect && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 400, textTransform: 'none', letterSpacing: '0' }}>(multi-select)</span>}
                    </h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                      {field.options.map(opt => {
                        const isActive = field.multiSelect
                          ? Array.isArray(currentValue) && currentValue.includes(opt.value)
                          : currentValue === opt.value;

                        return (
                          <button
                            key={opt.value}
                            onClick={() => handleOptionChange(field.key, opt.value, field.multiSelect)}
                            style={{
                              padding: '0.5rem 1rem', borderRadius: '8px',
                              fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer',
                              transition: 'all 0.2s',
                              background: isActive ? 'var(--text-primary)' : 'var(--bg-white)',
                              color: isActive ? '#ffffff' : 'var(--text-primary)',
                              border: isActive ? '1px solid var(--text-primary)' : '1px solid var(--glass-border)',
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .sidebar-scroll::-webkit-scrollbar { width: 4px; }
        .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
        .sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 4px; }
      `}} />
    </main>
  );
}
