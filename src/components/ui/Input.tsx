import React from 'react';

export function Input({ style, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      style={{
        padding: '0.75rem 1rem',
        borderRadius: '8px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid var(--glass-border)',
        color: 'var(--text-primary)',
        width: '100%',
        outline: 'none',
        transition: 'border-color 0.2s',
        ...style
      }}
      {...props}
    />
  );
}
