'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  /** Custom behavior for step-based flows or destinations without a route mapping. */
  onClick: () => void;
  /** Destination label; common labels navigate to a stable route rather than stale in-memory view state. */
  label?: string;
  to?: string;
  variant?: 'icon' | 'text' | 'floating';
  className?: string;
}

const destinationByLabel: Record<string, string> = {
  Home: '/',
  Login: '/login',
  Dashboard: '/dashboard',
};

export function BackButton({ onClick, label, to, variant = 'icon', className = '' }: BackButtonProps) {
  const router = useRouter();
  const destination = to ? destinationByLabel[to] : undefined;
  const handleClick = () => {
    if (destination) router.push(destination);
    else onClick();
  };

  const common = {
    type: 'button' as const,
    onClick: handleClick,
    title: to ? `Back to ${to}` : 'Go back',
    'aria-label': to ? `Back to ${to}` : 'Go back',
  };

  if (destination) {
    const linkClass = variant === 'text'
      ? `inline-flex items-center gap-1.5 text-sm text-blue-200/60 hover:text-blue-400 transition-colors group ${className}`
      : variant === 'floating'
        ? `fixed top-4 left-4 z-50 w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shadow-lg text-blue-200/70 hover:text-white hover:bg-white/10 ${className}`
        : `w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 text-blue-200/60 hover:text-white hover:bg-white/10 ${className}`;
    return (
      <Link href={destination} className={linkClass} title={`Back to ${to}`} aria-label={`Back to ${to}`}>
        <ArrowLeft className={`w-4 h-4 ${variant === 'text' ? 'transition-transform group-hover:-translate-x-0.5' : ''}`} />
        {variant === 'text' ? (label || 'Back') : null}
      </Link>
    );
  }

  if (variant === 'text') {
    return (
      <button
        {...common}
        className={`inline-flex items-center gap-1.5 text-sm transition-colors group ${className}`}
        style={{ color: 'rgba(191,219,254,0.50)' }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#60A5FA'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(191,219,254,0.50)'; }}
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        {label || 'Back'}
      </button>
    );
  }

  if (variant === 'floating') {
    return (
      <button
        {...common}
        className={`fixed top-4 left-4 z-50 w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shadow-lg ${className}`}
        style={{ backgroundColor: 'rgba(20,25,56,0.80)', borderColor: 'rgba(255,255,255,0.10)', color: 'rgba(191,219,254,0.60)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.10)';
          e.currentTarget.style.color = '#ffffff';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'rgba(20,25,56,0.80)';
          e.currentTarget.style.color = 'rgba(191,219,254,0.60)';
        }}
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      {...common}
      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${className}`}
      style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.10)', color: 'rgba(191,219,254,0.50)' }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.10)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.20)';
        e.currentTarget.style.color = '#ffffff';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.10)';
        e.currentTarget.style.color = 'rgba(191,219,254,0.50)';
      }}
    >
      <ArrowLeft className="w-4 h-4" />
    </button>
  );
}
