'use client';

import dynamic from 'next/dynamic';

const HomeScene3D = dynamic(
  () => import('@/components/ui/HomeScene3D').then(mod => ({ default: mod.HomeScene3D })),
  { ssr: false, loading: () => <div style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", zIndex: 0, background: "linear-gradient(to bottom, var(--bg-primary), #EAEAEE)" }} /> }
);

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HomeScene3D />
      {children}
    </>
  );
}
