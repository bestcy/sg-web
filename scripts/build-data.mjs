import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as OpenCC from 'opencc-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW = path.join(ROOT, 'raw-data');
const OUT_DATA = path.join(ROOT, 'public', 'data');
const OUT_ENGINE = path.join(OUT_DATA, 'engine');

fs.mkdirSync(OUT_ENGINE, { recursive: true });

const rawConvert = OpenCC.Converter({ from: 'tw', to: 'cn' });

// Domain-specific SGZ terminology fixes after OpenCC tw->cn
const SGZ_FIXES = [
  [/於吉/g, '于吉'],
  [/於禁/g, '于禁'],
  [/鐘會/g, '钟会'],
  [/鐘繇/g, '钟繇'],
  [/薑維/g, '姜维'],
  [/呂布/g, '吕布'],
  [/呂蒙/g, '吕蒙'],
  [/呂玲綺/g, '吕玲绮'],
  [/SP\s+/g, 'SP'],
  [/機鑑先識/g, '机鉴先识'],
  [/机鉴先识/g, '机鉴先识'],
  [/奪魂挾魄/g, '夺魂挟魄'],
  [/奪魂夾魄/g, '夺魂挟魄'],
  [/撫輯軍民/g, '抚辑军民'],
  [/暫避其鋒/g, '暂避其锋'],
  [/草船借箭/g, '草船借箭'],
  [/刮骨療毒/g, '刮骨疗毒'],
  [/當鋒摧決/g, '当锋摧决'],
  [/掣刀斫敵/g, '掣刀斫敌'],
  [/威謀靡亢/g, '威谋靡亢'],
  [/威謀糜亢/g, '威谋靡亢'],
  [/熯天熾地/g, '熯天炽地'],
  [/眾志成城/g, '众志成城'],
  [/上兵伐謀/g, '上兵伐谋'],
  [/破軍威勝/g, '破军威胜'],
  [/橫掃千軍/g, '横扫千军'],
  [/臥薪嘗膽/g, '卧薪尝胆'],
  [/萬箭齊發/g, '万箭齐发'],
  [/臨機制勝/g, '临机制胜'],
  [/竭力佐謀/g, '竭力佐谋'],
  [/鋒矢陣/g, '锋矢阵'],
  [/三勢陣/g, '三势阵'],
  [/潛龍陣/g, '潜龙阵'],
  [/武鋒陣/g, '武锋阵'],
  [/八門金鎖陣/g, '八门金锁阵'],
  [/箕形陣/g, '箕形阵'],
  [/形一陣/g, '形一阵'],
  [/藤甲兵/g, '藤甲兵'],
  [/陷陣營/g, '陷阵营'],
  [/錦帆軍/g, '锦帆军'],
  [/無當飛軍/g, '无当飞军'],
  [/大戟士/g, '大戟士'],
  [/白毦兵/g, '白毦兵'],
  [/青州兵/g, '青州兵'],
  [/西涼鐵騎/g, '西凉铁骑'],
  [/虎豹騎/g, '虎豹骑'],
  [/象兵/g, '象兵'],
  [/飛熊軍/g, '飞熊军'],
  [/解煩衛/g, '解烦卫'],
  [/丹陽兵/g, '丹阳兵'],
  [/先登死士/g, '先登死士'],
  [/皇甫嵩/g, '皇甫嵩'],
  [/荀彧/g, '荀彧'],
  [/荀攸/g, '荀攸'],
  [/賈詡/g, '贾诩'],
  [/諸葛亮/g, '诸葛亮'],
  [/龐統/g, '庞统'],
  [/龐德/g, '庞德'],
  [/馬超/g, '马超'],
  [/趙雲/g, '赵云'],
  [/關羽/g, '关羽'],
  [/張飛/g, '张飞'],
  [/張遼/g, '张辽'],
  [/張角/g, '张角'],
  [/劉備/g, '刘备'],
  [/孫權/g, '孙权'],
  [/孫尚香/g, '孙尚香'],
  [/周瑜/g, '周瑜'],
  [/陸遜/g, '陆逊'],
  [/魯肅/g, '鲁肃'],
  [/太史慈/g, '太史慈'],
  [/甘寧/g, '甘宁'],
  [/許攸/g, '许攸'],
  [/滿寵/g, '满宠'],
  [/司馬懿/g, '司马懿'],
  [/夏侯淵/g, '夏侯渊'],
  [/夏侯惇/g, '夏侯惇'],
  [/郝昭/g, '郝昭'],
  [/鄧艾/g, '邓艾'],
  [/陳宮/g, '陈宫'],
  [/袁紹/g, '袁绍'],
  [/袁術/g, '袁术'],
  [/左慈/g, '左慈'],
  [/華佗/g, '华佗'],
  [/貂蟬/g, '貂蝉'],
  [/蔡文姬/g, '蔡文姬'],
  [/關銀屏/g, '关银屏'],
  [/關興/g, '关兴'],
  [/張苞/g, '张苞'],
  [/魏延/g, '魏延'],
  [/馬忠/g, '马忠'],
  [/朵思大王/g, '朵思大王'],
  [/公孫瓚/g, '公孙瓒'],
  [/程昱/g, '程昱'],
  [/程普/g, '程普'],
  [/朱儁/g, '朱儁'],
  [/法正/g, '法正'],
  [/黃月英/g, '黄月英'],
  [/黃忠/g, '黄忠'],
  [/徐庶/g, '徐庶'],
  [/徐晃/g, '徐晃'],
  [/典韋/g, '典韦'],
  [/許褚/g, '许褚'],
  [/郭嘉/g, '郭嘉'],
  [/曹純/g, '曹纯'],
  [/曹仁/g, '曹仁'],
  [/曹丕/g, '曹丕'],
  [/凌統/g, '凌统'],
  [/周泰/g, '周泰'],
  [/孫堅/g, '孙坚'],
  [/孫策/g, '孙策'],
  [/顏良/g, '颜良'],
  [/文醜/g, '文丑'],
  [/高順/g, '高顺'],
  [/沮授/g, '沮授'],
  [/田豐/g, '田丰'],
  [/孟獲/g, '孟获'],
  [/祝融夫人/g, '祝融夫人'],
  [/禿髮樹機能/g, '秃发树机能'],
  [/異族/g, '异族'],
  [/異/g, '异'],
];

