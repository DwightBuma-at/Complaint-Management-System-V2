import { Check, ChevronDown, Search, X } from 'lucide-react';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import barangaysData from '../../data/davao-city-barangays.json';

export interface DavaoBarangay {
  id: number;
  value: string;
  name: string;
  district: string;
  legislativeDistrict: number;
}

export const DAVAO_CITY_BARANGAYS: DavaoBarangay[] = barangaysData;

export function findBarangayByValue(value: string): DavaoBarangay | undefined {
  return DAVAO_CITY_BARANGAYS.find((b) => b.value === value);
}

function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

interface BarangaySelectProps {
  id?: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string, barangay: DavaoBarangay | null) => void;
  required?: boolean;
  error?: string;
  activatedValues?: Set<string>;
}

export function BarangaySelect({
  id,
  label = 'Barangay',
  placeholder = 'Select barangay',
  value,
  onChange,
  required = false,
  error,
  activatedValues,
}: BarangaySelectProps) {
  const generatedId = useId();
  const inputId = id ?? `barangay-select-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const errorId = `${inputId}-error`;

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [listMaxHeight, setListMaxHeight] = useState(256);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedBarangay = useMemo(
    () => findBarangayByValue(value) ?? null,
    [value]
  );

  // Filter and group by district while preserving exact file order
  const { groups, flatOptions } = useMemo(() => {
    const normalizedQuery = normalizeSearch(query);
    const filtered = normalizedQuery
      ? DAVAO_CITY_BARANGAYS.filter(
          (item) =>
            normalizeSearch(item.name).includes(normalizedQuery) ||
            normalizeSearch(item.district).includes(normalizedQuery)
        )
      : DAVAO_CITY_BARANGAYS;

    const groupMap = new Map<string, DavaoBarangay[]>();
    for (const item of filtered) {
      const existing = groupMap.get(item.district);
      if (existing) {
        existing.push(item);
      } else {
        groupMap.set(item.district, [item]);
      }
    }

    const grouped = Array.from(groupMap.entries()).map(([district, items]) => ({
      district,
      items,
    }));

    return { groups: grouped, flatOptions: filtered };
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    window.setTimeout(() => searchInputRef.current?.focus(), 0);

    function updateHeight() {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Leave room for the search box (~49px) and bottom breathing room (24px)
      const available = window.innerHeight - rect.bottom - 76;
      setListMaxHeight(Math.max(120, Math.min(280, available)));
    }

    updateHeight();

    function handleClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', updateHeight);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', updateHeight);
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const el = optionRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  function handleSelect(item: DavaoBarangay) {
    onChange(item.value, item);
    setIsOpen(false);
    setQuery('');
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!isOpen) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown'
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      setQuery('');
      return;
    }

    if (flatOptions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatOptions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + flatOptions.length) % flatOptions.length
      );
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(flatOptions.length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = flatOptions[activeIndex];
      if (target) handleSelect(target);
    }
  }

  let runningIndex = -1;

  return (
    <div ref={containerRef} className="relative space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-xs font-medium text-slate-700"
      >
        {label}
        {required && <span className="ms-0.5 text-[#1449a8]">*</span>}
      </label>

      <button
        id={inputId}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-white px-3 text-left text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] ${
          error ? 'border-red-400' : 'border-slate-300'
        }`}
      >
        <span
          className={`truncate ${
            selectedBarangay ? 'text-slate-950' : 'text-slate-400'
          }`}
        >
          {selectedBarangay ? selectedBarangay.name : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-200/80 p-2">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search barangay or district..."
                aria-label="Search barangay"
                aria-controls={listboxId}
                className="block h-8 w-full rounded-md border border-slate-200 bg-slate-50/70 ps-8 pe-7 text-xs text-slate-950 placeholder:text-slate-400 focus:border-[#1449a8] focus:bg-white focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute inset-y-0 end-1 inline-flex w-6 items-center justify-center text-slate-400 hover:text-slate-700"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div
            id={listboxId}
            role="listbox"
            aria-label={label}
            style={{ maxHeight: `${listMaxHeight}px` }}
            className="overflow-y-auto pb-1"
          >
            {groups.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-slate-500">
                No barangay found
              </p>
            ) : (
              groups.map((group) => (
                <div
                  key={group.district}
                  role="group"
                  aria-label={group.district}
                >
                  <div className="sticky top-0 z-10 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    {group.district}
                  </div>
                  {group.items.map((item) => {
                    runningIndex += 1;
                    const optionIdx = runningIndex;
                    const isSelected = item.value === value;
                    const isActive = optionIdx === activeIndex;
                    const isActivated = Boolean(
                      activatedValues?.has(item.value)
                    );

                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          optionRefs.current[optionIdx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setActiveIndex(optionIdx)}
                        onClick={() => handleSelect(item)}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition ${
                          isActive
                            ? 'bg-[#eef3fb] text-[#1449a8]'
                            : 'text-slate-800 hover:bg-slate-50'
                        } ${isSelected ? 'font-semibold' : 'font-normal'}`}
                      >
                        <span className="truncate">{item.name}</span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {isActivated && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                              />
                              Activated
                            </span>
                          )}
                          {isSelected && (
                            <Check
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-[#1449a8]"
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

