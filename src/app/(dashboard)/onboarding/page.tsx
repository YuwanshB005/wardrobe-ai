'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Sparkles, Loader2, Check } from 'lucide-react';

interface QuestionOption {
  value: string;
  label: string;
}

interface Question {
  key: string;
  title: string;
  subtitle: string;
  multiSelect?: boolean;
  options: QuestionOption[];
}

const QUESTIONS: Question[] = [
  {
    key: 'gender',
    title: 'How do you identify?',
    subtitle: 'This helps us tailor outfit structures and silhouettes for you.',
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'non_binary', label: 'Non-binary' },
      { value: 'no_preference', label: 'Prefer not to say' },
    ],
  },
  {
    key: 'ageRange',
    title: 'What\'s your age range?',
    subtitle: 'We\'ll recommend age-appropriate styles that feel right.',
    options: [
      { value: '18-24', label: '18–24' },
      { value: '25-34', label: '25–34' },
      { value: '35-44', label: '35–44' },
      { value: '45-54', label: '45–54' },
      { value: '55+', label: '55+' },
      { value: 'no_preference', label: 'Prefer not to say' },
    ],
  },
  {
    key: 'bodyType',
    title: 'How would you describe your body type?',
    subtitle: 'Better fit & layering recommendations, every time.',
    options: [
      { value: 'slim', label: 'Slim' },
      { value: 'athletic', label: 'Athletic' },
      { value: 'average', label: 'Average' },
      { value: 'curvy', label: 'Curvy' },
      { value: 'plus_size', label: 'Plus-size' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'styleArchetype',
    title: 'What\'s your go-to style?',
    subtitle: 'Pick the aesthetic that feels most \"you\".',
    options: [
      { value: 'minimalist', label: 'Minimalist' },
      { value: 'streetwear', label: 'Streetwear' },
      { value: 'classic', label: 'Classic' },
      { value: 'bohemian', label: 'Bohemian' },
      { value: 'edgy', label: 'Edgy' },
      { value: 'sporty', label: 'Sporty' },
      { value: 'elegant', label: 'Elegant' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'colorPalette',
    title: 'Favorite color palette?',
    subtitle: 'The AI will prioritize color harmony based on your taste.',
    options: [
      { value: 'neutrals', label: 'Neutrals' },
      { value: 'earth_tones', label: 'Earth Tones' },
      { value: 'pastels', label: 'Pastels' },
      { value: 'bold_bright', label: 'Bold & Bright' },
      { value: 'monochrome', label: 'Monochrome' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'preferredFit',
    title: 'What fit do you prefer?',
    subtitle: 'This affects how the AI pairs items together.',
    options: [
      { value: 'slim_fitted', label: 'Slim / Fitted' },
      { value: 'regular', label: 'Regular' },
      { value: 'oversized', label: 'Oversized / Relaxed' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'fashionPriority',
    title: 'What matters most to you?',
    subtitle: 'We\'ll weight recommendations accordingly.',
    options: [
      { value: 'comfort', label: 'Comfort' },
      { value: 'aesthetics', label: 'Aesthetics' },
      { value: 'versatility', label: 'Versatility' },
      { value: 'trendiness', label: 'Trendiness' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'typicalOccasions',
    title: 'Your typical occasions?',
    subtitle: 'Select all that apply — helps us understand your lifestyle.',
    multiSelect: true,
    options: [
      { value: 'casual', label: 'Casual Everyday' },
      { value: 'office', label: 'Office / Work' },
      { value: 'night_out', label: 'Night Out' },
      { value: 'active', label: 'Active / Sports' },
      { value: 'formal', label: 'Formal Events' },
      { value: 'travel', label: 'Travel' },
      { value: 'nothing', label: 'No Preference' },
    ],
  },
  {
    key: 'climate',
    title: 'What\'s your climate like?',
    subtitle: 'Affects layering, fabric choices, and seasonal styling.',
    options: [
      { value: 'hot_humid', label: 'Hot & Humid' },
      { value: 'warm', label: 'Warm' },
      { value: 'temperate', label: 'Temperate' },
      { value: 'cold', label: 'Cold' },
      { value: 'varies', label: 'Varies Seasonally' },
      { value: 'no_preference', label: 'No Preference' },
    ],
  },
  {
    key: 'avoidList',
    title: 'Anything you want to avoid?',
    subtitle: 'The AI will never recommend these. Select all that apply.',
    multiSelect: true,
    options: [
      { value: 'crop_tops', label: 'Crop Tops' },
      { value: 'shorts', label: 'Shorts' },
      { value: 'bright_colors', label: 'Bright Colors' },
      { value: 'patterns', label: 'Patterns' },
      { value: 'tight_fits', label: 'Tight Fits' },
      { value: 'nothing', label: 'Nothing — I\'m open!' },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [saving, setSaving] = useState(false);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

  const currentQ = QUESTIONS[step];
  const totalSteps = QUESTIONS.length;
  const progress = ((step + 1) / totalSteps) * 100;

  const currentAnswer = answers[currentQ.key];
  const hasAnswer = currentQ.multiSelect
    ? Array.isArray(currentAnswer) && currentAnswer.length > 0
    : !!currentAnswer;

  const handleSelect = (value: string) => {
    if (currentQ.multiSelect) {
      const current = (answers[currentQ.key] as string[]) || [];
      // If user clicks "Nothing — I'm open!", deselect everything else
      if (value === 'nothing') {
        setAnswers({ ...answers, [currentQ.key]: ['nothing'] });
        return;
      }
      // If selecting something else, remove "nothing"
      const filtered = current.filter(v => v !== 'nothing');
      if (filtered.includes(value)) {
        setAnswers({ ...answers, [currentQ.key]: filtered.filter(v => v !== value) });
      } else {
        setAnswers({ ...answers, [currentQ.key]: [...filtered, value] });
      }
    } else {
      setAnswers({ ...answers, [currentQ.key]: value });
      // Auto-advance on single-select after a brief delay
      if (step < totalSteps - 1) {
        setTimeout(() => {
          setDirection(1);
          setStep(step + 1);
        }, 300);
      }
    }
  };

  const isSelected = (value: string) => {
    if (currentQ.multiSelect) {
      return Array.isArray(currentAnswer) && currentAnswer.includes(value);
    }
    return currentAnswer === value;
  };

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setDirection(1);
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    }
  };

  const handleFinish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ styleProfile: answers }),
      });
      if (!res.ok) throw new Error('Failed to save profile');
      router.push('/closet');
      router.refresh();
    } catch (err) {
      console.error(err);
      alert('Failed to save your style profile. Please try again.');
      setSaving(false);
    }
  };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
  };

  const isLastStep = step === totalSteps - 1;

  return (
    <main style={{
      position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden',
      background: 'var(--bg-primary)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    }}>

      {/* Progress Bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '4px',
        background: 'rgba(0,0,0,0.05)', zIndex: 100,
      }}>
        <motion.div
          style={{ height: '100%', background: 'var(--text-primary)', borderRadius: '0 4px 4px 0' }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Step Counter */}
      <div style={{
        position: 'fixed', top: '2rem', right: '3rem', zIndex: 100,
        fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)',
        letterSpacing: '0.05em',
      }}>
        {step + 1} / {totalSteps}
      </div>

      {/* Back Button */}
      {step > 0 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handleBack}
          style={{
            position: 'fixed', top: '2rem', left: '3rem', zIndex: 100,
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.8)', borderRadius: '999px',
            padding: '0.75rem 1.5rem', cursor: 'pointer', fontSize: '0.9rem',
            fontWeight: 600, color: 'var(--text-primary)', transition: 'all 0.2s',
          }}
        >
          <ChevronLeft size={18} /> Back
        </motion.button>
      )}

      {/* Question Content */}
      <div style={{ width: '100%', maxWidth: '800px', padding: '0 2rem', position: 'relative' }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
          >
            {/* Question Header */}
            <h1 style={{
              fontFamily: 'var(--font-heading)', fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 400, color: 'var(--text-primary)', letterSpacing: '-0.02em',
              lineHeight: 1.1, marginBottom: '1rem',
            }}>
              {currentQ.title}
            </h1>
            <p style={{
              color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 400,
              maxWidth: '500px', lineHeight: 1.5, marginBottom: '3rem',
            }}>
              {currentQ.subtitle}
            </p>

            {/* Options Grid */}
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: '1rem',
              justifyContent: 'center', maxWidth: '800px',
            }}>
              {currentQ.options.map((option) => {
                const selected = isSelected(option.value);
                
                return (
                  <motion.button
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '1rem 1.75rem', borderRadius: '16px',
                      fontSize: '1rem', fontWeight: 500, cursor: 'pointer',
                      transition: 'all 0.2s',
                      background: selected ? 'var(--text-primary)' : 'rgba(255,255,255,0.7)',
                      color: selected ? '#ffffff' : 'var(--text-primary)',
                      border: selected ? '1px solid var(--text-primary)' : '1px solid var(--glass-border)',
                      backdropFilter: 'blur(10px)',
                      boxShadow: selected ? '0 4px 15px rgba(0,0,0,0.1)' : 'none',
                    }}
                  >
                    {option.label}
                    {selected && currentQ.multiSelect && (
                      <Check size={18} style={{ marginLeft: '0.25rem' }} />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Multi-select hint */}
            {currentQ.multiSelect && (
              <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Select all that apply
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Action Bar */}
      <div style={{
        position: 'fixed', bottom: '2.5rem', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: '1rem', zIndex: 100,
      }}>
        {(currentQ.multiSelect || isLastStep) && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: hasAnswer ? 1 : 0.4, y: 0 }}
            onClick={isLastStep ? handleFinish : handleNext}
            disabled={!hasAnswer || saving}
            className="btn"
            style={{
              background: 'var(--text-primary)',
              color: '#ffffff',
              padding: '1rem 2.5rem', borderRadius: '999px', fontWeight: 500,
              fontSize: '1rem', border: 'none', cursor: hasAnswer ? 'pointer' : 'not-allowed',
              boxShadow: isLastStep ? '0 4px 20px rgba(0,0,0,0.15)' : '0 4px 15px rgba(0,0,0,0.1)',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}
          >
            {saving ? (
              <Loader2 size={22} className="animate-spin" />
            ) : isLastStep ? (
              <><Sparkles size={22} /> Complete Setup</>
            ) : (
              <>Continue <ChevronRight size={20} /></>
            )}
          </motion.button>
        )}
      </div>
    </main>
  );
}
