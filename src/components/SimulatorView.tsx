import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Dices,
  Play,
  ScrollText,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import type {
  BatchSimSummary,
  CatalogData,
  SingleBattleResult,
  TeamConfig,
} from '../types';
import { runSeededBatch, runSingleSeedBattle } from '../engine/battleEngine';
import { getTroopRestraint } from '../utils/teamHelpers';

interface SimulatorViewProps {
  catalog: CatalogData;
  teamA: TeamConfig;
  teamB: TeamConfig;
  onEditTeam: () => void;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  catalog,
  teamA,
  teamB,
  onEditTeam,
}) => {
  const [simCount, setSimCount] = useState(200);
  const [startSeed, setStartSeed] = useState(42);
  const [traceSeed, setTraceSeed] = useState(42);
  const [scenario, setScenario] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [batchResult, setBatchResult] = useState<BatchSimSummary | null>(null);
  const [traceResult, setTraceResult] = useState<SingleBattleResult | null>(null);
  const [roundFilter, setRoundFilter] = useState<number | 'all'>('all');

  const genMap = useMemo(
    () => new Map(catalog.generals.filter((g) => g.engineName).map((g) => [g.engineName!, g])),
    [catalog.generals],
  );
  const tacMap = useMemo(
    () => new Map(catalog.tactics.map((t) => [t.engineName, t])),
    [catalog.tactics],
  );

  const restraint = getTroopRestraint(teamA.troop, teamB.troop);

  const handleRunBatch = async () => {
    setRunning(true);
    setError(null);
    try {
      const [batch, trace] = await Promise.all([
        runSeededBatch(teamA, teamB, simCount, startSeed, scenario || null, false),
        runSingleSeedBattle(teamA, teamB, traceSeed, scenario || null),
      ]);
      setBatchResult(batch);
      setTraceResult(trace);
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setRunning(false);
    }
  };

  const handleRunSingleTrace = async (seedOverride?: number) => {
    const s = seedOverride ?? traceSeed;
    setRunning(true);
    setError(null);
    try {
      const trace = await runSingleSeedBattle(teamA, teamB, s, scenario || null);
      setTraceResult(trace);
      setTraceSeed(s);
    } catch (e: any) {
      setError(e?.message || String(e));
    } finally {
      setRunning(false);
    }
  };

  const renderTeamCard = (team: TeamConfig, side: 'A' | 'B') => (
    <div className="bg-white rounded-xl border border-[#DFDDD2] p-4 flex-1">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded ${
              side === 'A' ? 'bg-[#234235] text-white' : 'bg-[#7A3E2E] text-white'
            }`}
          >
            {side === 'A' ? '我方' : '对手'}
          </span>
          <span className="font-bold text-[15px] text-[#1C2B24]">{team.name}</span>
        </div>
        <span className="text-xs px-2 py-0.5 rounded bg-[#F2F1EA] text-[#4E5E56]">
          {team.troop}兵 · 兵种营 Lv.{team.campLv}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {team.slots.map((slot, i) => {
          const g = genMap.get(slot.generalEngineName);
          const t1 = tacMap.get(slot.tactic1Engine)?.name || '—';
          const t2 = tacMap.get(slot.tactic2Engine)?.name || '—';
          return (
            <div key={i} className="rounded-lg bg-[#FAF9F5] border border-[#ECEAE1] p-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1C2B24] truncate">{g?.name || slot.generalEngineName}</span>
                <span className="text-[10px] text-[#7A8880]">{i === 0 ? '主' : `副${i}`}</span>
              </div>
              <div className="text-[11px] text-[#234235] mt-1 truncate">{g?.innateTactic}</div>
              <div className="text-[11px] text-[#5B6B63] truncate">{t1}</div>
              <div className="text-[11px] text-[#5B6B63] truncate">{t2}</div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const filteredLogs = useMemo(() => {
    if (!traceResult) return [];
    if (roundFilter === 'all') return traceResult.log;
    return traceResult.log.filter((l) => l.r === roundFilter);
  }, [traceResult, roundFilter]);

  return (
    <div className="space-y-5">
      {/* Matchup Header */}
      <div className="flex flex-col lg:flex-row items-stretch gap-3">
        {renderTeamCard(teamA, 'A')}
        <div className="flex lg:flex-col items-center justify-center gap-2 px-2 shrink-0">
          <div className="w-9 h-9 rounded-full bg-[#234235] text-[#F1E4C3] flex items-center justify-center font-serif font-bold text-sm">
            VS
          </div>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap border ${
              restraint.tone === 'good'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : restraint.tone === 'bad'
                  ? 'bg-red-50 text-red-800 border-red-200'
                  : 'bg-[#F1F0E8] text-[#5E6D65] border-[#DFDDD2]'
            }`}
          >
            {restraint.label}
          </span>
          <button
            type="button"
            onClick={onEditTeam}
            className="text-[11px] text-[#234235] hover:underline cursor-pointer"
          >
            修改编成
          </button>
        </div>
        {renderTeamCard(teamB, 'B')}
      </div>

      {/* Simulation Controls */}
      <div className="bg-white rounded-xl border border-[#DFDDD2] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-[#697870]">批量场次</span>
            <select
              value={simCount}
              onChange={(e) => setSimCount(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white font-medium text-[#1C2B24]"
            >
              <option value={20}>20 场（快速）</option>
              <option value={100}>100 场</option>
              <option value={200}>200 场（推荐）</option>
              <option value={500}>500 场（高精）</option>
              <option value={1000}>1000 场</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#697870]">起始种子</span>
            <input
              type="number"
              value={startSeed}
              onChange={(e) => {
                const v = Number(e.target.value) || 42;
                setStartSeed(v);
                setTraceSeed(v);
              }}
              className="w-20 px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-[#FAF9F5] font-mono text-[#1C2B24]"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#697870]">赛季修正</span>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white text-[#1C2B24]"
            >
              <option value="">标准规则（无特殊修正）</option>
              <option value="pk_guandu">官渡之战（2+1 阵营协同）</option>
              <option value="pk_beiding">北定中原（巾帼女将适性+15%）</option>
              <option value="pk_hanyan">汉焰长明（前2将双S适性）</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={running}
            onClick={() => handleRunSingleTrace(traceSeed)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4D1C5] bg-white hover:bg-[#F5F4EE] text-xs font-medium text-[#1C2B24] cursor-pointer disabled:opacity-50"
          >
            <Dices className="w-3.5 h-3.5" /> 仅复现种子 #{traceSeed}
          </button>
          <button
            type="button"
            disabled={running}
            onClick={handleRunBatch}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#234235] hover:bg-[#1B352A] text-white text-xs font-semibold cursor-pointer shadow-2xs disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {running ? '推演计算中...' : `开始推演 (${simCount} 场)`}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-xs flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>模拟出错：{error}</span>
        </div>
      )}

      {/* Batch Results Dashboard */}
      {batchResult && (
        <div className="bg-white rounded-xl border border-[#DFDDD2] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C2B24] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#234235]" />
              批量模拟汇总（种子 #{startSeed} ~ #{startSeed + batchResult.total - 1}，共 {batchResult.total} 场）
            </h3>
            <span className="text-xs text-[#6B7A72]">平均回合数：{batchResult.avgRounds} 回合</span>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="rounded-lg bg-[#EEF4F1] border border-[#CFE0D7] p-3.5">
              <div className="text-[11px] text-[#4C6458]">我方判定胜率</div>
              <div className="text-2xl font-bold text-[#1D4735] mt-1">{batchResult.winRateA}%</div>
              <div className="text-[11px] text-[#5F766B] mt-0.5">
                歼灭 {batchResult.killA} · 优/平 {batchResult.draw} · 败 {batchResult.killB}
              </div>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] border border-[#E7E5DA] p-3.5">
              <div className="text-[11px] text-[#6B7A72]">纯歼灭胜 / 负</div>
              <div className="text-xl font-bold text-[#1C2B24] mt-1">
                {batchResult.killA} 胜 / {batchResult.draw} 平 / {batchResult.killB} 负
              </div>
              <div className="text-[11px] text-[#7A8880] mt-0.5">
                打满 8 回合未全灭计入平局
              </div>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] border border-[#E7E5DA] p-3.5">
              <div className="text-[11px] text-[#6B7A72]">我方平均余兵</div>
              <div className="text-2xl font-bold text-[#234235] mt-1">
                {batchResult.avgRemainA.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#7A8880] mt-0.5">起始 30,000 兵</div>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] border border-[#E7E5DA] p-3.5">
              <div className="text-[11px] text-[#6B7A72]">对手平均余兵</div>
              <div className="text-2xl font-bold text-[#7A3E2E] mt-1">
                {batchResult.avgRemainB.toLocaleString()}
              </div>
              <div className="text-[11px] text-[#7A8880] mt-0.5">起始 30,000 兵</div>
            </div>
            <div className="rounded-lg bg-[#FAF9F5] border border-[#E7E5DA] p-3.5">
              <div className="text-[11px] text-[#6B7A72]">战损交换比</div>
              <div className="text-2xl font-bold text-[#1C2B24] mt-1">
                {batchResult.exchangeRatio}x
              </div>
              <div className="text-[11px] text-[#7A8880] mt-0.5">
                {batchResult.exchangeRatio >= 1.3
                  ? '显著赚战功'
                  : batchResult.exchangeRatio >= 0.9
                    ? '势均力敌'
                    : '战损偏吃亏'}
              </div>
            </div>
          </div>

          {/* Win / Draw / Loss Distribution Bar */}
          <div>
            <div className="h-3 rounded-full overflow-hidden flex bg-[#ECEAE0]">
              <div
                style={{ width: `${(batchResult.killA / batchResult.total) * 100}%` }}
                className="bg-[#235940] transition-all"
                title={`我方歼灭胜 ${batchResult.killA} 场`}
              />
              <div
                style={{ width: `${(batchResult.draw / batchResult.total) * 100}%` }}
                className="bg-[#C9B37E] transition-all"
                title={`8回合平局 ${batchResult.draw} 场`}
              />
              <div
                style={{ width: `${(batchResult.killB / batchResult.total) * 100}%` }}
                className="bg-[#A14D3B] transition-all"
                title={`对手歼灭胜 ${batchResult.killB} 场`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#6B7A72] mt-1.5">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#235940]" /> 我方歼灭胜 ({((batchResult.killA / batchResult.total) * 100).toFixed(1)}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#C9B37E]" /> 战平 ({((batchResult.draw / batchResult.total) * 100).toFixed(1)}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#A14D3B]" /> 对手歼灭胜 ({((batchResult.killB / batchResult.total) * 100).toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Single Seed Detailed Battle Report */}
      {traceResult && (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4 items-start">
          {/* Battle Log */}
          <div className="bg-white rounded-xl border border-[#DFDDD2] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#ECEAE1] flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F5]">
              <div className="flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#234235]" />
                <span className="text-sm font-bold text-[#1C2B24]">
                  单场战报详情（种子 #{traceResult.seed}）
                </span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded ${
                    traceResult.outcome === 'win'
                      ? 'bg-emerald-100 text-emerald-800'
                      : traceResult.outcome === 'loss'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {traceResult.outcome === 'win'
                    ? `我方歼灭胜 · 第${traceResult.rounds}回合`
                    : traceResult.outcome === 'loss'
                      ? `对手歼灭胜 · 第${traceResult.rounds}回合`
                      : `8回合战平（${traceResult.judgeWinner === 'A' ? '我方优平' : '对手优平'}）`}
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleRunSingleTrace(traceResult.seed + 1)}
                  className="px-2.5 py-1 rounded border border-[#DCD9CE] bg-white hover:bg-[#F3F2EC] cursor-pointer"
                >
                  下一粒种子 (#{traceResult.seed + 1})
                </button>
              </div>
            </div>

            {/* Round Tabs */}
            <div className="px-4 py-2 border-b border-[#EFECE3] flex items-center gap-1.5 overflow-x-auto text-xs">
              <button
                type="button"
                onClick={() => setRoundFilter('all')}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  roundFilter === 'all' ? 'bg-[#234235] text-white' : 'bg-[#F3F2EC] text-[#55645C]'
                }`}
              >
                全程 ({traceResult.log.length})
              </button>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((r) => {
                const cnt = traceResult.log.filter((l) => l.r === r).length;
                if (cnt === 0) return null;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoundFilter(r)}
                    className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                      roundFilter === r ? 'bg-[#234235] text-white' : 'bg-[#F3F2EC] text-[#55645C]'
                    }`}
                  >
                    {r === 0 ? '准备' : `第${r}回合`}
                  </button>
                );
              })}
            </div>

            <div className="max-h-[480px] overflow-y-auto p-4 font-mono text-xs space-y-1.5 bg-[#FCFCF9]">
              {filteredLogs.map((entry, idx) => (
                <div
                  key={idx}
                  className={`px-2.5 py-1 rounded leading-relaxed ${
                    entry.t.includes('战斗结束')
                      ? 'bg-[#234235] text-white font-semibold'
                      : entry.t.includes('═══') || entry.t.includes('第') && entry.t.includes('回合') && entry.t.length < 24
                        ? 'bg-[#ECEAE0] text-[#1C2B24] font-semibold mt-2'
                        : 'text-[#314139] hover:bg-[#F3F2EC]'
                  }`}
                >
                  <span className="text-[#8B9891] mr-2">[{entry.r === 0 ? '准备' : `R${entry.r}`}]</span>
                  <span>{entry.t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Per-unit Damage & Heal Breakdown */}
          <div className="bg-white rounded-xl border border-[#DFDDD2] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#ECEAE1] bg-[#FAF9F5] flex items-center justify-between">
              <span className="text-sm font-bold text-[#1C2B24] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#234235]" /> 战报伤害与治疗统计
              </span>
              <span className="text-xs text-[#6B7A72]">
                余兵 {traceResult.remainA} vs {traceResult.remainB}
              </span>
            </div>
            <div className="divide-y divide-[#F0EFE7] max-h-[520px] overflow-y-auto">
              {traceResult.stats && Object.entries(traceResult.stats).length > 0 ? (
                Object.entries(traceResult.stats).map(([unitName, rows]) => {
                  const totalDmg = rows.reduce((s, r) => s + r.dmg, 0);
                  const totalHeal = rows.reduce((s, r) => s + r.heal, 0);
                  return (
                    <div key={unitName} className="p-3.5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-xs text-[#1C2B24]">{unitName}</span>
                        <span className="text-[11px] text-[#5B6B63]">
                          总伤 <b className="text-[#7A3E2E]">{totalDmg.toLocaleString()}</b> · 治疗{' '}
                          <b className="text-[#1F6544]">{totalHeal.toLocaleString()}</b>
                        </span>
                      </div>
                      <div className="space-y-1">
                        {rows.map((r, i) => (
                          <div key={i} className="flex items-center justify-between text-[11px] text-[#4C5C54]">
                            <span className="truncate pr-2">
                              {r.tag} <span className="text-[#8D9A93]">×{r.fires}</span>
                            </span>
                            <span className="font-mono shrink-0">
                              {r.dmg > 0 && <span className="text-[#8C3D2B] mr-2">伤 {r.dmg}</span>}
                              {r.heal > 0 && <span className="text-[#1F6544]">疗 {r.heal}</span>}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-[#7E8C84]">运行模拟后显示明细</div>
              )}
            </div>
          </div>
        </div>
      )}

      {!batchResult && !traceResult && (
        <div className="bg-white rounded-xl border border-dashed border-[#D2CFC2] p-12 text-center">
          <Swords className="w-10 h-10 text-[#8EA397] mx-auto mb-3" />
          <div className="text-sm font-semibold text-[#2A3B32]">
            点击右上角「开始推演」即可基于本地开源战斗引擎跑出胜率与单场逐回合战报
          </div>
          <div className="text-xs text-[#7A8880] mt-1">
            相同种子下结果 100% 确定性复现，支持随时在「阵容编成」修改战法、红度、兵书与装备特技
          </div>
        </div>
      )}
    </div>
  );
};