function toCn(str) {
  if (typeof str !== 'string' || !str) return str || '';
  let s = rawConvert(str);
  for (const [re, rep] of SGZ_FIXES) s = s.replace(re, rep);
  return s;
}

function normKey(str) {
  return toCn(str || '').replace(/[\s·\-_'’"“”()（）]/g, '').toLowerCase();
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

// 1. Copy verbatim engine JSON files for 100% engine.js parity
const ENGINE_FILES = [
  'generals.json',
  'tactics_parsed.json',
  'bingshu_parsed.json',
  'bonds_parsed.json',
  'equips_parsed.json',
  'season_modifiers.json',
];
for (const f of ENGINE_FILES) {
  fs.copyFileSync(
    path.join(RAW, 'sgs-pei-jiang', f),
    path.join(OUT_ENGINE, f),
  );
}

// 2. Load all raw datasets
const ejGenerals = readJson(path.join(RAW, 'sgs-pei-jiang', 'generals.json'));
const ejTactics = readJson(path.join(RAW, 'sgs-pei-jiang', 'tactics.json'));
const ejTacticsParsed = readJson(path.join(RAW, 'sgs-pei-jiang', 'tactics_parsed.json'));
const ejBingshu = readJson(path.join(RAW, 'sgs-pei-jiang', 'bingshu.json'));
const ejBingshuParsed = readJson(path.join(RAW, 'sgs-pei-jiang', 'bingshu_parsed.json'));
const ejBonds = readJson(path.join(RAW, 'sgs-pei-jiang', 'bonds_parsed.json'));
const ejEquipsParsed = readJson(path.join(RAW, 'sgs-pei-jiang', 'equips_parsed.json'));
const ejEquipsSource = readJson(path.join(RAW, 'sgs-pei-jiang', 'equips_effects_source.json'));
const ejScenarios = readJson(path.join(RAW, 'sgs-pei-jiang', 'scenarios.json'));
const ejAnchors = readJson(path.join(RAW, 'sgs-pei-jiang', 'calibration_anchors.json'));
const ejFormulaMd = fs.readFileSync(path.join(RAW, 'sgs-pei-jiang', 'formula.md'), 'utf8');

const spGenerals = readJson(path.join(RAW, 'sgsz-planner', 'generals.json')).generals || [];
const spTactics = readJson(path.join(RAW, 'sgsz-planner', 'tactics.json')).tactics || [];
const spTemplates = readJson(path.join(RAW, 'sgsz-planner', 'team-templates.json')).teams || [];
const spBingshu = readJson(path.join(RAW, 'sgsz-planner', 'bingshu.json')).branches || [];

const sdHeros = readJson(path.join(RAW, 'sanguodata', 'heros-v2.json'));
const sdSkills = readJson(path.join(RAW, 'sanguodata', 'skills.json'));
const sdEquips = readJson(path.join(RAW, 'sanguodata', 'equips.json'));

// Build lookup maps from sanguodata (Simplified Chinese + image URLs)
const sdHeroMap = new Map();
for (const h of sdHeros) {
  sdHeroMap.set(normKey(h.name), h);
}
const sdSkillMap = new Map();
for (const s of sdSkills) {
  sdSkillMap.set(normKey(s.name), s);
}
const sdEquipList = sdEquips;

// 3. Build Generals catalog
const generalByNorm = new Map();
const generals = [];

for (const g of ejGenerals) {
  const cnName = toCn(g.name);
  const nk = normKey(cnName);
  const sd = sdHeroMap.get(nk);
  const entry = {
    id: nk,
    engineName: g.name,
    name: cnName,
    faction: toCn(g.faction),
    stars: g.stars || 5,
    cost: g.cost || 6,
    isSp: Boolean(g.isSp || /^SP/i.test(cnName)),
    gender: g.gender || 'Male',
    affinity: {
      骑: g.affinity?.['騎'] || 'C',
      盾: g.affinity?.['盾'] || 'C',
      弓: g.affinity?.['弓'] || 'C',
      枪: g.affinity?.['槍'] || 'C',
      器: g.affinity?.['器'] || 'C',
    },
    stats: {
      武力: g.stats?.['武力'] ?? 0,
      智力: g.stats?.['智力'] ?? 0,
      统率: g.stats?.['統率'] ?? 0,
      速度: g.stats?.['速度'] ?? 0,
      政治: g.stats?.['政治'] ?? 0,
      魅力: g.stats?.['魅力'] ?? 0,
    },
    baseStats: {
      武力: g.baseStats?.['武力'] ?? 0,
      智力: g.baseStats?.['智力'] ?? 0,
      统率: g.baseStats?.['統率'] ?? 0,
      速度: g.baseStats?.['速度'] ?? 0,
      政治: g.baseStats?.['政治'] ?? 0,
      魅力: g.baseStats?.['魅力'] ?? 0,
    },
    growthStats: {
      武力: g.growthStats?.['武力'] ?? 0,
      智力: g.growthStats?.['智力'] ?? 0,
      统率: g.growthStats?.['統率'] ?? 0,
      速度: g.growthStats?.['速度'] ?? 0,
      政治: g.growthStats?.['政治'] ?? 0,
      魅力: g.growthStats?.['魅力'] ?? 0,
    },
    innateTactic: toCn(g.tactic || ''),
    innateTacticEngine: g.tactic || '',
    availableBingshu: (g.availableBingshu || []).map(toCn),
    avatarUrl: sd?.avatarUrl || null,
    simSupported: true,
    source: 'sgs-pei-jiang',
  };
  generals.push(entry);
  generalByNorm.set(nk, entry);
}

// Add extra newer generals from sgsz-planner (e.g., 无双曹丕 etc.) for encyclopedia completeness
for (const sg of spGenerals) {
  const cnName = toCn(sg.name);
  const nk = normKey(cnName);
  if (generalByNorm.has(nk)) continue;
  const sd = sdHeroMap.get(nk);
  const entry = {
    id: sg.id || nk,
    engineName: null,
    name: cnName,
    faction: toCn(sg.camp || '群'),
    stars: 5,
    cost: sg.cost || 6,
    isSp: /^SP/i.test(cnName),
    gender: 'Male',
    affinity: {
      骑: sg.apt?.['騎'] || 'C',
      盾: sg.apt?.['盾'] || 'C',
      弓: sg.apt?.['弓'] || 'C',
      枪: sg.apt?.['槍'] || 'C',
      器: sg.apt?.['器械'] || sg.apt?.['器'] || 'C',
    },
    stats: { 武力: 0, 智力: 0, 统率: 0, 速度: 0, 政治: 0, 魅力: 0 },
    baseStats: { 武力: 0, 智力: 0, 统率: 0, 速度: 0, 政治: 0, 魅力: 0 },
    growthStats: { 武力: 0, 智力: 0, 统率: 0, 速度: 0, 政治: 0, 魅力: 0 },
    innateTactic: toCn(sg.innate || '待补充'),
    innateTacticEngine: '',
    availableBingshu: ['作战', '虚实', '军形', '九变'],
    avatarUrl: sd?.avatarUrl || null,
    simSupported: false,
    source: 'sgsz-planner',
  };
  generals.push(entry);
  generalByNorm.set(nk, entry);
}

// 4. Build Tactics catalog
const parsedTacticMap = new Map();
for (const tp of ejTacticsParsed) {
  parsedTacticMap.set(tp.nameZh, tp);
}

const SOURCE_MAP = {
  INHERITANCE: '传承',
  EVENT: '事件',
  INNATE: '自带',
  SELF: '自带',
  DEDUCTION: '推演',
};
const KIND_MAP = {
  ACTIVE: '主动',
  COMMAND: '指挥',
  PASSIVE: '被动',
  ASSAULT: '突击',
  CHARGE: '突击',
  FORMATION: '阵法',
  TROOP: '兵种',
  active: '主动',
  cmd: '指挥',
  passive: '被动',
  charge: '突击',
  formation: '阵法',
  troop: '兵种',
};
const TROOP_MAP = {
  CAVALRY: '骑',
  SHIELD: '盾',
  BOW: '弓',
  SPEAR: '枪',
  SIEGE: '器',
};

const tacticByNorm = new Map();
const tactics = [];

// Identify which tactics are innate to any general
const innateSet = new Set(ejGenerals.map((g) => g.tactic).filter(Boolean));

for (const t of ejTactics) {
  const engineName = t.nameZh;
  const cnName = toCn(engineName);
  const nk = normKey(cnName);
  const parsed = parsedTacticMap.get(engineName);
  const sd = sdSkillMap.get(nk);
  const isInnate = innateSet.has(engineName) && t.source !== 'INHERITANCE' && t.source !== 'EVENT';
  const sourceLabel = SOURCE_MAP[t.source] || (isInnate ? '自带' : '传承');
  const kindLabel = KIND_MAP[t.kind] || KIND_MAP[parsed?.type] || '主动';

  const entry = {
    id: t.id || nk,
    engineName,
    name: cnName,
    source: sourceLabel,
    learnable: sourceLabel === '传承' || sourceLabel === '事件' || Boolean(t.inheritedFrom) || Boolean(t.exchangeCondition),
    kind: kindLabel,
    quality: t.quality || 'S',
    activationRate: t.activationRate ?? parsed?.rate ?? null,
    effectText: sd?.description || toCn(t.effectText || ''),
    effectType: toCn(t.effectType || ''),
    effectTarget: toCn(t.effectTarget || ''),
    inheritedFrom: toCn(t.inheritedFrom || (Array.isArray(t.sources) ? t.sources.join('、') : '')),
    troopLimit: (t.troopLimit || []).map((x) => TROOP_MAP[x] || toCn(x)),
    releaseSeason: t.releaseSeason ?? null,
    simSupported: Boolean(parsed && parsed.type !== 'none'),
    effectCount: parsed?.effects?.length || 0,
    sourceRepo: 'sgs-pei-jiang',
  };
  tactics.push(entry);
  tacticByNorm.set(nk, entry);
}

// Include parsed-only tactics not in tactics.json
for (const tp of ejTacticsParsed) {
  const cnName = toCn(tp.nameZh);
  const nk = normKey(cnName);
  if (tacticByNorm.has(nk)) continue;
  const sd = sdSkillMap.get(nk);
  const entry = {
    id: nk,
    engineName: tp.nameZh,
    name: cnName,
    source: innateSet.has(tp.nameZh) ? '自带' : '传承',
    learnable: !innateSet.has(tp.nameZh),
    kind: KIND_MAP[tp.type] || '主动',
    quality: 'S',
    activationRate: tp.rate ?? null,
    effectText: sd?.description || toCn(tp._note || '已收录至战斗引擎原语库'),
    effectType: '',
    effectTarget: '',
    inheritedFrom: '',
    troopLimit: ['骑', '盾', '弓', '枪', '器'],
    releaseSeason: null,
    simSupported: tp.type !== 'none',
    effectCount: tp.effects?.length || 0,
    sourceRepo: 'sgs-pei-jiang',
  };
  tactics.push(entry);
  tacticByNorm.set(nk, entry);
}

// 5. Build Bingshu catalog
const bingshuTextMap = new Map();
for (const b of ejBingshu) {
  bingshuTextMap.set(`${b.category}·${b.name}`, b.effectText);
}
const bingshuByEngineKey = new Map();
const bingshu = ejBingshuParsed.map((b) => {
  const engineKey = `${b.category}·${b.name}`;
  const item = {
    engineKey,
    category: toCn(b.category),
    categoryEngine: b.category,
    type: toCn(b.type),
    name: toCn(b.name),
    nameEngine: b.name,
    effectText: toCn(bingshuTextMap.get(engineKey) || ''),
    effectCount: b.effects?.length || 0,
  };
  bingshuByEngineKey.set(engineKey, item);
  return item;
});

// 6. Build Equips catalog
const equipTextByName = new Map();
const equipItemByName = new Map();
for (const [k, list] of Object.entries(ejEquipsSource)) {
  if (!Array.isArray(list)) continue;
  for (const row of list) {
    const rawName = row['特技名稱'];
    if (rawName) {
      equipTextByName.set(rawName, row['效果說明'] || '');
      equipItemByName.set(rawName, row['限定裝備_武將'] || '');
    }
  }
}

const equips = ejEquipsParsed.map((eq, idx) => {
  const cnName = toCn(eq.name);
  const cnType = toCn(eq.type);
  const cnExclusive = eq.exclusive ? toCn(eq.exclusive) : null;
  const cnItem = toCn(equipItemByName.get(eq.name) || '');
  const cnDesc = toCn(equipTextByName.get(eq.name) || '');
  // Match image from sanguodata equips by checking if description contains tech name
  const matchedSd = sdEquipList.find(
    (sde) => sde.description?.includes(cnName) || (cnItem && cnItem.includes(sde.name)),
  );
  return {
    id: `${eq.type}-${eq.name}-${idx}`,
    engineName: eq.name,
    name: cnName,
    type: cnType,
    typeEngine: eq.type,
    exclusive: cnExclusive,
    exclusiveEngine: eq.exclusive || null,
    equipItemName: cnItem,
    effectText: cnDesc,
    imageUrl: matchedSd?.imageUrl || null,
  };
});

// 7. Build Bonds catalog
const bonds = ejBonds.map((b, idx) => ({
  id: `bond-${idx}`,
  name: toCn(b.name),
  generals: (b.generals || []).map(toCn),
  generalsEngine: b.generals || [],
  triggerCount: b.triggerCount || 3,
  effectCount: b.effects?.length || 0,
}));

// 8. Build Lineups catalog (Curated classic teams + 128 templates from sgsz-planner)
const spTacticIdToCn = new Map();
for (const t of spTactics) {
  spTacticIdToCn.set(t.id, toCn(t.name));
}

const spBingshuBranchMap = new Map();
const spBingshuPrimaryMap = new Map();
const spBingshuSubMap = new Map();
for (const br of spBingshu) {
  spBingshuBranchMap.set(br.id, br.name); // Traditional category name!
  for (const p of br.primary || []) spBingshuPrimaryMap.set(p.id, `${br.name}·${p.name}`);
  for (const s of br.secondary || []) spBingshuSubMap.set(s.id, `${br.name}·${s.name}`);
}

function guessTroop(title, members) {
  if (/骑|騎/.test(title)) return '骑';
  if (/盾/.test(title)) return '盾';
  if (/弓/.test(title)) return '弓';
  if (/枪|槍/.test(title)) return '枪';
  if (/器/.test(title)) return '器';
  // Check remarks for 宝物
  const remarks = members.map((m) => m.remark || '').join(' ');
  if (/弓寶|弓宝/.test(remarks)) return '弓';
  if (/盾寶|盾宝/.test(remarks)) return '盾';
  if (/槍寶|枪宝/.test(remarks)) return '枪';
  if (/騎寶|骑宝/.test(remarks)) return '骑';
  // Best average affinity
  const scores = { 骑: 0, 盾: 0, 弓: 0, 枪: 0 };
  const val = { S: 4, A: 3, B: 2, C: 1, D: 0 };
  for (const m of members) {
    const g = generalByNorm.get(normKey(m.generalName));
    if (!g) continue;
    for (const tr of Object.keys(scores)) scores[tr] += val[g.affinity[tr]] || 0;
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

function resolveMember(rawName, learnedCnNames, bsObj, points, remark) {
  const cnGen = toCn(rawName);
  const g = generalByNorm.get(normKey(cnGen));
  const learned = (learnedCnNames || []).slice(0, 2).map((tn) => {
    const cnT = toCn(tn);
    const tObj = tacticByNorm.get(normKey(cnT));
    return {
      name: tObj?.name || cnT,
      engineName: tObj?.engineName || null,
      simSupported: Boolean(tObj?.simSupported),
    };
  });
  return {
    generalName: g?.name || cnGen,
    generalEngineName: g?.engineName || null,
    faction: g?.faction || '群',
    innateTactic: g?.innateTactic || '',
    learnedTactics: learned,
    bingshu: bsObj || null,
    points: toCn(points || ''),
    remark: toCn(remark || ''),
    simSupported: Boolean(g?.simSupported),
  };
}

// Curated showcase lineups matching Images 1, 3, 4 (S1 蜀枪/魏盾 + 皇马枪/五谋骑/新麒麟弓/法官盾 etc.)
const curatedRaw = [
  {
    id: 'curated-huangma',
    name: '皇马枪 · 赛季主流',
    category: '赛季配法',
    scenario: '龙舆争衡',
    faction: '群',
    rank: 'T0',
    troop: '枪',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('SP马超', ['当锋摧决', '速乘其利'], { main: '作戰·一鼓作氣', sub1: '作戰·勝戰', sub2: '作戰·執銳' }, '全速/速武', '踩踏、无双'),
      resolveMember('SP皇甫嵩', ['草船借箭', '抚辑军民'], { main: '軍形·惜兵愛民', sub1: '軍形·守勢', sub2: '軍形·防備' }, '全统', '援护甲'),
      resolveMember('许攸', ['解烦卫', '临危救主'], { main: '軍形·惜兵愛民', sub1: '軍形·守勢', sub2: '軍形·防備' }, '全智', '灵动'),
    ],
  },
  {
    id: 'curated-wumouqi',
    name: '五谋骑 · 富贵体系',
    category: '主流体系',
    scenario: '龙舆争衡',
    faction: '魏',
    rank: 'T0',
    troop: '骑',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('SP荀彧', ['竭力佐谋', '刮骨疗毒'], { main: '九變·援其必攻', sub1: '九變·勵軍', sub2: '九變·掩虛' }, '全智/1速', '灵动'),
      resolveMember('SP郭嘉', ['夺魂挟魄', '当锋摧决'], { main: '作戰·奇正相生', sub1: '作戰·文韜', sub2: '作戰·藏刀' }, '全智', '奇略'),
      resolveMember('贾诩', ['伪书相间', '暂避其锋'], { main: '虛實·以治擊亂', sub1: '虛實·神機', sub2: '虛實·鬼謀' }, '全智', '援助'),
    ],
  },
  {
    id: 'curated-qilin',
    name: '新麒麟弓 · 蜀智常青',
    category: '主流体系',
    scenario: '龙舆争衡',
    faction: '蜀',
    rank: 'T0',
    troop: '弓',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('姜维', ['夺魂挟魄', '杯蛇鬼车'], { main: '作戰·蠻勇非勇', sub1: '作戰·文韜', sub2: '作戰·執銳' }, '全智', '行雨'),
      resolveMember('庞统', ['太平道法', '无当飞军'], { main: '虛實·後發先至', sub1: '虛實·鬼謀', sub2: '虛實·將威' }, '全智', '灵动'),
      resolveMember('诸葛亮', ['八门金锁阵', '刮骨疗毒'], { main: '九變·援其必攻', sub1: '九變·勵軍', sub2: '九變·馳援' }, '全智', '援护甲'),
    ],
  },
  {
    id: 'curated-s1-shuqiang',
    name: 'S1 经典蜀枪（对照基准）',
    category: '历史参考',
    scenario: 'S1 经典赛季',
    faction: '蜀',
    rank: 'T1',
    troop: '枪',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('诸葛亮', ['夺魂挟魄', '杯蛇鬼车'], { main: '虛實·攻其不備', sub1: '虛實·鬼謀', sub2: '虛實·將威' }, '全智', '可换刮骨疗毒对照'),
      resolveMember('赵云', ['破阵摧坚', '卧薪尝胆'], { main: '虛實·以治擊亂', sub1: '虛實·鬼謀', sub2: '虛實·將威' }, '全武', '洞察核心'),
      resolveMember('张飞', ['盛气凌敌', '横扫千军'], { main: '作戰·勝而益強', sub1: '作戰·勝戰', sub2: '作戰·執銳' }, '武速', '雄烈'),
    ],
  },
  {
    id: 'curated-s1-weidun',
    name: 'S1 经典魏盾（对照基准）',
    category: '历史参考',
    scenario: 'S1 经典赛季',
    faction: '魏',
    rank: 'T1',
    troop: '盾',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('司马懿', ['用武通神', '士别三日'], { main: '軍形·惜兵愛民', sub1: '軍形·守勢', sub2: '軍形·勇毅' }, '全智', '后期核爆'),
      resolveMember('曹操', ['藤甲兵', '暂避其锋'], { main: '軍形·嚴陣以待', sub1: '軍形·守勢', sub2: '軍形·防備' }, '全智/统', '奸雄、援护甲'),
      resolveMember('满宠', ['锋矢阵', '刮骨疗毒'], { main: '九變·援其必攻', sub1: '九變·掩虛', sub2: '九變·勵軍' }, '全智', '镇扼防拒'),
    ],
  },
  {
    id: 'curated-faguandun',
    name: '法官盾 · 顶配三仙变种',
    category: '主流体系',
    scenario: '龙舆争衡',
    faction: '蜀',
    rank: 'T0',
    troop: '盾',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('SP法正', ['蓄势待发', '刮骨疗毒'], { main: '九變·援其必攻', sub1: '九變·百戰', sub2: '九變·勵軍' }, '全智', '灵动'),
      resolveMember('SP马超', ['掣刀斫敌', '疾风骤雨'], { main: '作戰·勝而益強', sub1: '作戰·武略', sub2: '作戰·執銳' }, '武速', '盾宝物'),
      resolveMember('关羽', ['潜龙阵', '草船借箭'], { main: '虛實·後發先至', sub1: '虛實·合變', sub2: '虛實·鬼謀' }, '武统', '武圣'),
    ],
  },
  {
    id: 'curated-hedan',
    name: '袁术核弹弓 · 特色爆发',
    category: '黑科技',
    scenario: '龙舆争衡',
    faction: '群',
    rank: 'T1',
    troop: '弓',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('袁术', ['破军威胜', '横扫千军'], { main: '虛實·以治擊亂', sub1: '虛實·鬼謀', sub2: '虛實·將威' }, '全武', '玉玺爆发'),
      resolveMember('SP朱儁', ['无当飞军', '焰逐风飞'], { main: '虛實·以治擊亂', sub1: '虛實·神機', sub2: '虛實·將威' }, '全智', '镇压黄巾'),
      resolveMember('周泰', ['锋矢阵', '抚辑军民'], { main: '軍形·守而有道', sub1: '軍形·守勢', sub2: '軍形·防備' }, '全统', '弓宝物'),
    ],
  },
  {
    id: 'curated-kangkai',
    name: '虎臣甘太程 · 高性价比快攻',
    category: '特色配法',
    scenario: '常规剧本',
    faction: '吴',
    rank: 'T1',
    troop: '弓',
    updatedAt: '2026-12-08',
    members: [
      resolveMember('甘宁', ['破军威胜', '避实击虚'], { main: '虛實·以治擊亂', sub1: '虛實·鬼謀', sub2: '虛實·將威' }, '全武', '会心爆发'),
      resolveMember('太史慈', ['折冲御侮', '当锋摧决'], { main: '作戰·一鼓作氣', sub1: '作戰·勝戰', sub2: '作戰·武略' }, '武速', '连击破防'),
      resolveMember('周泰', ['盛气凌敌', '锦帆军'], { main: '軍形·守而有道', sub1: '軍形·守勢', sub2: '軍形·防備' }, '全统', '肉身增伤'),
    ],
  },
];

