'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ThemedSelectOption<T extends string = string> {
  value: T;
  label: string;
}

interface ThemedSelectProps<T extends string = string> {
  id: string;
  labelId?: string;
  value: T;
  options: readonly ThemedSelectOption<T>[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
}

export function ThemedSelect<T extends string = string>({
  id,
  labelId,
  value,
  options,
  onChange,
  size = 'md',
  disabled = false,
  className = '',
}: ThemedSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const selectedOption = options[selectedIndex] ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleGlobalKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleGlobalKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [open]);

  const openMenu = (startIndex?: number) => {
    if (disabled) return;
    if (triggerRef.current && typeof window !== 'undefined') {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 240 && spaceAbove > spaceBelow);
    }
    const targetIdx = startIndex ?? selectedIndex;
    setHighlightedIndex(targetIdx);
    setOpen(true);
    window.requestAnimationFrame(() => {
      optionRefs.current[targetIdx]?.scrollIntoView({ block: 'nearest' });
    });
  };

  const selectOption = (nextValue: T) => {
    onChange(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu((selectedIndex + 1) % options.length);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu((selectedIndex - 1 + options.length) % options.length);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMenu(selectedIndex);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (highlightedIndex + 1) % options.length;
      setHighlightedIndex(next);
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (highlightedIndex - 1 + options.length) % options.length;
      setHighlightedIndex(next);
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
      optionRefs.current[0]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = options.length - 1;
      setHighlightedIndex(last);
      optionRefs.current[last]?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const active = options[highlightedIndex];
      if (active) {
        selectOption(active.value);
      }
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  const listboxId = `${id}-listbox`;
  const textSizeClass = size === 'sm' ? 'text-xs' : 'text-sm';
  const paddingClass = size === 'sm' ? 'px-3' : 'px-3.5';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-labelledby={labelId ? `${labelId} ${id}` : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`w-full min-h-[44px] ${paddingClass} py-2 rounded-xl border flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${textSizeClass} ${
          open
            ? 'bg-[#FFFFFF] border-[#0FA8A3] text-[#083532] ring-2 ring-[#0FA8A3]/20 dark:bg-[#1E2430] dark:border-[#5EEAD4]/75 dark:text-[#FFFFFF] dark:ring-[#5EEAD4]/20'
            : 'bg-[#FFFFFF] border-[#004B47]/22 text-[#083532] hover:border-[#0FA8A3]/70 hover:bg-[#F5FAF9] dark:bg-[#1A1F28] dark:border-white/14 dark:text-[#F4F4F5] dark:hover:border-[#5EEAD4]/45 dark:hover:bg-[#202632]'
        }`}
      >
        <span className="truncate font-medium">{selectedOption?.label ?? ''}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#004B47]/65 dark:text-[#A1A1AA] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#0FA8A3] dark:text-[#5EEAD4]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className={`absolute left-0 right-0 z-50 rounded-2xl border p-1.5 max-h-64 overflow-y-auto bg-[#FFFFFF] border-[#004B47]/16 shadow-[0_14px_34px_-10px_rgba(0,75,71,0.22)] dark:bg-[#141922] dark:border-white/12 dark:shadow-[0_18px_42px_-10px_rgba(0,0,0,0.78)] ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          <div className="space-y-0.5">
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => selectOption(opt.value)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${textSizeClass} ${
                    isSelected
                      ? 'bg-[#004B47] text-white font-medium dark:bg-[#0D3B38] dark:text-[#5EEAD4]'
                      : isHighlighted
                        ? 'bg-[#E6F3F1] text-[#083532] dark:bg-white/[0.08] dark:text-[#FFFFFF]'
                        : 'text-[#083532] hover:bg-[#E6F3F1] dark:text-[#D4D4D8] dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 shrink-0 text-white dark:text-[#5EEAD4]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
