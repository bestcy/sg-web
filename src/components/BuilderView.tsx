import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronRight,
  Play,
  Sparkles,
  Swords,
} from 'lucide-react';
import type { CatalogData, TeamConfig, TeamSlotConfig, TroopCn } from '../types';
import {
  AFFINITY_COLOR,
  defaultBingshuForGeneral,
  getDisplayBingshu,
  guessAllocStat,
  TROOP_LIST,
} from '../utils/teamHelpers';
import { getActiveBonds } from '../engine/battleEngine';

interface BuilderViewProps {
  catalog: CatalogData;
  teamA: TeamConfig;
  teamB: TeamConfig;
  onChangeTeamA: (t: TeamConfig) => void;
  onChangeTeamB: (t: TeamConfig) => void;
  onSwapTeams: () => void;
  onGoSimulate: () => void;
}

export const BuilderView: React.FC<BuilderViewProps> = ({
  catalog,
  teamA,
  teamB,
  onChangeTeamA,
  onChangeTeamB,
  onSwapTeams,
  onGoSimulate,
}) => {
  const [editingSide, setEditingSide] = useState<'A' | 'B'>('A');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    '0-bingshu': true,
    '1-bingshu': true,
    '2-bingshu': true,
    '0-red': false,
    '1-red': false,
    '2-red': false,
    '0-equips': false,
    '1-equips': false,
    '2-equips': false,
    '0-deduction': false,
    '1-deduction': false,
    '2-deduction': false,
  });

  const activeTeam = editingSide === 'A' ? teamA : teamB;
  const setActiveTeam = editingSide === 'A' ? onChangeTeamA : onChangeTeamB;

  const simGenerals = useMemo(
    () =>
      catalog.generals
        .filter((g) => g.simSupported && g.engineName)
        .sort((a, b) => a.faction.localeCompare(b.faction, 'zh-CN') || b.cost - a.cost || a.name.localeCompare(b.name, 'zh-CN')),
    [catalog.generals],
  );

  const simTactics = useMemo(
    () =>
      catalog.tactics
        .filter((t) => t.simSupported)
        .sort((a, b) => (a.learnable === b.learnable ? a.name.localeCompare(b.name, 'zh-CN') : a.learnable ? -1 : 1)),
    [catalog.tactics],
  );

  const generalByEngine = useMemo(
    () => new Map(simGenerals.map((g) => [g.engineName!, g])),
    [simGenerals],
  );

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const updateSlot = (idx: 0 | 1 | 2, patch: Partial<TeamSlotConfig>) => {
    const nextSlots = [...activeTeam.slots] as [TeamSlotConfig, TeamSlotConfig, TeamSlotConfig];
    nextSlots[idx] = { ...nextSlots[idx], ...patch };
    setActiveTeam({ ...activeTeam, slots: nextSlots });
  };

  const handleSelectGeneral = (idx: 0 | 1 | 2, engineName: string) => {
    const g = generalByEngine.get(engineName);
    if (!g) return;
    const bs = defaultBingshuForGeneral(g, catalog);
    updateSlot(idx, {
      generalEngineName: engineName,
      allocStat: guessAllocStat(g),
      bingshuCategory: bs.category,
      bingshuMain: bs.main,
      bingshuSub1: bs.sub1,
      bingshuSub2: bs.sub2,
      equips: [],
    });
  };

  const bonds = getActiveBonds(activeTeam);
  const totalCost = activeTeam.slots.reduce(
    (acc, s) => acc + (generalByEngine.get(s.generalEngineName)?.cost || 0),
    0,
  );

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Side Toggle + Team Name + Troop + CampLv + Bonds + Simulate CTA */}
      <div className="bg-white rounded-xl border border-[#E2E0D6] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-[#F1F0E8] p-0.5 border border-[#E0DDD2]">
            <button
              type="button"
              onClick={() => setEditingSide('A')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                editingSide === 'A'
                  ? 'bg-[#234235] text-white shadow-2xs'
                  : 'text-[#55645C] hover:text-[#1C2B24]'
              }`}
            >
              我方阵容：{teamA.name}
            </button>
            <button
              type="button"
              onClick={() => setEditingSide('B')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                editingSide === 'B'
                  ? 'bg-[#7A3E2E] text-white shadow-2xs'
                  : 'text-[#55645C] hover:text-[#1C2B24]'
              }`}
            >
              对手阵容：{teamB.name}
            </button>
          </div>

          <button
            type="button"
            onClick={onSwapTeams}
            title="互换我方与对手阵容"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] text-xs text-[#44544B] hover:bg-[#F5F4EE] cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" /> 互换双方
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#6B7A72]">阵容名</span>
            <input
              value={activeTeam.name}
              onChange={(e) => setActiveTeam({ ...activeTeam, name: e.target.value })}
              className="px-2.5 py-1 rounded-md border border-[#DCD9CE] bg-[#FAF9F5] text-xs font-medium text-[#1C2B24] w-40 outline-none focus:border-[#234235]"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-[#6B7A72] mr-1">队伍兵种</span>
            {TROOP_LIST.map((tr: TroopCn) => (
              <button
                key={tr}
                type="button"
                onClick={() => setActiveTeam({ ...activeTeam, troop: tr })}
                className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                  activeTeam.troop === tr
                    ? 'bg-[#234235] text-white'
                    : 'bg-[#F2F1EA] text-[#53625A] hover:bg-[#E7E5DA]'
                }`}
              >
                {tr}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-[#6B7A72]">兵种营</span>
            <select
              value={activeTeam.campLv}
              onChange={(e) => setActiveTeam({ ...activeTeam, campLv: Number(e.target.value) })}
              className="px-2 py-1 rounded-md border border-[#DCD9CE] bg-white text-xs text-[#1C2B24]"
            >
              {[0, 5, 10].map((lv) => (
                <option key={lv} value={lv}>
                  Lv.{lv}
                </option>
              ))}
            </select>
          </div>

          <span
            className={`text-xs px-2 py-1 rounded-md font-medium ${
              totalCost > 20
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-[#F1F0E8] text-[#4C5C54]'
            }`}
          >
            统御 {totalCost}/20
          </span>

          {bonds.length > 0 && (
            <span className="text-xs px-2 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> 缘分：{bonds.join('、')}
            </span>
          )}

          <button
            type="button"
            onClick={onGoSimulate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#234235] hover:bg-[#1B352A] text-white text-xs font-semibold cursor-pointer shadow-2xs"
          >
            <Play className="w-3.5 h-3.5" /> 去对战模拟
          </button>
        </div>
      </div>

      {/* 3-Column General Editor (matching Image 4!) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {([0, 1, 2] as const).map((idx) => {
          const slot = activeTeam.slots[idx];
          const gen = generalByEngine.get(slot.generalEngineName);
          const roleLabel = idx === 0 ? '主将' : idx === 1 ? '副将一' : '副将二';
          const affinityGrade = gen?.affinity[activeTeam.troop] || 'C';
          const availCats = gen?.availableBingshu?.length
            ? gen.availableBingshu
            : ['作战', '虚实', '军形', '九变'];
          const bsMainOptions = catalog.bingshu.filter(
            (b) => b.category === slot.bingshuCategory && b.type === '主兵书',
          );
          const bsSubOptions = catalog.bingshu.filter(
            (b) => b.category === slot.bingshuCategory && b.type === '副兵书',
          );
          const equipOptions = catalog.equips.filter(
            (eq) => !eq.exclusiveEngine || eq.exclusiveEngine === slot.generalEngineName,
          );
          const ptsBonus = Math.floor(slot.level / 10) * 10 + slot.redStars * 10;

          return (
            <div
              key={idx}
              className="bg-white rounded-xl border border-[#DFDDD2] shadow-2xs overflow-hidden flex flex-col"
            >
              {/* Card Header */}
              <div className="px-4 py-3 bg-[#F6F5EE] border-b border-[#E7E5DA] flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-[11px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                      idx === 0
                        ? 'bg-[#234235] text-white'
                        : 'bg-[#E7E5DB] text-[#4C5B53]'
                    }`}
                  >
                    {roleLabel}
                  </span>
                  <span className="text-[18px] font-bold text-[#1C2B24] truncate">
                    {gen?.name || '选择武将'}
                  </span>
                </div>
                {gen && (
                  <div className="flex items-center gap-1.5 text-xs shrink-0">
                    <span className="text-[#5C6B63]">
                      {gen.faction} · {activeTeam.troop}兵
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-bold leading-none ${
                        AFFINITY_COLOR[affinityGrade] || 'bg-slate-500 text-white'
                      }`}
                    >
                      {affinityGrade}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-3.5 text-xs">
                {/* General & Role row */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#6E7C74] mb-1">武将</label>
                    <select
                      value={slot.generalEngineName}
                      onChange={(e) => handleSelectGeneral(idx, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] text-xs font-medium outline-none focus:border-[#234235]"
                    >
                      {simGenerals.map((g) => (
                        <option key={g.engineName!} value={g.engineName!}>
                          [{g.faction}] {g.name} ({g.cost}统)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6E7C74] mb-1">站位</label>
                    <div className="px-2.5 py-1.5 rounded-lg border border-[#EAE8DF] bg-[#FAF9F5] text-[#4A5A52]">
                      {roleLabel}
                    </div>
                  </div>
                </div>

                {/* Level / Troops / Red Stars */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#6E7C74] mb-1">等级</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={slot.level}
                      onChange={(e) =>
                        updateSlot(idx, { level: Math.min(50, Math.max(1, Number(e.target.value) || 50)) })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] outline-none focus:border-[#234235]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6E7C74] mb-1">出战兵力</label>
                    <input
                      type="number"
                      step={500}
                      min={1000}
                      max={10000}
                      value={slot.troops}
                      onChange={(e) =>
                        updateSlot(idx, { troops: Math.min(10000, Math.max(1000, Number(e.target.value) || 10000)) })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] outline-none focus:border-[#234235]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6E7C74] mb-1">红度 (0-5)</label>
                    <select
                      value={slot.redStars}
                      onChange={(e) => updateSlot(idx, { redStars: Number(e.target.value) })}
                      className="w-full px-2 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] outline-none focus:border-[#234235]"
                    >
                      {[0, 1, 2, 3, 4, 5].map((r) => (
                        <option key={r} value={r}>
                          {r === 0 ? '白板' : `${r}红 (+${r * 10}点)`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <hr className="border-[#F0EFE7]" />

                {/* Innate + Learned Tactics */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-[1fr_76px] gap-2 items-end">
                    <div>
                      <label className="block text-[11px] text-[#6E7C74] mb-1">自带战法</label>
                      <div className="px-2.5 py-1.5 rounded-lg border border-[#EAE8DF] bg-[#F5F4EE] font-semibold text-[#1C2B24] truncate">
                        {gen?.innateTactic || '—'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E7C74] mb-1">战法等级</label>
                      <div className="px-2 py-1.5 rounded-lg border border-[#EAE8DF] bg-[#FAF9F5] text-center text-[#4B5A52]">
                        10 级
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-[1fr_76px] gap-2 items-end">
                    <div>
                      <label className="block text-[11px] text-[#6E7C74] mb-1">学习战法 1</label>
                      <select
                        value={slot.tactic1Engine}
                        onChange={(e) => updateSlot(idx, { tactic1Engine: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] outline-none focus:border-[#234235]"
                      >
                        <option value="">（空槽）</option>
                        {simTactics.map((t) => (
                          <option key={`t1-${t.engineName}`} value={t.engineName}>
                            {t.name} [{t.kind}]
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="px-2 py-1.5 rounded-lg border border-[#EAE8DF] bg-[#FAF9F5] text-center text-[#4B5A52]">
                      10 级
                    </div>
                  </div>

                  <div className="grid grid-cols-[1fr_76px] gap-2 items-end">
                    <div>
                      <label className="block text-[11px] text-[#6E7C74] mb-1">学习战法 2</label>
                      <select
                        value={slot.tactic2Engine}
                        onChange={(e) => updateSlot(idx, { tactic2Engine: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24] outline-none focus:border-[#234235]"
                      >
                        <option value="">（空槽）</option>
                        {simTactics.map((t) => (
                          <option key={`t2-${t.engineName}`} value={t.engineName}>
                            {t.name} [{t.kind}]
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="px-2 py-1.5 rounded-lg border border-[#EAE8DF] bg-[#FAF9F5] text-center text-[#4B5A52]">
                      10 级
                    </div>
                  </div>
                </div>

                {/* Collapsible: Redness & Points */}
                <div className="border-t border-[#F0EFE7] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSection(`${idx}-red`)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-[#3B4B43] cursor-pointer"
                  >
                    <span className="flex items-center gap-1">
                      {openSections[`${idx}-red`] ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      红度、加点与适性
                    </span>
                    <span className="text-[11px] font-normal text-[#798780]">
                      全{slot.allocStat} (+{ptsBonus})
                    </span>
                  </button>
                  {openSections[`${idx}-red`] && gen && (
                    <div className="mt-2.5 space-y-2 bg-[#FAF9F5] p-2.5 rounded-lg border border-[#ECEAE1]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-[#6E7C74] shrink-0">加点倾向：</span>
                        {(['武力', '智力', '统率', '速度'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateSlot(idx, { allocStat: st })}
                            className={`px-2 py-0.5 rounded text-[11px] cursor-pointer ${
                              slot.allocStat === st
                                ? 'bg-[#234235] text-white'
                                : 'bg-white border border-[#DCD9CE] text-[#516058]'
                            }`}
                          >
                            全{st.slice(0, 1)}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center pt-1">
                        {(['武力', '智力', '统率', '速度'] as const).map((st) => {
                          const base = gen.stats[st] || 0;
                          const val = Math.round((base + (slot.allocStat === st ? ptsBonus : 0)) * 10) / 10;
                          return (
                            <div key={st} className="bg-white rounded p-1.5 border border-[#EAE8DF]">
                              <div className="text-[10px] text-[#7E8C84]">{st}</div>
                              <div className="font-bold text-[#1C2B24]">{val}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Collapsible: Bingshu */}
                <div className="border-t border-[#F0EFE7] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSection(`${idx}-bingshu`)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-[#3B4B43] cursor-pointer"
                  >
                    <span className="flex items-center gap-1">
                      {openSections[`${idx}-bingshu`] ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      兵书 · {slot.bingshuMain ? getDisplayBingshu(slot.bingshuMain, catalog) : '未选'}
                      {slot.bingshuSub1 ? ` / ${getDisplayBingshu(slot.bingshuSub1, catalog)}` : ''}
                      {slot.bingshuSub2 ? ` / ${getDisplayBingshu(slot.bingshuSub2, catalog)}` : ''}
                    </span>
                  </button>
                  {openSections[`${idx}-bingshu`] && (
                    <div className="mt-2.5 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-[#6E7C74] mb-1">兵书系别</label>
                          <select
                            value={slot.bingshuCategory}
                            onChange={(e) => {
                              const cat = e.target.value;
                              const ms = catalog.bingshu.filter((b) => b.category === cat && b.type === '主兵书');
                              const ss = catalog.bingshu.filter((b) => b.category === cat && b.type === '副兵书');
                              updateSlot(idx, {
                                bingshuCategory: cat,
                                bingshuMain: ms[0]?.engineKey || '',
                                bingshuSub1: ss[0]?.engineKey || '',
                                bingshuSub2: ss[1]?.engineKey || '',
                              });
                            }}
                            className="w-full px-2 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-xs"
                          >
                            {availCats.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6E7C74] mb-1">主兵书</label>
                          <select
                            value={slot.bingshuMain}
                            onChange={(e) => updateSlot(idx, { bingshuMain: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-xs"
                          >
                            <option value="">（无）</option>
                            {bsMainOptions.map((b) => (
                              <option key={b.engineKey} value={b.engineKey}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-[#6E7C74] mb-1">副兵书一</label>
                          <select
                            value={slot.bingshuSub1}
                            onChange={(e) => updateSlot(idx, { bingshuSub1: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-xs"
                          >
                            <option value="">（无）</option>
                            {bsSubOptions.map((b) => (
                              <option key={b.engineKey} value={b.engineKey}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6E7C74] mb-1">副兵书二</label>
                          <select
                            value={slot.bingshuSub2}
                            onChange={(e) => updateSlot(idx, { bingshuSub2: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-xs"
                          >
                            <option value="">（无）</option>
                            {bsSubOptions.map((b) => (
                              <option key={b.engineKey} value={b.engineKey}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Collapsible: Equips & Techs */}
                <div className="border-t border-[#F0EFE7] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSection(`${idx}-equips`)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-[#3B4B43] cursor-pointer"
                  >
                    <span className="flex items-center gap-1">
                      {openSections[`${idx}-equips`] ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      装备与特技
                    </span>
                    <span className="text-[11px] font-normal text-[#798780]">
                      已选 {slot.equips.length} 项
                    </span>
                  </button>
                  {openSections[`${idx}-equips`] && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-[#FAF9F5] rounded-lg border border-[#ECEAE1]">
                      {equipOptions.map((eq) => {
                        const checked = slot.equips.includes(eq.engineName);
                        return (
                          <button
                            key={eq.id}
                            type="button"
                            title={eq.effectText}
                            onClick={() => {
                              const next = checked
                                ? slot.equips.filter((x) => x !== eq.engineName)
                                : [...slot.equips, eq.engineName];
                              updateSlot(idx, { equips: next });
                            }}
                            className={`px-2 py-1 rounded text-[11px] border transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#234235] text-white border-[#234235]'
                                : eq.exclusive
                                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                  : 'bg-white text-[#4A5A52] border-[#DCD9CE] hover:bg-[#F1F0E8]'
                            }`}
                          >
                            {eq.exclusive ? `★${eq.name}` : eq.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Collapsible: Deduction Tactic Annotation (龙舆争衡 推演词条, matching Image 4!) */}
                <div className="border-t border-[#F0EFE7] pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSection(`${idx}-deduction`)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-[#7C5A2B] cursor-pointer"
                  >
                    <span className="flex items-center gap-1">
                      {openSections[`${idx}-deduction`] ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      推演词条与作用目标（龙舆争衡记录）
                    </span>
                  </button>
                  {openSections[`${idx}-deduction`] && (
                    <div className="mt-2 p-2.5 rounded-lg border border-[#D4B98C] bg-[#FDFBF6] space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10.5px] text-[#7B694D] mb-1">推演类型</label>
                          <select
                            value={slot.deductionNote?.type || '主动'}
                            onChange={(e) =>
                              updateSlot(idx, {
                                deductionNote: {
                                  enabled: true,
                                  type: e.target.value,
                                  recipe: slot.deductionNote?.recipe || '金破阵+银必中+银增伤',
                                  target: slot.deductionNote?.target || '敌军群体（2人）',
                                },
                              })
                            }
                            className="w-full px-2 py-1 rounded border border-[#E2D6BF] bg-white text-xs"
                          >
                            <option value="主动">主动</option>
                            <option value="指挥">指挥</option>
                            <option value="突击">突击</option>
                            <option value="被动">被动</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10.5px] text-[#7B694D] mb-1">词条配方</label>
                          <select
                            value={slot.deductionNote?.recipe || '金破阵+银必中+银增伤'}
                            onChange={(e) =>
                              updateSlot(idx, {
                                deductionNote: {
                                  enabled: true,
                                  type: slot.deductionNote?.type || '主动',
                                  recipe: e.target.value,
                                  target: slot.deductionNote?.target || '敌军群体（2人）',
                                },
                              })
                            }
                            className="w-full px-2 py-1 rounded border border-[#E2D6BF] bg-white text-xs"
                          >
                            {catalog.deductionRecipes.map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10.5px] text-[#7B694D] mb-1">作用目标</label>
                        <input
                          value={slot.deductionNote?.target || '敌军群体（2人）'}
                          onChange={(e) =>
                            updateSlot(idx, {
                              deductionNote: {
                                enabled: true,
                                type: slot.deductionNote?.type || '主动',
                                recipe: slot.deductionNote?.recipe || '金破阵+银必中+银增伤',
                                target: e.target.value,
                              },
                            })
                          }
                          className="w-full px-2 py-1 rounded border border-[#E2D6BF] bg-white text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom quick hint */}
      <div className="bg-[#FAF9F5] border border-[#E4E1D6] rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-[#65756D]">
        <span className="flex items-center gap-1.5">
          <Swords className="w-3.5 h-3.5 text-[#234235]" />
          所有武将、战法、兵书与装备特技修改均会实时同步至「对战模拟」与「换法对照」。
        </span>
        <button
          type="button"
          onClick={onGoSimulate}
          className="text-[#234235] font-semibold hover:underline cursor-pointer"
        >
          立即运行对战推演 →
        </button>
      </div>
    </div>
  );
};