const lineups = curatedRaw.map((l) => ({
  ...l,
  canSimulate: l.members.length === 3 && l.members.every((m) => m.simSupported),
  source: 'builtin',
}));

// Convert 128 templates from sgsz-planner
for (const tpl of spTemplates) {
  const title = toCn(tpl.title || '');
  const scenario = toCn(tpl.scenario || '常规剧本');
  const members = (tpl.members || []).slice(0, 3).map((m) => {
    const learnedNames = (m.learned || []).map((id) => spTacticIdToCn.get(id) || toCn(id));
    let bsObj = null;
    if (m.bingshu) {
      const mainKey = spBingshuPrimaryMap.get(m.bingshu.primary);
      const subs = (m.bingshu.secondary || []).map((sid) => spBingshuSubMap.get(sid)).filter(Boolean);
      if (mainKey && bingshuByEngineKey.has(mainKey)) {
        bsObj = {
          main: mainKey,
          sub1: subs[0] && bingshuByEngineKey.has(subs[0]) ? subs[0] : null,
          sub2: subs[1] && bingshuByEngineKey.has(subs[1]) ? subs[1] : null,
        };
      }
    }
    return resolveMember(m.generalName, learnedNames, bsObj, m.points, m.remark);
  });

  const rank = tpl.rank || 'T1';
  let category = '主流体系';
  if (scenario && scenario !== '常规剧本' && scenario !== '常規劇本') category = '赛季配法';
  else if (rank === 'T2' || /黑科技|核弹|核彈/.test(title)) category = '黑科技';
  else if (/碰瓷|开荒|開荒|群弓|三势|三勢/.test(title)) category = '特色配法';

  lineups.push({
    id: tpl.id,
    name: title,
    category,
    scenario,
    faction: toCn(tpl.country || members[0]?.faction || '群'),
    rank,
    troop: guessTroop(title, members),
    updatedAt: '2026-11-12',
    members,
    canSimulate: members.length === 3 && members.every((m) => m.simSupported),
    source: 'sgsz-planner',
  });
}

