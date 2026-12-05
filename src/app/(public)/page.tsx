import Link from 'next/link';
import { Shirt, Sparkles, Scissors } from 'lucide-react';
import { ScrollReveal, HoverCard } from '@/components/ui/ScrollReveal';

export default function Home() {
  return (
    <main style={{ backgroundColor: 'transparent', overflow: 'hidden', position: 'relative' }}>
      
      {/* ===== HERO SECTION ===== */}
      <section style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        textAlign: 'center', 
        padding: '6rem 2rem 4rem', 
        position: 'relative',
        zIndex: 1 
      }}>
        
        <div style={{ maxWidth: '900px', zIndex: 10, position: 'relative', pointerEvents: 'none' }}>
          <ScrollReveal delay={0.2}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(10px)', padding: '0.5rem 1rem', borderRadius: '999px', marginBottom: '2rem', border: '1px solid rgba(255,255,255,0.8)' }}>
              <Sparkles size={16} color="var(--accent-lavender)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>THE FUTURE OF FASHION IS HERE</span>
            </div>
          </ScrollReveal>
          
          <ScrollReveal delay={0.4}>
            <h1 style={{ 
              fontFamily: 'var(--font-heading)', 
              fontSize: 'clamp(5rem, 11vw, 8.5rem)', 
              fontWeight: 600, 
              lineHeight: 1.05, 
              letterSpacing: '-0.02em', 
              marginBottom: '2rem', 
              color: 'var(--text-primary)',
              textShadow: '0 4px 30px rgba(255,255,255,0.9)'
            }}>
              Curate <span style={{ fontFamily: 'var(--font-montserrat)', fontWeight: 400, fontStyle: 'italic', opacity: 0.9 }}>your</span> essence
            </h1>
          </ScrollReveal>
          
          <ScrollReveal delay={0.6}>
            <p style={{ 
              fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)', 
              color: 'var(--text-secondary)', 
              maxWidth: '600px', 
              margin: '0 auto 3.5rem', 
              lineHeight: 1.6, 
              fontWeight: 400,
              background: 'rgba(255,255,255,0.4)',
              padding: '1.5rem',
              borderRadius: '24px',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.5)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.03)'
            }}>
              Digitize your closet in seconds. Style outfits with Multimodal AI. Discover what to wear — effortlessly.
            </p>
          </ScrollReveal>
          
          <ScrollReveal delay={0.8}>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', pointerEvents: 'auto' }}>
              <Link href="/closet" className="btn" style={{ 
                background: 'rgba(212,255,51,0.9)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.5)', color: 'var(--accent-dark)', padding: '1.1rem 2.8rem', borderRadius: '999px', fontWeight: 600, fontSize: '1.05rem', textDecoration: 'none', transition: 'all 0.3s', boxShadow: '0 10px 30px rgba(212,255,51,0.2)' 
              }}>
                Enter Closet
              </Link>
              <Link href="/stylist" className="btn" style={{ 
                background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.8)', color: 'var(--text-primary)', padding: '1.1rem 2.8rem', borderRadius: '999px', fontWeight: 600, fontSize: '1.05rem', textDecoration: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', transition: 'all 0.3s' 
              }}>
                Meet AI Stylist
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* ===== EDITORIAL SCROLL SECTION ===== */}
      <section style={{ minHeight: '150vh', position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
        {/* We use extra height here to let the user scroll and experience the 3D fly-through */}

      </section>

      {/* ===== BENTO GRID FEATURES (GLASSMORPHISM) ===== */}
      <section style={{ padding: '8rem 2rem', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

          <ScrollReveal>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(3.5rem, 6vw, 5rem)', textAlign: 'center', marginBottom: '5rem', color: 'var(--text-primary)', textShadow: '0 4px 20px rgba(255,255,255,0.8)' }}>
              The Anatomy of Style
            </h2>
          </ScrollReveal>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem' }}>
            
            {/* Feature Card 1 */}
            <ScrollReveal delay={0.1}>
              <HoverCard style={{ background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.8)', padding: '4rem 3rem', borderRadius: '40px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(168, 145, 234, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '3rem' }}>
                  <Shirt size={36} color="var(--accent-lavender)" />
                </div>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 600, marginBottom: '1.2rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Digitize</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.15rem', fontWeight: 500 }}>
                  Upload your garments. Our Vision AI instantly removes backgrounds, detects fabrics, colors, and cuts with surgical precision.
                </p>
              </HoverCard>
            </ScrollReveal>

            {/* Feature Card 2 */}
            <ScrollReveal delay={0.2}>
              <HoverCard style={{ background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.9)', padding: '4rem 3rem', borderRadius: '40px', boxShadow: '0 30px 60px rgba(212,255,51,0.1)', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '-50%', right: '-50%', width: '100%', height: '100%', background: 'radial-gradient(circle, rgba(212,255,51,0.3) 0%, transparent 70%)', pointerEvents: 'none' }} />
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(212,255,51,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '3rem', zIndex: 1 }}>
                  <Sparkles size={36} color="var(--accent-dark)" />
                </div>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 600, marginBottom: '1.2rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', zIndex: 1 }}>Style</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.15rem', fontWeight: 500, zIndex: 1 }}>
                  Input your occasion, local weather, and desired aesthetic. The Generative AI orchestrates perfect ensembles tailored to you.
                </p>
              </HoverCard>
            </ScrollReveal>

            {/* Feature Card 3 */}
            <ScrollReveal delay={0.3}>
              <HoverCard style={{ background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.8)', padding: '4rem 3rem', borderRadius: '40px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(168, 145, 234, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '3rem' }}>
                  <Scissors size={36} color="var(--accent-lavender)" />
                </div>
                <h3 style={{ fontSize: '2.5rem', fontWeight: 600, marginBottom: '1.2rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>Create</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, fontSize: '1.15rem', fontWeight: 500 }}>
                  A limitless WebGL dressing canvas. Drag, layer, and manipulate your digital wardrobe to craft your ultimate lookbook.
                </p>
              </HoverCard>
            </ScrollReveal>

          </div>
        </div>
      </section>

      {/* ===== BOTTOM CTA ===== */}
      <section style={{ padding: '12rem 2rem 8rem', textAlign: 'center', position: 'relative', overflow: 'hidden', zIndex: 1 }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', zIndex: 1, background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(30px)', padding: '6rem 4rem', borderRadius: '48px', border: '1px solid rgba(255,255,255,0.8)', boxShadow: '0 30px 80px rgba(0,0,0,0.05)' }}>
          <ScrollReveal>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(3rem, 6vw, 5.5rem)', fontWeight: 600, marginBottom: '2rem', color: 'var(--text-primary)', lineHeight: 1 }}>
              Ready to <span style={{ fontStyle: 'italic', color: 'var(--accent-lavender)' }}>elevate</span>?
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '3.5rem', lineHeight: 1.7, fontSize: '1.35rem', fontWeight: 500 }}>
              Join the future of fashion. AI-powered styling, right in your pocket.
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.4}>
            <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/closet" className="btn" style={{ background: '#000000', color: '#ffffff', padding: '1.2rem 3.5rem', borderRadius: '999px', fontWeight: 600, fontSize: '1.15rem', textDecoration: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                Start Digitizing
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </main>
  );
}
