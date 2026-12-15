import type {
  BatchSimSummary,
  CatalogData,
  SingleBattleResult,
  TeamConfig,
  TeamSlotConfig,
  TroopCn,
  TroopEngine,
} from '../types';

declare global {
  interface Window {
    SGZ?: {
      buildPool: (
        generals: unknown[],
        tactics: unknown[],
        bingshu: unknown[],
        bonds: unknown[],
        equips: unknown[],
        seasonMods: Record<string, unknown>,
      ) => { POOL: Record<string, any> };
      fight: (...args: any[]) => any;
      trace: (...args: any[]) => any;
      simulate: (...args: any[]) => any;
      activeBonds: (names: string[]) => any[];
      teamTroop: (pool: any, names: string[]) => TroopEngine;
      bestTroop: (apt: any) => TroopEngine;
      defaultBingshu: (g: any) => string[];
    };
  }
}

const TROOP_CN_TO_ENGINE: Record<TroopCn, TroopEngine> = {
  骑: '騎',
  盾: '盾',
  弓: '弓',
  枪: '槍',
  器: '器',
};

const STAT_CN_TO_ENGINE: Record<TeamSlotConfig['allocStat'], string> = {
  武力: 'force',
  智力: 'intel',
  统率: 'cmd',
  速度: 'speed',
};

// Mulberry32 deterministic PRNG so every seed produces identical battle replay
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function withSeed<T>(seed: number, fn: () => T): T {
  const orig = Math.random;
  Math.random = mulberry32(seed);
  try {
    return fn();
  } finally {
    Math.random = orig;
  }
}

let cachedPool: Record<string, any> | null = null;
let initPromise: Promise<Record<string, any>> | null = null;
let tradToSimpPairs: [string, string][] = [];

const COMMON_LOG_REPLACEMENTS: [RegExp, string][] = [
  [/戰鬥結束/g, '战斗结束'],
  [/殲滅/g, '歼灭'],
  [/敵方/g, '敌方'],
  [/剩餘兵力/g, '剩余兵力'],
  [/剩餘/g, '剩余'],
  [/發動/g, '发动'],
  [/傷害/g, '伤害'],
  [/謀略/g, '谋略'],
  [/恢復/g, '恢复'],
  [/治療/g, '治疗'],
  [/普通攻擊/g, '普通攻击'],
  [/普攻/g, '普攻'],
  [/震懾/g, '震慑'],
  [/繳械/g, '缴械'],
  [/計窮/g, '计穷'],
  [/混亂/g, '混乱'],
  [/虛弱/g, '虚弱'],
  [/連擊/g, '连击'],
  [/會心/g, '会心'],
  [/奇謀/g, '奇谋'],
  [/統率/g, '统率'],
  [/屬性/g, '属性'],
  [/準備/g, '准备'],
  [/陣營/g, '阵营'],
  [/緣分/g, '缘分'],
  [/兵書/g, '兵书'],
  [/裝備/g, '装备'],
  [/戰法/g, '战法'],
  [/隊伍/g, '队伍'],
  [/觸發/g, '触发'],
  [/無法/g, '无法'],
  [/獲得/g, '获得'],
  [/狀態/g, '状态'],
  [/持續/g, '持续'],
  [/目標/g, '目标'],
  [/敵軍/g, '敌军'],
  [/我軍/g, '我军'],
  [/主將/g, '主将'],
  [/副將/g, '副将'],
  [/護盾/g, '护盾'],
  [/規避/g, '规避'],
  [/抵禦/g, '抵御'],
  [/免疫/g, '免疫'],
  [/淨化/g, '净化'],
  [/驅散/g, '驱散'],
  [/減傷/g, '减伤'],
  [/增傷/g, '增伤'],
  [/對戰列表/g, '对战统计'],
  [/對/g, '对'],
  [/與/g, '与'],
  [/為/g, '为'],
  [/並/g, '并'],
  [/從/g, '从'],
  [/於/g, '于'],
  [/後/g, '后'],
  [/個/g, '个'],
  [/時/g, '时'],
  [/將/g, '将'],
  [/無/g, '无'],
  [/擊/g, '击'],
  [/騎/g, '骑'],
  [/槍/g, '枪'],
  [/SP\s+/g, 'SP'],
];

