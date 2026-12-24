import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  COMPLAINT_STATUS_CONFIG,
  type ComplaintAction,
  type ComplaintStatus,
} from '../../types/complaint';

interface ActionDropdownProps {
  actions: ComplaintAction[];
  allowedStatuses: ComplaintStatus[];
  ariaLabel: string;
  onSelect: (nextStatus: ComplaintStatus) => void;
}

export function ActionDropdown({
  actions,
  allowedStatuses,
  ariaLabel,
  onSelect,
}: ActionDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleScrollOrResize() {
      setIsOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  function handleToggle() {
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const menuWidth = 208;
      const estimatedMenuHeight = actions.length * 36 + 12;
      const left = Math.min(rect.left, window.innerWidth - menuWidth - 12);
      const openUpward =
        rect.bottom + estimatedMenuHeight + 12 > window.innerHeight &&
        rect.top - estimatedMenuHeight - 6 > 12;
      const top = openUpward
        ? rect.top - estimatedMenuHeight - 6
        : rect.bottom + 6;

      setMenuPos({
        top: Math.max(12, top),
        left: Math.max(12, left),
      });
    }
    setIsOpen((prev) => !prev);
  }

  return (
    <div className="inline-block">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={`inline-flex h-8 items-center gap-2 rounded-md border bg-white px-2.5 text-xs font-medium text-slate-900 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1449a8] ${
          isOpen
            ? 'border-[#1449a8] ring-2 ring-[#1449a8]/15'
            : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50'
        }`}
      >
        <span>Actions</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-52 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
        >
          {actions.map((action) => {
            const dotClass = COMPLAINT_STATUS_CONFIG[action.nextStatus].dotClass;
            const isDanger = action.variant === 'danger';
            const isAllowed = allowedStatuses.includes(action.nextStatus);

            return (
              <button
                key={action.nextStatus}
                type="button"
                role="menuitem"
                disabled={!isAllowed}
                onClick={() => {
                  if (!isAllowed) return;
                  onSelect(action.nextStatus);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1449a8] disabled:cursor-not-allowed disabled:opacity-40 ${
                  isDanger
                    ? 'text-red-700 hover:enabled:bg-red-50'
                    : 'text-slate-800 hover:enabled:bg-slate-100'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`}
                />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
