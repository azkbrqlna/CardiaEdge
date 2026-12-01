import React from 'react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-24 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl bg-[var(--mist)]/60 animate-pulse ${className}`}
    />
  );
}