export function buildLogTranslator(catalog: CatalogData) {
  const map = new Map<string, string>();
  for (const g of catalog.generals) {
    if (g.engineName && g.engineName !== g.name) map.set(g.engineName, g.name);
  }
  for (const t of catalog.tactics) {
    if (t.engineName && t.engineName !== t.name) map.set(t.engineName, t.name);
  }
  for (const b of catalog.bingshu) {
    if (b.nameEngine && b.nameEngine !== b.name) map.set(b.nameEngine, b.name);
    if (b.categoryEngine && b.categoryEngine !== b.category) map.set(b.categoryEngine, b.category);
  }
  for (const e of catalog.equips) {
    if (e.engineName && e.engineName !== e.name) map.set(e.engineName, e.name);
  }
  // Sort longest first so compound names replace cleanly
  tradToSimpPairs = Array.from(map.entries()).sort((a, b) => b[0].length - a[0].length);
}

export function translateLogText(text: string): string {
  if (!text) return '';
  let out = text;
  for (const [trad, simp] of tradToSimpPairs) {
    if (out.includes(trad)) out = out.split(trad).join(simp);
  }
  for (const [re, rep] of COMMON_LOG_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out;
}

export async function ensureEnginePool(): Promise<Record<string, any>> {
  if (cachedPool) return cachedPool;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (!window.SGZ) {
      throw new Error('战斗引擎 engine.js 未加载，请刷新页面重试。');
    }
    const base = `${import.meta.env.BASE_URL}data/engine/`;
    const [generals, tactics, bingshu, bonds, equips, seasonMods] = await Promise.all([
      fetch(`${base}generals.json`).then((r) => r.json()),
      fetch(`${base}tactics_parsed.json`).then((r) => r.json()),
      fetch(`${base}bingshu_parsed.json`).then((r) => r.json()),
      fetch(`${base}bonds_parsed.json`).then((r) => r.json()),
      fetch(`${base}equips_parsed.json`).then((r) => r.json()),
      fetch(`${base}season_modifiers.json`).then((r) => r.json()),
    ]);
    const built = window.SGZ.buildPool(generals, tactics, bingshu, bonds, equips, seasonMods);
    cachedPool = built.POOL;
    return cachedPool;
  })();

  return initPromise;
}

function teamToEngineArgs(team: TeamConfig) {
  const names = team.slots.map((s) => s.generalEngineName);
  const troop = TROOP_CN_TO_ENGINE[team.troop] || '騎';
  const bs = team.slots.map((s) =>
    [s.bingshuMain, s.bingshuSub1, s.bingshuSub2].filter(Boolean),
  );
  const eq = team.slots.map((s) => (s.equips && s.equips.length > 0 ? s.equips : null));
  // 50 级默认 50 属性点 + 每红 10 属性点
  const add = team.slots.map((s) => {
    const pts = Math.max(0, Math.floor((s.level || 50) / 10) * 10) + (s.redStars || 0) * 10;
    const key = STAT_CN_TO_ENGINE[s.allocStat] || 'force';
    return { [key]: pts };
  });
  const inh = team.slots.map((s) => {
    const arr = [s.tactic1Engine, s.tactic2Engine].filter(Boolean);
    return arr.length > 0 ? arr : null;
  });
  return { names, troop, bs, eq, add, inh, campLv: team.campLv || 0 };
}

