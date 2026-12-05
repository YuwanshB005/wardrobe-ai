import React from 'react';

export function Button({ children, style, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button 
      style={{
        padding: '0.75rem 1.5rem',
        borderRadius: '8px',
        backgroundColor: 'var(--accent-color)',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 600,
        transition: 'background-color 0.2s',
        ...style
      }} 
      {...props}
    >
      {children}
    </button>
  );
}
