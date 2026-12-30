'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Text box with suggestions under it; any other text is allowed too.
 * Used instead of <datalist>, whose list some browsers draw in the wrong place.
 */
export function ComboInput({
  id,
  value,
  onChange,
  options,
  maxLength,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  maxLength?: number;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false);
  const [cursor, setCursor] = useState(-1);
  // Opening shows every choice, even when the box already has a value. Typing narrows the list.
  const text = value.trim().toLowerCase();
  const items = !open ? [] : typed && text ? options.filter((o) => o.toLowerCase().includes(text)) : options;

  const show = () => {
    setOpen(true);
    setTyped(false);
    setCursor(options.indexOf(value));
  };
  const close = () => {
    setOpen(false);
    setCursor(-1);
  };
  const pick = (option: string) => {
    onChange(option);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) show();
      else setCursor((c) => Math.min(c + 1, items.length - 1));
    } else if (e.key === 'ArrowUp' && open) {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, -1));
    } else if (e.key === 'Enter' && items[cursor]) {
      e.preventDefault(); // pick, don't submit the form
      pick(items[cursor]);
    } else if (e.key === 'Escape' && items.length) {
      e.nativeEvent.stopImmediatePropagation(); // close the list, not the window around it
      close();
    }
  };

  return (
    <div className="relative">
      <input
        id={id}
        className="input pr-8"
        role="combobox"
        aria-expanded={items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={items[cursor] ? `${listId}-${cursor}` : undefined}
        autoComplete="off"
        value={value}
        maxLength={maxLength}
        onChange={(e) => {
          onChange(e.target.value);
          setTyped(true);
          setCursor(-1);
          setOpen(true);
        }}
        onClick={() => (open ? close() : show())}
        onBlur={close}
        onKeyDown={onKeyDown}
      />
      <ChevronDown size={16} aria-hidden className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted" />
      {items.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          // Keeps focus in the box, so the list stays open while it is scrolled or clicked
          onMouseDown={(e) => e.preventDefault()}
          className="absolute left-0 top-full z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-line bg-white py-1 shadow-lg"
        >
          {items.map((option, i) => (
            <li
              key={option}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === cursor}
              ref={(el) => {
                if (i === cursor) el?.scrollIntoView({ block: 'nearest' });
              }}
              onClick={() => pick(option)}
              className={cn('cursor-pointer break-words px-3 py-2 text-sm hover:bg-brand-50', i === cursor && 'bg-brand-100')}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