// 9. Scenarios + Curated Strategists (军师技) + Deduction Tactics (推演战法)
const scenarios = [
  {
    id: 'pk_longyu',
    name: '龙舆争衡（当前热门剧本）',
    description: '引入推演战法自定义词条系统、军师技与阵营协同玩法，允许按队伍结构自由组合金/银/铜词条打造专属战法。',
    coreMechanics: ['推演战法自定义词条', '军师技出阵联动', '多阵容共存与兵种切换'],
    exclusiveSkills: [
      { name: '推演战法', type: '自定义战法', effect: '可选择主动/指挥/突击/被动框架，搭配金/银词条（如金破阵、银必中、银先攻、金治疗等）定制战法。' },
      { name: '军师技联动', type: '军师系统', effect: '出征前委任军师，提供战前增益、战法强化或沙盘策略效果。' },
    ],
  },
  ...ejScenarios.map((s) => ({
    id: s.id,
    name: toCn(s.name),
    description: toCn(s.description),
    coreMechanics: (s.coreMechanics || []).map(toCn),
    exclusiveSkills: (s.exclusiveSkills || []).map((sk) => ({
      name: toCn(sk.name),
      type: toCn(sk.type),
      effect: toCn(sk.effect),
    })),
  })),
];

const strategists = [
  { id: 'str-diaochan', name: '貂蝉', faction: '群', skillName: '闭月羞花 / 无双联动', type: '战斗强化', target: '吕布/我军部队', effect: '特定剧本（如兖州之战）下可联动吕布将「天下无双」替换为「无双飞将」，对敌军全体依次决斗。', remark: '热门核弹流/吕布体系核心军师' },
  { id: 'str-zhugeliang', name: '诸葛亮', faction: '蜀', skillName: '锦囊妙计', type: '指令策略', target: '己方大营/行军部队', effect: '提前布置八卦阵与锦囊，提升行军与驻守容错率，降低战损。', remark: '万金油防御与拉扯型军师' },
  { id: 'str-zhouyu', name: '周瑜', faction: '吴', skillName: '火攻计', type: '沙盘/灼烧', target: '敌方地块/部队', effect: '对目标区域施加火攻或强化灼烧系队伍（嘟嘟/陆逊/吴枪）的谋略联动。', remark: '火攻与克制藤甲体系常用' },
  { id: 'str-simayi', name: '司马懿', faction: '魏', skillName: '鹰视狼顾·筹谋', type: '后期增益', target: '己方盾/慢速队', effect: '增强己方前中期减伤与拖回合能力，契合太尉盾与魏法骑。', remark: '慢速反击与多穿体系优选' },
  { id: 'str-guojia', name: '郭嘉', faction: '魏', skillName: '十胜十败', type: '先手/洞察', target: '己方主将/爆发队', effect: '为己方提供战前先手或免疫控制护航，提升爆头骑与五谋骑首回合上限。', remark: '快攻突击与爆头队搭档' },
  { id: 'str-xunyou', name: '荀攸', faction: '魏', skillName: '十二奇策', type: '发动率强化', target: '主动战法队伍', effect: '提升部队主动战法发动期望并附带驱散干扰，显著稳定五谋体系下限。', remark: '主动战法体系核心辅助' },
  { id: 'str-zhangjiao', name: '张角', faction: '群', skillName: '呼风唤雨', type: '天时/谋略', target: '大范围战场', effect: '改变局部天气或施加水攻状态，大幅拉高五雷轰顶与三仙盾震慑覆盖率。', remark: '三仙/诗诗盾绝配' },
  { id: 'str-dongzhuo', name: '董卓', faction: '群', skillName: '横征暴敛', type: '资源/掠夺', target: '己方主城与部队', effect: '加快征兵与前期开荒发育节奏，适合高强度撞州前期压制。', remark: '发育与高红快节奏赛季适用' },
];

