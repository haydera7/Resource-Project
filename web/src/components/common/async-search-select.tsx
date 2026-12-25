'use client';

import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';

export interface AsyncSelectOption {
  value: string;
  label: string;
  subtitle?: string;
}

export interface AsyncSearchSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: AsyncSelectOption[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onSearchChange?: (search: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  clearable?: boolean;
  selectedLabel?: string;
  ariaLabel?: string;
}

export function AsyncSearchSelect({
  value,
  onChange,
  options,
  isLoading = false,
  isError = false,
  onRetry,
  onSearchChange,
  placeholder = 'Select an option...',
  emptyMessage = 'No matching results',
  disabled = false,
  clearable = true,
  selectedLabel,
  ariaLabel,
}: AsyncSearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 250);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onSearchChange?.(debouncedSearch);
  }, [debouncedSearch, onSearchChange]);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const currentOption = options.find((opt) => opt.value === value);
  const displayLabel = currentOption?.label ?? selectedLabel;

  const filteredOptions = onSearchChange
    ? options
    : options.filter((opt) =>
        opt.label.toLowerCase().includes(searchInput.trim().toLowerCase()),
      );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={cn(
          'flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1.5 text-sm shadow-xs transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <span
          className={cn(
            'truncate',
            !displayLabel && 'text-muted-foreground',
          )}
        >
          {displayLabel || placeholder}
        </span>
        <span className="flex items-center gap-1">
          {clearable && value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-1.5 shadow-md">
          <div className="relative mb-1.5">
            <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search..."
              autoFocus
              className="flex h-8 w-full rounded-sm border border-input bg-background py-1 pr-2 pl-8 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <div className="max-h-52 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-4 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Loading...</span>
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center gap-1.5 py-4 text-center text-xs text-destructive">
                <span>Failed to load options</span>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="font-medium underline"
                  >
                    Retry
                  </button>
                )}
              </div>
            ) : filteredOptions.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                {emptyMessage}
              </p>
            ) : (
              filteredOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm hover:bg-accent',
                      isSelected && 'bg-accent font-medium',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{option.label}</p>
                      {option.subtitle && (
                        <p className="truncate text-xs text-muted-foreground">
                          {option.subtitle}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="ml-2 h-4 w-4 shrink-0 text-primary" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
