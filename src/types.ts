export type Faction = '魏' | '蜀' | '吴' | '群' | '汉';
export type TroopCn = '骑' | '盾' | '弓' | '枪' | '器';
export type TroopEngine = '騎' | '盾' | '弓' | '槍' | '器';

export interface GeneralItem {
  id: string;
  engineName: string | null;
  name: string;
  faction: string;
  stars: number;
  cost: number;
  isSp: boolean;
  gender: string;
  affinity: Record<TroopCn, string>;
  stats: Record<string, number>;
  baseStats: Record<string, number>;
  growthStats: Record<string, number>;
  innateTactic: string;
  innateTacticEngine: string;
  availableBingshu: string[];
  avatarUrl: string | null;
  simSupported: boolean;
  source: string;
}

export interface TacticItem {
  id: string;
  engineName: string;
  name: string;
  source: string;
  learnable: boolean;
  kind: string;
  quality: string;
  activationRate: number | null;
  effectText: string;
  effectType: string;
  effectTarget: string;
  inheritedFrom: string;
  troopLimit: string[];
  releaseSeason: number | null;
  simSupported: boolean;
  effectCount: number;
  sourceRepo: string;
}

export interface BingshuItem {
  engineKey: string;
  category: string;
  categoryEngine: string;
  type: string;
  name: string;
  nameEngine: string;
  effectText: string;
  effectCount: number;
}

export interface EquipItem {
  id: string;
  engineName: string;
  name: string;
  type: string;
  typeEngine: string;
  exclusive: string | null;
  exclusiveEngine: string | null;
  equipItemName: string;
  effectText: string;
  imageUrl: string | null;
}

export interface BondItem {
  id: string;
  name: string;
  generals: string[];
  generalsEngine: string[];
  triggerCount: number;
  effectCount: number;
}

export interface LineupMemberTemplate {
  generalName: string;
  generalEngineName: string | null;
  faction: string;
  innateTactic: string;
  learnedTactics: {
    name: string;
    engineName: string | null;
    simSupported: boolean;
  }[];
  bingshu: {
    main: string;
    sub1: string | null;
    sub2: string | null;
  } | null;
  points: string;
  remark: string;
  simSupported: boolean;
}

export interface LineupTemplate {
  id: string;
  name: string;
  category: string;
  scenario: string;
  faction: string;
  rank: string;
  troop: TroopCn;
  updatedAt: string;
  members: LineupMemberTemplate[];
  canSimulate: boolean;
  source: string;
}

export interface ScenarioItem {
  id: string;
  name: string;
  description: string;
  coreMechanics: string[];
  exclusiveSkills: {
    name: string;
    type: string;
    effect: string;
  }[];
}

export interface StrategistItem {
  id: string;
  name: string;
  faction: string;
  skillName: string;
  type: string;
  target: string;
  effect: string;
  remark: string;
}

export interface DeductionRecipe {
  id: string;
  name: string;
  type: string;
  rate: string;
  target: string;
  desc: string;
}

export interface CatalogData {
  meta: {
    generatedAt: string;
    sources: { name: string; url: string; role: string }[];
    counts: {
      generals: number;
      simGenerals: number;
      tactics: number;
      simTactics: number;
      bingshu: number;
      equips: number;
      bonds: number;
      lineups: number;
      simLineups: number;
    };
  };
  generals: GeneralItem[];
  tactics: TacticItem[];
  bingshu: BingshuItem[];
  equips: EquipItem[];
  bonds: BondItem[];
  lineups: LineupTemplate[];
  scenarios: ScenarioItem[];
  strategists: StrategistItem[];
  deductionRecipes: DeductionRecipe[];
  formulaDoc: string;
  anchorsSummary: { id: string; title: string; note: string }[];
}

export interface TeamSlotConfig {
  generalEngineName: string;
  level: number;
  troops: number;
  redStars: number; // 0-5 红度（每红 +10 属性点）
  allocStat: '武力' | '智力' | '统率' | '速度';
  tactic1Engine: string;
  tactic2Engine: string;
  bingshuCategory: string; // e.g. '作战'
  bingshuMain: string;     // engineKey e.g. '作戰·一鼓作氣'
  bingshuSub1: string;     // engineKey
  bingshuSub2: string;     // engineKey
  equips: string[];        // engineNames of equip techs
  deductionNote?: {
    enabled: boolean;
    type: string;
    recipe: string;
    target: string;
  };
}

export interface TeamConfig {
  name: string;
  troop: TroopCn;
  campLv: number;
  slots: [TeamSlotConfig, TeamSlotConfig, TeamSlotConfig];
}

export interface SingleBattleResult {
  seed: number;
  winner: 'A' | 'B';
  outcome: 'win' | 'draw' | 'loss'; // win = kill B; loss = kill A; draw = 8 rounds reached
  judgeWinner: 'A' | 'B';
  rounds: number;
  kill: boolean;
  remainA: number;
  remainB: number;
  log: { r: number; t: string; etype?: string; actor?: string }[];
  stats?: Record<string, { tag: string; fires: number; dmg: number; heal: number }[]>;
}

export interface BatchSimSummary {
  total: number;
  killA: number;
  killB: number;
  draw: number;
  judgeWinA: number;
  judgeWinB: number;
  winRateA: number;      // 按判定胜率 (A 胜 + 优平)
  strictWinRateA: number; // 纯歼灭胜率
  avgRounds: number;
  avgRemainA: number;
  avgRemainB: number;
  exchangeRatio: number; // 战损比 = 敌方损失 / 我方损失
  seedResults?: SingleBattleResult[];
}

export type NavSection =
  | 'lineups'
  | 'builder'
  | 'simulator'
  | 'compare'
  | 'generals'
  | 'tactics'
  | 'equips'
  | 'strategists'
  | 'scenarios'
  | 'factors'
  | 'sources';
