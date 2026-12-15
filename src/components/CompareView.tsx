import React, { useMemo, useState } from 'react';
import { ArrowRight, GitCompareArrows, Play, Sparkles } from 'lucide-react';
import type { BatchSimSummary, CatalogData, TeamConfig, TeamSlotConfig } from '../types';
import { runSeededBatch } from '../engine/battleEngine';

interface CompareViewProps {
  catalog: CatalogData;
  teamA: TeamConfig;
  teamB: TeamConfig;
  onApplySwap: (nextTeamA: TeamConfig) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  catalog,
  teamA,
  teamB,
  onApplySwap,
}) => {
  const [slotIdx, setSlotIdx] = useState<0 | 1 | 2>(0);
  const [tacticPos, setTacticPos] = useState<1 | 2>(1);
  const [altTacticEngine, setAltTacticEngine] = useState<string>(() => {
    const guagu = catalog.tactics.find((t) => t.name === '刮骨疗毒');
    return guagu?.engineName || catalog.tactics.find((t) => t.simSupported && t.learnable)?.engineName || '';
  });
  const [startSeed, setStartSeed] = useState(42);
  const [seedCount, setSeedCount] = useState(20);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{
    base: BatchSimSummary;
    swapped: BatchSimSummary;
    baseTacticName: string;
    altTacticName: string;
    generalName: string;
  } | null>(null);

  const genMap = useMemo(
    () => new Map(catalog.generals.filter((g) => g.engineName).map((g) => [g.engineName!, g])),
    [catalog.generals],
  );
  const tacMap = useMemo(
    () => new Map(catalog.tactics.map((t) => [t.engineName, t])),
    [catalog.tactics],
  );
  const simTactics = useMemo(
    () =>
      catalog.tactics
        .filter((t) => t.simSupported)
        .sort((a, b) => (a.learnable === b.learnable ? a.name.localeCompare(b.name, 'zh-CN') : a.learnable ? -1 : 1)),
    [catalog.tactics],
  );

  const targetSlot = teamA.slots[slotIdx];
  const currentTacticEngine = tacticPos === 1 ? targetSlot.tactic1Engine : targetSlot.tactic2Engine;
  const currentTacticName = tacMap.get(currentTacticEngine)?.name || '（空槽）';
  const altTacticName = tacMap.get(altTacticEngine)?.name || '（空槽）';
  const generalName = genMap.get(targetSlot.generalEngineName)?.name || targetSlot.generalEngineName;

  const buildSwappedTeam = (): TeamConfig => {
    const nextSlots = teamA.slots.map((s, i) => {
      if (i !== slotIdx) return s;
      return tacticPos === 1
        ? { ...s, tactic1Engine: altTacticEngine }
        : { ...s, tactic2Engine: altTacticEngine };
    }) as [TeamSlotConfig, TeamSlotConfig, TeamSlotConfig];
    return { ...teamA, slots: nextSlots };
  };

  const handleRunCompare = async () => {
    setRunning(true);
    try {
      const swappedTeam = buildSwappedTeam();
      const [base, swapped] = await Promise.all([
        runSeededBatch(teamA, teamB, seedCount, startSeed, null, true),
        runSeededBatch(swappedTeam, teamB, seedCount, startSeed, null, true),
      ]);
      setResult({
        base,
        swapped,
        baseTacticName: currentTacticName,
        altTacticName,
        generalName,
      });
    } finally {
      setRunning(false);
    }
  };

  const deltaColor = (val: number, invert = false) => {
    const good = invert ? val < 0 : val > 0;
    const bad = invert ? val > 0 : val < 0;
    if (good) return 'text-[#1F6544]';
    if (bad) return 'text-[#A1402F]';
    return 'text-[#6B7A72]';
  };

  return (
    <div className="space-y-5">
      {/* Intro & Control Panel */}
      <div className="bg-white rounded-xl border border-[#DFDDD2] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#1C2B24] flex items-center gap-2">
              <GitCompareArrows className="w-5 h-5 text-[#234235]" />
              同种子换法对照（A/B 变量控制）
            </h2>
            <p className="text-xs text-[#6E7C74] mt-0.5">
              固定随机种子序列，仅替换我方一个武将的单个战法，对比同一套对手（{teamB.name}）下的胜平负与双方余兵变化。
            </p>
          </div>
          {result && (
            <button
              type="button"
              onClick={() => onApplySwap(buildSwappedTeam())}
              className="px-3.5 py-2 rounded-lg border border-[#234235] text-[#234235] hover:bg-[#234235] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              采用替换方案写入我方阵容
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-[#FAF9F5] p-4 rounded-xl border border-[#ECEAE1] text-xs">
          <div>
            <label className="block text-[11px] text-[#6E7C74] mb-1">我方替换武将</label>
            <select
              value={slotIdx}
              onChange={(e) => setSlotIdx(Number(e.target.value) as 0 | 1 | 2)}
              className="w-full px-2.5 py-2 rounded-lg border border-[#DCD9CE] bg-white font-medium text-[#1C2B24]"
            >
              {teamA.slots.map((s, i) => (
                <option key={i} value={i}>
                  {i === 0 ? '主将' : `副将${i}`}：{genMap.get(s.generalEngineName)?.name || s.generalEngineName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#6E7C74] mb-1">替换战法槽位</label>
            <select
              value={tacticPos}
              onChange={(e) => setTacticPos(Number(e.target.value) as 1 | 2)}
              className="w-full px-2.5 py-2 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24]"
            >
              <option value={1}>
                学习战法 1：{tacMap.get(targetSlot.tactic1Engine)?.name || '空'}
              </option>
              <option value={2}>
                学习战法 2：{tacMap.get(targetSlot.tactic2Engine)?.name || '空'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-[#6E7C74] mb-1">替换为对照战法</label>
            <select
              value={altTacticEngine}
              onChange={(e) => setAltTacticEngine(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-[#234235] bg-white font-semibold text-[#1C2B24]"
            >
              {simTactics.map((t) => (
                <option key={t.engineName} value={t.engineName}>
                  {t.name} [{t.kind}]
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-[#6E7C74] mb-1">起始种子</label>
              <input
                type="number"
                value={startSeed}
                onChange={(e) => setStartSeed(Number(e.target.value) || 42)}
                className="w-full px-2.5 py-2 rounded-lg border border-[#DCD9CE] bg-white font-mono text-[#1C2B24]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#6E7C74] mb-1">对照场数</label>
              <select
                value={seedCount}
                onChange={(e) => setSeedCount(Number(e.target.value))}
                className="w-full px-2 py-2 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24]"
              >
                <option value={5}>5 场</option>
                <option value={10}>10 场</option>
                <option value={20}>20 场</option>
                <option value={50}>50 场</option>
                <option value={100}>100 场</option>
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={running}
              onClick={handleRunCompare}
              className="w-full py-2 px-4 rounded-lg bg-[#234235] hover:bg-[#1B352A] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {running ? '对照计算中...' : '运行同种子对照'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#54645C]">
          <Sparkles className="w-3.5 h-3.5 text-[#94763E]" />
          <span>
            当前对照：把 <b>{generalName}</b> 的「<b>{currentTacticName}</b>」换为「<b>{altTacticName}</b>」，在种子{' '}
            <code className="px-1.5 py-0.5 bg-[#F2F1EA] rounded font-mono">
              {startSeed}–{startSeed + seedCount - 1}
            </code>{' '}
            上对阵 <b>{teamB.name}</b>
          </span>
        </div>
      </div>

      {/* Comparison Results */}
      {result && (
        <>
          {/* Summary Delta Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl border border-[#DFDDD2] p-4">
              <div className="text-xs text-[#6B7A72]">胜 / 平 / 负变化</div>
              <div className="mt-2 flex items-center gap-2 text-sm font-bold text-[#1C2B24]">
                <span>
                  {result.base.killA}胜 {result.base.draw}平 {result.base.killB}负
                </span>
                <ArrowRight className="w-4 h-4 text-[#8D9A93]" />
                <span className="text-[#234235]">
                  {result.swapped.killA}胜 {result.swapped.draw}平 {result.swapped.killB}负
                </span>
              </div>
              <div className="mt-1 text-xs text-[#738179]">
                判定胜率：{result.base.winRateA}% → {result.swapped.winRateA}%
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DFDDD2] p-4">
              <div className="text-xs text-[#6B7A72]">我方平均余兵</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#1C2B24]">
                  {result.swapped.avgRemainA.toLocaleString()}
                </span>
                <span
                  className={`text-xs font-semibold ${deltaColor(
                    result.swapped.avgRemainA - result.base.avgRemainA,
                  )}`}
                >
                  {result.swapped.avgRemainA - result.base.avgRemainA >= 0 ? '+' : ''}
                  {(result.swapped.avgRemainA - result.base.avgRemainA).toLocaleString()}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#738179]">
                原方案：{result.base.avgRemainA.toLocaleString()}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DFDDD2] p-4">
              <div className="text-xs text-[#6B7A72]">对手平均余兵（越低越优）</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#1C2B24]">
                  {result.swapped.avgRemainB.toLocaleString()}
                </span>
                <span
                  className={`text-xs font-semibold ${deltaColor(
                    result.swapped.avgRemainB - result.base.avgRemainB,
                    true,
                  )}`}
                >
                  {result.swapped.avgRemainB - result.base.avgRemainB >= 0 ? '+' : ''}
                  {(result.swapped.avgRemainB - result.base.avgRemainB).toLocaleString()}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#738179]">
                原方案：{result.base.avgRemainB.toLocaleString()}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#DFDDD2] p-4">
              <div className="text-xs text-[#6B7A72]">战损交换比</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#1C2B24]">
                  {result.swapped.exchangeRatio}x
                </span>
                <span
                  className={`text-xs font-semibold ${deltaColor(
                    result.swapped.exchangeRatio - result.base.exchangeRatio,
                  )}`}
                >
                  {result.swapped.exchangeRatio - result.base.exchangeRatio >= 0 ? '+' : ''}
                  {(result.swapped.exchangeRatio - result.base.exchangeRatio).toFixed(2)}x
                </span>
              </div>
              <div className="mt-1 text-xs text-[#738179]">
                原方案：{result.base.exchangeRatio}x
              </div>
            </div>
          </div>

          {/* Seed-by-seed table */}
          <div className="bg-white rounded-xl border border-[#DFDDD2] overflow-hidden">
            <div className="px-5 py-3 border-b border-[#ECEAE1] bg-[#FAF9F5] flex items-center justify-between">
              <span className="text-sm font-bold text-[#1C2B24]">逐种子明细对比</span>
              <span className="text-xs text-[#6B7A72]">
                原方案（{result.baseTacticName}） vs 换法后（{result.altTacticName}）
              </span>
            </div>
            <div className="overflow-x-auto max-h-[420px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[#FAF9F5] border-b border-[#ECEAE1] text-[#6B7A72]">
                  <tr>
                    <th className="py-2.5 pl-5 pr-3">种子</th>
                    <th className="py-2.5 px-3">原方案结果</th>
                    <th className="py-2.5 px-3">原方案余兵（我 / 敌）</th>
                    <th className="py-2.5 px-3">换法后结果</th>
                    <th className="py-2.5 px-3">换法后余兵（我 / 敌）</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">我方余兵差</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EFE7]">
                  {(result.base.seedResults || []).map((bRow, i) => {
                    const sRow = result.swapped.seedResults?.[i];
                    if (!sRow) return null;
                    const diffA = sRow.remainA - bRow.remainA;
                    const badge = (o: string, r: number) =>
                      o === 'win' ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                          胜 · R{r}
                        </span>
                      ) : o === 'loss' ? (
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">
                          负 · R{r}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                          平 · R{r}
                        </span>
                      );
                    return (
                      <tr key={bRow.seed} className="hover:bg-[#FAF9F5]">
                        <td className="py-2.5 pl-5 pr-3 font-mono text-[#4B5B53]">#{bRow.seed}</td>
                        <td className="py-2.5 px-3">{badge(bRow.outcome, bRow.rounds)}</td>
                        <td className="py-2.5 px-3 font-mono text-[#3A4A42]">
                          {bRow.remainA.toLocaleString()} / {bRow.remainB.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3">{badge(sRow.outcome, sRow.rounds)}</td>
                        <td className="py-2.5 px-3 font-mono text-[#3A4A42]">
                          {sRow.remainA.toLocaleString()} / {sRow.remainB.toLocaleString()}
                        </td>
                        <td
                          className={`py-2.5 pl-3 pr-5 text-right font-mono font-semibold ${deltaColor(
                            diffA,
                          )}`}
                        >
                          {diffA >= 0 ? '+' : ''}
                          {diffA.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
