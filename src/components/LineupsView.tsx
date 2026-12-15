import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Sparkles } from 'lucide-react';
import type { CatalogData, LineupTemplate } from '../types';
import { getDisplayBingshu } from '../utils/teamHelpers';

interface LineupsViewProps {
  catalog: CatalogData;
  initialQuery?: string;
  onLoadTeam: (lineup: LineupTemplate, side: 'A' | 'B') => void;
}

const CATEGORIES = ['全部阵容', '主流体系', '黑科技', '特色配法', '赛季配法', '历史参考'];
const PAGE_SIZE = 10;

export const LineupsView: React.FC<LineupsViewProps> = ({
  catalog,
  initialQuery = '',
  onLoadTeam,
}) => {
  const [category, setCategory] = useState('全部阵容');
  const [troopFilter, setTroopFilter] = useState('全部');
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'updated' | 'rank' | 'name'>('updated');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string>(catalog.lineups[0]?.id || '');

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      setCategory('全部阵容');
      setPage(1);
    }
  }, [initialQuery]);

  const filtered = useMemo(() => {
    const kw = query.trim().toLowerCase();
    const rankOrder: Record<string, number> = { T0: 0, T1: 1, T2: 2, T3: 3 };

    const list = catalog.lineups.filter((l) => {
      if (category !== '全部阵容' && l.category !== category) return false;
      if (troopFilter !== '全部' && l.troop !== troopFilter) return false;
      if (kw) {
        const hitName = l.name.toLowerCase().includes(kw);
        const hitGen = l.members.some((m) => m.generalName.toLowerCase().includes(kw));
        const hitTac = l.members.some((m) =>
          m.learnedTactics.some((t) => t.name.toLowerCase().includes(kw)),
        );
        if (!hitName && !hitGen && !hitTac) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'rank') {
        return (rankOrder[a.rank] ?? 9) - (rankOrder[b.rank] ?? 9);
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'zh-CN');
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [catalog.lineups, category, troopFilter, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selected = useMemo(
    () =>
      filtered.find((l) => l.id === selectedId) ||
      pageItems[0] ||
      catalog.lineups[0],
    [filtered, selectedId, pageItems, catalog.lineups],
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5 items-start">
      {/* Left: Lineup list card (matching Image 3 left panel) */}
      <div className="bg-white rounded-xl border border-[#E2E0D6] shadow-2xs overflow-hidden">
        <div className="px-5 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#1C2B24] tracking-tight">阵容列表</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#F1F0E8] text-[#5B6B63]">
              共 {filtered.length} 套 · {filtered.filter((l) => l.canSimulate).length} 套可直接模拟
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#8A9790] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="筛选阵容 / 武将 / 战法..."
                className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F5] border border-[#DDDAD0] rounded-lg w-48 outline-none focus:border-[#234235]"
              />
            </div>
            <select
              value={troopFilter}
              onChange={(e) => {
                setTroopFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-white border border-[#DDDAD0] rounded-lg px-2.5 py-1.5 text-[#2C3C34] outline-none focus:border-[#234235]"
            >
              <option value="全部">全部兵种</option>
              <option value="骑">骑兵</option>
              <option value="盾">盾兵</option>
              <option value="弓">弓兵</option>
              <option value="枪">枪兵</option>
            </select>
            <div className="flex items-center gap-1.5 text-xs text-[#6B7A72]">
              <span>排序</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-white border border-[#DDDAD0] rounded-lg px-2.5 py-1.5 text-[#2C3C34] outline-none focus:border-[#234235]"
              >
                <option value="updated">最近更新</option>
                <option value="rank">强度梯度</option>
                <option value="name">阵容名称</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-5 border-b border-[#ECEAE1] flex items-center gap-5 overflow-x-auto">
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCategory(c);
                  setPage(1);
                }}
                className={`py-2.5 text-[13.5px] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#234235] text-[#1C2B24] font-semibold'
                    : 'border-transparent text-[#6E7C75] hover:text-[#1C2B24]'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#ECEAE1] text-xs font-medium text-[#6C7B73] bg-[#FAF9F5]">
                <th className="py-2.5 pl-5 pr-3">阵容名称</th>
                <th className="py-2.5 px-3">出战武将</th>
                <th className="py-2.5 px-3">兵种</th>
                <th className="py-2.5 pl-3 pr-5 text-right">编成</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EFE7]">
              {pageItems.map((l) => {
                const isSelected = selected?.id === l.id;
                return (
                  <tr
                    key={l.id}
                    onClick={() => setSelectedId(l.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#EEF3F0]' : 'hover:bg-[#FAF9F5]'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[14px] text-[#1C2B24]">{l.name}</span>
                        {l.rank === 'T0' && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#234235] text-[#F1E4C3]">
                            T0
                          </span>
                        )}
                      </div>
                      <div className="text-[11.5px] text-[#839089] mt-0.5">
                        {l.updatedAt} · {l.scenario}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[13.5px] text-[#32423A]">
                      {l.members.map((m) => m.generalName).join('  ')}
                    </td>
                    <td className="py-3 px-3 text-[13px] text-[#55645C] whitespace-nowrap">
                      {l.troop}兵
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      {l.canSimulate ? (
                        <span className="inline-flex items-center gap-1 text-xs text-[#23533D] font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D57]" />
                          可载入
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[#8D9892]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B5BDB8]" />
                          仅参考
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-sm text-[#7D8B83]">
                    没有符合筛选条件的阵容
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-[#ECEAE1] flex items-center justify-between text-xs text-[#6B7A72] bg-[#FCFBF8]">
          <span>
            {filtered.length === 0
              ? '0 套'
              : `${(safePage - 1) * PAGE_SIZE + 1}–${Math.min(
                  safePage * PAGE_SIZE,
                  filtered.length,
                )} / ${filtered.length} 套`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-[#DCD9CE] bg-white disabled:opacity-40 hover:bg-[#F3F2EC] cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-medium text-[#2A3A32]">
              第 {safePage} / {totalPages} 页
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded border border-[#DCD9CE] bg-white disabled:opacity-40 hover:bg-[#F3F2EC] cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Sticky Lineup Detail Card (matching Image 3 right panel) */}
      {selected && (
        <div className="bg-white rounded-xl border border-[#DFDDD3] shadow-xs overflow-hidden xl:sticky xl:top-5">
          {/* Deep emerald header */}
          <div className="bg-[#234235] text-white px-5 py-4">
            <div className="flex items-center justify-between text-[11.5px] text-[#AFC5B9]">
              <span>配法详情</span>
              <span>{selected.scenario}</span>
            </div>
            <h3 className="mt-1.5 text-[20px] font-bold tracking-tight leading-snug">
              {selected.name}
            </h3>
            <div className="mt-1 text-xs text-[#C6D8CE] flex items-center gap-2">
              <span>{selected.troop}兵</span>
              <span>·</span>
              <span>{selected.category}</span>
              <span>·</span>
              <span>{selected.rank}</span>
            </div>
          </div>

          {/* Load buttons */}
          <div className="p-4 border-b border-[#ECEAE1] grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onLoadTeam(selected, 'A')}
              className="py-2 px-3 rounded-lg bg-[#234235] hover:bg-[#1B352A] text-white text-sm font-medium transition-colors cursor-pointer shadow-2xs"
            >
              载入我方
            </button>
            <button
              type="button"
              onClick={() => onLoadTeam(selected, 'B')}
              className="py-2 px-3 rounded-lg bg-white hover:bg-[#F5F4EE] text-[#1D2B24] border border-[#D4D1C5] text-sm font-medium transition-colors cursor-pointer"
            >
              载入对手
            </button>
          </div>

          {/* 3 Generals Details */}
          <div className="divide-y divide-[#EFECE3] px-5 py-1">
            {selected.members.map((m, idx) => {
              const roleLabel = idx === 0 ? '主将' : idx === 1 ? '副将一' : '副将二';
              const bsLabels = m.bingshu
                ? [m.bingshu.main, m.bingshu.sub1, m.bingshu.sub2]
                    .filter(Boolean)
                    .map((k) => getDisplayBingshu(k!, catalog))
                : [];
              return (
                <div key={`${selected.id}-${idx}`} className="py-3.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                        idx === 0
                          ? 'bg-[#234235] text-white'
                          : 'bg-[#ECEAE0] text-[#526058]'
                      }`}
                    >
                      {roleLabel}
                    </span>
                    <span className="text-[16px] font-bold text-[#1C2B24]">{m.generalName}</span>
                    {!m.simSupported && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        待入引擎
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[13.5px] font-medium text-[#2A3B32]">
                    {m.learnedTactics.length > 0
                      ? m.learnedTactics.map((t) => t.name).join(' · ')
                      : '待配置学习战法'}
                  </div>
                  {m.innateTactic && (
                    <div className="mt-1 text-xs text-[#6E7C74]">
                      自带：{m.innateTactic}
                    </div>
                  )}
                  {bsLabels.length > 0 && (
                    <div className="mt-1 text-xs text-[#6E7C74]">
                      兵书　{bsLabels.join('、')}
                    </div>
                  )}
                  {m.points && (
                    <div className="mt-0.5 text-xs text-[#6E7C74]">加点　{m.points}</div>
                  )}
                  {m.remark && (
                    <div className="mt-0.5 text-xs text-[#7E6C42] flex items-center gap-1">
                      <Sparkles className="w-3 h-3 shrink-0" />
                      <span>{m.remark}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="px-5 py-2.5 bg-[#FAF9F5] border-t border-[#ECEAE1] flex items-center justify-between text-xs text-[#738179]">
            <span>资料出处</span>
            <span>{selected.source === 'builtin' ? '内置经典配表' : 'sgsz-planner 台服模板'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