export async function runSingleSeedBattle(
  teamA: TeamConfig,
  teamB: TeamConfig,
  seed: number,
  scenario: string | null = null,
): Promise<SingleBattleResult> {
  const POOL = await ensureEnginePool();
  const a = teamToEngineArgs(teamA);
  const b = teamToEngineArgs(teamB);

  const raw = withSeed(seed, () =>
    window.SGZ!.trace(
      POOL,
      a.names,
      b.names,
      a.troop,
      b.troop,
      a.bs,
      b.bs,
      a.eq,
      b.eq,
      a.add,
      b.add,
      a.inh,
      b.inh,
      scenario,
      a.campLv,
      b.campLv,
    ),
  );

  const outcome: 'win' | 'draw' | 'loss' = raw.kill ? (raw.winner === 'A' ? 'win' : 'loss') : 'draw';
  const translatedLog = (raw.log || []).map((entry: any) => ({
    r: entry.r ?? 0,
    t: translateLogText(String(entry.t ?? '')),
    etype: entry.etype,
    actor: entry.actor ? translateLogText(String(entry.actor)) : undefined,
  }));

  const translatedStats: SingleBattleResult['stats'] = {};
  if (Array.isArray(raw.stats)) {
    for (const unit of raw.stats as any[]) {
      const sideLabel = unit.side === '我' ? '我方' : unit.side === '敵' ? '对手' : '';
      const key = `${sideLabel ? `[${sideLabel}] ` : ''}${translateLogText(String(unit.name ?? ''))}`;
      translatedStats[key] = (Array.isArray(unit.rows) ? unit.rows : []).map((row: any) => ({
        tag: translateLogText(String(row.tag ?? '')),
        fires: row.fires ?? 0,
        dmg: Math.round(row.dmg ?? 0),
        heal: Math.round(row.heal ?? 0),
      }));
    }
  } else if (raw.stats && typeof raw.stats === 'object') {
    for (const [unitName, rows] of Object.entries(raw.stats as Record<string, any>)) {
      const list = Array.isArray(rows) ? rows : Array.isArray(rows?.rows) ? rows.rows : [];
      translatedStats[translateLogText(unitName)] = list.map((row: any) => ({
        tag: translateLogText(String(row.tag ?? '')),
        fires: row.fires ?? 0,
        dmg: Math.round(row.dmg ?? 0),
        heal: Math.round(row.heal ?? 0),
      }));
    }
  }

  return {
    seed,
    winner: raw.winner,
    outcome,
    judgeWinner: raw.winner,
    rounds: raw.rounds,
    kill: Boolean(raw.kill),
    remainA: Math.round(raw.remainA ?? 0),
    remainB: Math.round(raw.remainB ?? 0),
    log: translatedLog,
    stats: translatedStats,
  };
}

export async function runSeededBatch(
  teamA: TeamConfig,
  teamB: TeamConfig,
  count: number,
  startSeed: number,
  scenario: string | null = null,
  keepPerSeed = false,
): Promise<BatchSimSummary> {
  const POOL = await ensureEnginePool();
  const a = teamToEngineArgs(teamA);
  const b = teamToEngineArgs(teamB);

  let killA = 0;
  let killB = 0;
  let draw = 0;
  let judgeWinA = 0;
  let judgeWinB = 0;
  let totalRounds = 0;
  let sumRemainA = 0;
  let sumRemainB = 0;
  const seedResults: SingleBattleResult[] = [];

  for (let i = 0; i < count; i++) {
    const seed = startSeed + i;
    const raw = withSeed(seed, () =>
      window.SGZ!.fight(
        POOL,
        a.names,
        a.troop,
        b.names,
        b.troop,
        a.bs,
        b.bs,
        a.eq,
        b.eq,
        a.add,
        b.add,
        a.inh,
        b.inh,
        scenario,
        a.campLv,
        b.campLv,
        false,
      ),
    );
    const remainA = Math.round(raw.remainA ?? 0);
    const remainB = Math.round(raw.remainB ?? 0);
    if (raw.kill) {
      if (raw.winner === 'A') killA++;
      else killB++;
    } else {
      draw++;
    }
    if (raw.winner === 'A') judgeWinA++;
    else judgeWinB++;
    totalRounds += raw.rounds;
    sumRemainA += remainA;
    sumRemainB += remainB;

    if (keepPerSeed) {
      seedResults.push({
        seed,
        winner: raw.winner,
        outcome: raw.kill ? (raw.winner === 'A' ? 'win' : 'loss') : 'draw',
        judgeWinner: raw.winner,
        rounds: raw.rounds,
        kill: Boolean(raw.kill),
        remainA,
        remainB,
        log: [],
      });
    }
  }

  const startTroop = 30000;
  const avgRemainA = Math.round(sumRemainA / count);
  const avgRemainB = Math.round(sumRemainB / count);
  const lossA = Math.max(1, startTroop - avgRemainA);
  const lossB = Math.max(0, startTroop - avgRemainB);

  return {
    total: count,
    killA,
    killB,
    draw,
    judgeWinA,
    judgeWinB,
    winRateA: Number(((judgeWinA / count) * 100).toFixed(1)),
    strictWinRateA: Number(((killA / count) * 100).toFixed(1)),
    avgRounds: Number((totalRounds / count).toFixed(2)),
    avgRemainA,
    avgRemainB,
    exchangeRatio: Number((lossB / lossA).toFixed(2)),
    seedResults: keepPerSeed ? seedResults : undefined,
  };
}

export function getActiveBonds(team: TeamConfig): string[] {
  if (!window.SGZ) return [];
  const names = team.slots.map((s) => s.generalEngineName).filter(Boolean);
  try {
    const bonds = window.SGZ.activeBonds(names) || [];
    return bonds.map((b: any) => translateLogText(b.name || ''));
  } catch {
    return [];
  }
}