const deductionRecipes = [
  { id: 'ded-1', name: '金破阵+银必中+银增伤', type: '主动', rate: '45%', target: '敌军群体（2人）', desc: '使自身获得破阵状态并造成高额兵刃伤害，附带必中无视规避与抵御。' },
  { id: 'ded-2', name: '金治疗+银净化+银减伤', type: '主动', rate: '50%', target: '我军群体（2人）', desc: '清除负面状态并恢复兵力（受智力影响），同时降低受到的伤害持续2回合。' },
  { id: 'ded-3', name: '金指挥减伤+银急救+银属性', type: '指挥', rate: '100%', target: '我军全体', desc: '前3回合降低我军全体受到的兵刃与谋略伤害，受击时有概率触发急救回血。' },
  { id: 'ded-4', name: '金连击+银破防+银突击增伤', type: '突击', rate: '45%', target: '普攻目标', desc: '普通攻击后降低目标统率与智力，并追加一次兵刃/谋略混合打击。' },
];

// Summarize calibration anchors
const anchorsSummary = Object.entries(ejAnchors)
  .filter(([k]) => !k.startsWith('_'))
  .slice(0, 12)
  .map(([key, val]) => ({
    id: key,
    title: toCn(val?.title || val?.name || key),
    note: toCn(typeof val === 'string' ? val : (val?.note || val?.conclusion || val?.summary || JSON.stringify(val).slice(0, 180))),
  }));

