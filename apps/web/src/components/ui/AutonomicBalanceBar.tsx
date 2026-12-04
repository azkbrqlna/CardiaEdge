import React from 'react';

interface AutonomicBalanceBarProps {
  sympatheticPct: number;
  parasympatheticPct: number;
}

export function AutonomicBalanceBar({
  sympatheticPct,
  parasympatheticPct,
}: AutonomicBalanceBarProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-medium">
        <span>Simpatetik (Gas) {sympatheticPct}%</span>
        <span>Parasimpatetik (Rem) {parasympatheticPct}%</span>
      </div>
      <div className="h-3 rounded-full bg-[var(--mist)] overflow-hidden flex">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-500"
          style={{ width: `${sympatheticPct}%` }}
        />
        <div
          className="h-full bg-[var(--primary)] transition-all duration-500"
          style={{ width: `${parasympatheticPct}%` }}
        />
      </div>
    </div>
  );
}
