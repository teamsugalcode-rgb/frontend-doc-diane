'use client';

import { useId, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebounced } from '@/hooks/use-debounced';
import { cn } from '@/lib/utils';

/**
 * Text box with a result list under it. Arrow keys + Enter pick a result, Escape closes the list.
 * The typed text stays usable on its own (new patient, custom medication) via `onEnterText`.
 */
export function SearchPicker<T extends { id: string }>({
  id,
  value,
  onChange,
  onPick,
  onEnterText,
  queryKey,
  search,
  renderItem,
  placeholder,
  required,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onPick: (item: T) => void;
  onEnterText?: (text: string) => void;
  queryKey: string;
  search: (text: string) => Promise<T[]>;
  renderItem: (item: T) => React.ReactNode;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const text = value.trim();
  const term = useDebounced(text);
  const { data } = useQuery({
    queryKey: [queryKey, 'picker', term],
    queryFn: () => search(term),
    enabled: open && term.length > 1,
    placeholderData: keepPreviousData,
  });
  const items = open && text.length > 1 ? (data ?? []) : [];
  // Results shown while a newer search is loading belong to older text: don't let Enter pick from them.
  const settled = term === text;

  const pick = (item: T) => {
    setOpen(false);
    setCursor(-1);
    onPick(item);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, items.length - 1));
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault(); // never submit the form from here
      if (cursor >= 0 && items[cursor] && settled) pick(items[cursor]);
      else if (cursor < 0 && text && onEnterText) {
        setOpen(false);
        onEnterText(text);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        className="input"
        role="combobox"
        aria-expanded={items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={cursor >= 0 ? `${listId}-${cursor}` : undefined}
        autoComplete="off"
        value={value}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          setCursor(-1);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {items.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-lg"
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === cursor}
              ref={(el) => {
                if (i === cursor) el?.scrollIntoView({ block: 'nearest' });
              }}
              // mousedown, not click: click would arrive after the blur has closed the list
              onMouseDown={(e) => {
                e.preventDefault();
                pick(item);
              }}
              className={cn('cursor-pointer px-3 py-2 text-sm hover:bg-brand-50', i === cursor && 'bg-brand-100')}
            >
              {renderItem(item)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
