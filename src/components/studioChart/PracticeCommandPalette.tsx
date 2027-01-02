import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search } from 'lucide-react';
import { useTranslation } from '../../i18n/TranslationProvider';
import type { PracticeCommandItem } from './types';

export interface PracticeCommandPaletteProps {
  commands: PracticeCommandItem[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const GROUP_ORDER: readonly PracticeCommandItem['group'][] = [
  'Backtest Replay',
  'Timeframes',
  'Drawing Tools',
  'Workspace',
];

export function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
}

function fuzzyScore(query: string, candidate: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const text = candidate.toLowerCase();
  const subIdx = text.indexOf(q);
  if (subIdx >= 0) return 100 - Math.min(50, subIdx);

  let qi = 0;
  let score = 0;
  let consecutive = 0;
  for (let i = 0; i < text.length && qi < q.length; i++) {
    if (text[i] === q[qi]) {
      qi += 1;
      consecutive += 1;
      score += 2 + consecutive;
    } else {
      consecutive = 0;
    }
  }
  return qi === q.length ? score : 0;
}

export const PracticeCommandPalette: React.FC<PracticeCommandPaletteProps> = ({
  commands,
  isOpen,
  onOpenChange,
}) => {
  const { t, locale } = useTranslation();
  const isUr = locale === 'ur';
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Capture-phase global shortcuts: Cmd/Ctrl+K, /, and top-priority Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onOpenChange(false);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        onOpenChange(!isOpen);
        return;
      }

      if (
        !isOpen &&
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isEditableEventTarget(e.target)
      ) {
        e.preventDefault();
        e.stopPropagation();
        onOpenChange(true);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen, onOpenChange]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim();
    const scored = commands
      .map((cmd) => {
        if (!q) return { cmd, score: 1 };
        const localizedLabel = t(cmd.label);
        const localizedGroup = t(cmd.group);
        const best = Math.max(
          fuzzyScore(q, localizedLabel),
          fuzzyScore(q, cmd.label),
          fuzzyScore(q, localizedGroup),
          fuzzyScore(q, cmd.group),
          ...(cmd.keywords ?? []).map((kw) => fuzzyScore(q, kw)),
        );
        return { cmd, score: best };
      })
      .filter((entry) => entry.score > 0);

    if (q) {
      scored.sort((a, b) => b.score - a.score);
    }

    const byGroup = new Map<PracticeCommandItem['group'], PracticeCommandItem[]>();
    for (const g of GROUP_ORDER) byGroup.set(g, []);
    for (const { cmd } of scored) {
      const list = byGroup.get(cmd.group);
      if (list) list.push(cmd);
    }

    const flat: PracticeCommandItem[] = [];
    const sections: Array<{ group: PracticeCommandItem['group']; items: PracticeCommandItem[] }> = [];
    for (const g of GROUP_ORDER) {
      const items = byGroup.get(g) ?? [];
      if (items.length > 0) {
        sections.push({ group: g, items });
        flat.push(...items);
      }
    }
    return { sections, flat };
  }, [commands, query, t]);

  useEffect(() => {
    setActiveIndex((idx) => {
      if (filtered.flat.length === 0) return 0;
      return Math.max(0, Math.min(idx, filtered.flat.length - 1));
    });
  }, [filtered.flat.length]);

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>('[data-cmd-active="true"]');
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, isOpen]);

  const executeCommand = (cmd: PracticeCommandItem | undefined) => {
    if (!cmd || cmd.disabled) return;
    onOpenChange(false);
    cmd.run();
  };

  if (!isOpen || typeof document === 'undefined') return null;

  let flatCursor = -1;

  return createPortal(
    <div
      className="studio-cmd-backdrop"
      dir={isUr ? 'rtl' : 'ltr'}
      onMouseDown={() => onOpenChange(false)}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        className="studio-cmd-palette"
        role="dialog"
        aria-modal="true"
        aria-label={t('Command Palette')}
        onMouseDown={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
      >
        <div className="studio-cmd-search-row">
          <Search size={15} className="studio-cmd-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="studio-cmd-input"
            value={query}
            placeholder={t('Search commands, tools, sessions…')}
            aria-label={t('Search commands, tools, sessions…')}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (filtered.flat.length > 0) {
                  setActiveIndex((i) => (i + 1) % filtered.flat.length);
                }
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (filtered.flat.length > 0) {
                  setActiveIndex((i) => (i - 1 + filtered.flat.length) % filtered.flat.length);
                }
              } else if (e.key === 'Enter') {
                e.preventDefault();
                executeCommand(filtered.flat[activeIndex]);
              }
            }}
          />
          <kbd className="studio-cmd-kbd">
            <bdi dir="ltr">Esc</bdi>
          </kbd>
        </div>

        <div className="studio-cmd-list" ref={listRef} role="listbox">
          {filtered.sections.length === 0 ? (
            <div className="studio-cmd-empty">{t('No matching commands')}</div>
          ) : (
            filtered.sections.map((section) => (
              <div key={section.group} className="studio-cmd-group">
                <div className="studio-cmd-group-label">{t(section.group)}</div>
                {section.items.map((cmd) => {
                  flatCursor += 1;
                  const itemIdx = flatCursor;
                  const isActive = itemIdx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-cmd-active={isActive ? 'true' : undefined}
                      disabled={cmd.disabled}
                      className={`studio-cmd-item${isActive ? ' is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(itemIdx)}
                      onClick={() => executeCommand(cmd)}
                    >
                      <span className="studio-cmd-item-label">{t(cmd.label)}</span>
                      {cmd.shortcut && (
                        <kbd className="studio-cmd-kbd">
                          <bdi dir="ltr">{cmd.shortcut}</bdi>
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="studio-cmd-footer">
          <span>
            <kbd className="studio-cmd-kbd"><bdi dir="ltr">↑↓</bdi></kbd> {t('Navigate')}
          </span>
          <span>
            <kbd className="studio-cmd-kbd"><bdi dir="ltr">Enter</bdi></kbd> {t('Run')}
          </span>
          <span>
            <kbd className="studio-cmd-kbd"><bdi dir="ltr">Cmd+K / /</bdi></kbd> {t('Toggle')}
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default PracticeCommandPalette;
