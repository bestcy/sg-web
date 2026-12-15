import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, LayoutGrid, Search, Shield, UserSquare2, X } from 'lucide-react';
import type { CatalogData, NavSection } from '../types';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  catalog: CatalogData;
  onNavigate: (section: NavSection, query?: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  catalog,
  onNavigate,
}) => {
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQ('');
    }
  }, [open]);

  const results = useMemo(() => {
    const kw = q.trim().toLowerCase();
    if (!kw) return null;
    return {
      lineups: catalog.lineups
        .filter(
          (l) =>
            l.name.toLowerCase().includes(kw) ||
            l.members.some((m) => m.generalName.toLowerCase().includes(kw)),
        )
        .slice(0, 6),
      generals: catalog.generals
        .filter(
          (g) =>
            g.name.toLowerCase().includes(kw) ||
            g.innateTactic.toLowerCase().includes(kw),
        )
        .slice(0, 6),
      tactics: catalog.tactics
        .filter(
          (t) =>
            t.name.toLowerCase().includes(kw) ||
            t.effectText.toLowerCase().includes(kw),
        )
        .slice(0, 6),
      equips: catalog.equips
        .filter(
          (e) =>
            e.name.toLowerCase().includes(kw) ||
            (e.exclusive && e.exclusive.toLowerCase().includes(kw)) ||
            e.effectText.toLowerCase().includes(kw),
        )
        .slice(0, 5),
    };
  }, [q, catalog]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-[#DFDDD2] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#EAE8DF]">
          <Search className="w-4 h-4 text-[#6B7A72]" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="跨库检索：输入武将名（如 SP荀彧）、战法（如 刮骨疗毒）、阵容（如 皇马枪）或特技..."
            className="flex-1 text-sm outline-none text-[#1C2B24] placeholder:text-[#9AA59F]"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#7D8C84] hover:text-[#1C2B24] rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {!results ? (
            <div className="py-10 text-center text-sm text-[#7A8880]">
              支持实时检索 {catalog.meta.counts.lineups} 套阵容、{catalog.meta.counts.generals} 名武将、
              {catalog.meta.counts.tactics} 个战法与 {catalog.meta.counts.equips} 条装备特技
            </div>
          ) : (
            <>
              {results.lineups.length > 0 && (
                <div>
                  <div className="px-2 mb-1 text-xs font-semibold text-[#6E7E75] flex items-center gap-1.5">
                    <LayoutGrid className="w-3.5 h-3.5" /> 对战阵容
                  </div>
                  <div className="space-y-1">
                    {results.lineups.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => {
                          onNavigate('lineups', l.name);
                          onClose();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F3F2EC] flex items-center justify-between text-sm cursor-pointer"
                      >
                        <span className="font-medium text-[#1D2B24]">{l.name}</span>
                        <span className="text-xs text-[#6B7A72]">
                          {l.members.map((m) => m.generalName).join(' · ')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.generals.length > 0 && (
                <div>
                  <div className="px-2 mb-1 text-xs font-semibold text-[#6E7E75] flex items-center gap-1.5">
                    <UserSquare2 className="w-3.5 h-3.5" /> 武将图鉴
                  </div>
                  <div className="space-y-1">
                    {results.generals.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => {
                          onNavigate('generals', g.name);
                          onClose();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F3F2EC] flex items-center justify-between text-sm cursor-pointer"
                      >
                        <span className="font-medium text-[#1D2B24]">
                          {g.name}{' '}
                          <span className="text-xs text-[#6E7D75] font-normal">
                            ({g.faction} · {g.cost}统)
                          </span>
                        </span>
                        <span className="text-xs text-[#6B7A72]">自带：{g.innateTactic}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.tactics.length > 0 && (
                <div>
                  <div className="px-2 mb-1 text-xs font-semibold text-[#6E7E75] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> 战法图鉴
                  </div>
                  <div className="space-y-1">
                    {results.tactics.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onNavigate('tactics', t.name);
                          onClose();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F3F2EC] cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-[#1D2B24]">{t.name}</span>
                          <span className="text-xs text-[#6B7A72]">
                            {t.quality} · {t.kind} · {t.source}
                          </span>
                        </div>
                        <div className="text-xs text-[#6D7A73] truncate mt-0.5">{t.effectText}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.equips.length > 0 && (
                <div>
                  <div className="px-2 mb-1 text-xs font-semibold text-[#6E7E75] flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> 装备特技
                  </div>
                  <div className="space-y-1">
                    {results.equips.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => {
                          onNavigate('equips', e.name);
                          onClose();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F3F2EC] flex items-center justify-between text-sm cursor-pointer"
                      >
                        <span className="font-medium text-[#1D2B24]">
                          {e.name} <span className="text-xs text-[#6E7D75]">({e.type})</span>
                        </span>
                        <span className="text-xs text-[#6B7A72] truncate max-w-[320px]">
                          {e.effectText}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.lineups.length === 0 &&
                results.generals.length === 0 &&
                results.tactics.length === 0 &&
                results.equips.length === 0 && (
                  <div className="py-8 text-center text-sm text-[#7A8880]">未找到匹配项</div>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