const catalog = {
  meta: {
    generatedAt: new Date().toISOString(),
    sources: [
      { name: 'easychiu/sgs-pei-jiang', url: 'https://github.com/easychiu/sgs-pei-jiang', role: '台服核心数值、372 战法原语与 10,510 行 JS 战斗引擎' },
      { name: 'evancho/sgsz-planner', url: 'https://github.com/evancho/sgsz-planner', role: '台服 128 套主流配将模板、新武将与剧本规则' },
      { name: 'linmulu/sanguodata', url: 'https://github.com/linmulu/sanguodata', role: '简体中文规范化名称、武将头像与装备图标' },
    ],
    counts: {
      generals: generals.length,
      simGenerals: generals.filter((g) => g.simSupported).length,
      tactics: tactics.length,
      simTactics: tactics.filter((t) => t.simSupported).length,
      bingshu: bingshu.length,
      equips: equips.length,
      bonds: bonds.length,
      lineups: lineups.length,
      simLineups: lineups.filter((l) => l.canSimulate).length,
    },
  },
  generals,
  tactics,
  bingshu,
  equips,
  bonds,
  lineups,
  scenarios,
  strategists,
  deductionRecipes,
  formulaDoc: toCn(ejFormulaMd),
  anchorsSummary,
};

fs.writeFileSync(path.join(OUT_DATA, 'catalog.json'), JSON.stringify(catalog), 'utf8');
console.log('Built catalog.json successfully:', catalog.meta.counts);
