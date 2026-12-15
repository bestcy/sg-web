import type {
  CatalogData,
  GeneralItem,
  LineupTemplate,
  TeamConfig,
  TeamSlotConfig,
  TroopCn,
} from '../types';

export const FACTION_STYLE: Record<string, { bg: string; text: string; border: string }> = {
  魏: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  蜀: { bg: 'bg-emerald-50', text: 'text-emerald-800', border: 'border-emerald-200' },
  吴: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
  群: { bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  汉: { bg: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200' },
};

export const AFFINITY_COLOR: Record<string, string> = {
  S: 'bg-[#B45309] text-white',
  A: 'bg-[#6D28D9] text-white',
  B: 'bg-[#1D4ED8] text-white',
  C: 'bg-[#64748B] text-white',
  D: 'bg-[#94A3B8] text-white',
};

export const TROOP_LIST: TroopCn[] = ['骑', '盾', '弓', '枪', '器'];

export function getTroopRestraint(troopA: TroopCn, troopB: TroopCn): {
  label: string;
  mult: number;
  tone: 'good' | 'bad' | 'neutral';
} {
  if (troopA === '器' && troopB !== '器') return { label: '被全兵种克制 (-15%)', mult: 0.85, tone: 'bad' };
  if (troopB === '器' && troopA !== '器') return { label: '克制器械 (+15%)', mult: 1.15, tone: 'good' };
  const beats: Record<string, string> = { 骑: '盾', 盾: '弓', 弓: '枪', 枪: '骑' };
  if (beats[troopA] === troopB) return { label: `${troopA}兵克制${troopB}兵 (+15%)`, mult: 1.15, tone: 'good' };
  if (beats[troopB] === troopA) return { label: `被${troopB}兵克制 (-15%)`, mult: 0.85, tone: 'bad' };
  return { label: '兵种均势 (×1.00)', mult: 1.0, tone: 'neutral' };
}

export function guessAllocStat(g: GeneralItem, pointsHint?: string): TeamSlotConfig['allocStat'] {
  if (pointsHint) {
    if (pointsHint.includes('速')) return '速度';
    if (pointsHint.includes('智')) return '智力';
    if (pointsHint.includes('统') || pointsHint.includes('統')) return '统率';
    if (pointsHint.includes('武')) return '武力';
  }
  const f = g.stats['武力'] || 0;
  const i = g.stats['智力'] || 0;
  const c = g.stats['统率'] || 0;
  if (i >= f && i >= c) return '智力';
  if (f >= i && f >= c) return '武力';
  return '统率';
}

export function defaultBingshuForGeneral(g: GeneralItem, catalog: CatalogData): {
  category: string;
  main: string;
  sub1: string;
  sub2: string;
} {
  const cat = g.availableBingshu[0] || '作战';
  const mains = catalog.bingshu.filter((b) => b.category === cat && b.type === '主兵书');
  const subs = catalog.bingshu.filter((b) => b.category === cat && b.type === '副兵书');
  return {
    category: cat,
    main: mains[0]?.engineKey || '',
    sub1: subs[0]?.engineKey || '',
    sub2: subs[1]?.engineKey || '',
  };
}

export function lineupToTeamConfig(lineup: LineupTemplate, catalog: CatalogData): TeamConfig {
  const genByEngine = new Map(
    catalog.generals.filter((g) => g.engineName).map((g) => [g.engineName!, g]),
  );
  const simGenerals = catalog.generals.filter((g) => g.simSupported && g.engineName);
  const learnableTactics = catalog.tactics.filter((t) => t.simSupported && t.learnable);

  const slots: TeamSlotConfig[] = [0, 1, 2].map((idx) => {
    const m = lineup.members[idx];
    const g =
      (m?.generalEngineName ? genByEngine.get(m.generalEngineName) : undefined) ||
      simGenerals[idx];

    const fallbackBs = defaultBingshuForGeneral(g, catalog);
    let bsCat = fallbackBs.category;
    let bsMain = fallbackBs.main;
    let bsSub1 = fallbackBs.sub1;
    let bsSub2 = fallbackBs.sub2;

    if (m?.bingshu?.main) {
      const foundMain = catalog.bingshu.find((b) => b.engineKey === m.bingshu!.main);
      if (foundMain) {
        bsCat = foundMain.category;
        bsMain = foundMain.engineKey;
        bsSub1 = m.bingshu.sub1 || '';
        bsSub2 = m.bingshu.sub2 || '';
      }
    }

    const t1 = m?.learnedTactics?.[0]?.engineName || learnableTactics[0]?.engineName || '';
    const t2 = m?.learnedTactics?.[1]?.engineName || learnableTactics[1]?.engineName || '';

    return {
      generalEngineName: g.engineName!,
      level: 50,
      troops: 10000,
      redStars: 0,
      allocStat: guessAllocStat(g, m?.points),
      tactic1Engine: t1,
      tactic2Engine: t2,
      bingshuCategory: bsCat,
      bingshuMain: bsMain,
      bingshuSub1: bsSub1,
      bingshuSub2: bsSub2,
      equips: [],
      deductionNote: {
        enabled: false,
        type: '主动',
        recipe: '金破阵+银必中+银增伤',
        target: '敌军群体（2人）',
      },
    };
  });

  return {
    name: lineup.name,
    troop: lineup.troop,
    campLv: 10,
    slots: slots as [TeamSlotConfig, TeamSlotConfig, TeamSlotConfig],
  };
}

export function getDisplayBingshu(engineKey: string, catalog: CatalogData): string {
  const found = catalog.bingshu.find((b) => b.engineKey === engineKey);
  return found ? found.name : engineKey.split('·')[1] || engineKey;
}
