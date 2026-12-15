import React, { useEffect, useMemo, useState } from 'react';
import { Search, Shield, Sparkles, X } from 'lucide-react';
import type { CatalogData, GeneralItem } from '../types';
import { AFFINITY_COLOR, FACTION_STYLE } from '../utils/teamHelpers';

export const GeneralsView: React.FC<{
  catalog: CatalogData;
  initialQuery?: string;
}> = ({ catalog, initialQuery = '' }) => {
  const [query, setQuery] = useState(initialQuery);
  const [faction, setFaction] = useState('全部');
  const [troopS, setTroopS] = useState('全部');
  const [onlySp, setOnlySp] = useState(false);
  const [selected, setSelected] = useState<GeneralItem | null>(null);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const list = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return catalog.generals.filter((g) => {
      if (faction !== '全部' && g.faction !== faction) return false;
      if (onlySp && !g.isSp) return false;
      if (troopS !== '全部' && g.affinity[troopS as keyof typeof g.affinity] !== 'S') return false;
      if (
        kw &&
        !g.name.toLowerCase().includes(kw) &&
        !g.innateTactic.toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog.generals, query, faction, troopS, onlySp]);

  const tacByName = useMemo(
    () => new Map(catalog.tactics.map((t) => [t.name, t])),
    [catalog.tactics],
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#DFDDD2] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['全部', '魏', '蜀', '吴', '群', '汉'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFaction(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                faction === f
                  ? 'bg-[#234235] text-white'
                  : 'bg-[#F3F2EC] text-[#4C5C54] hover:bg-[#E7E5DA]'
              }`}
            >
              {f}
            </button>
          ))}
          <select
            value={troopS}
            onChange={(e) => setTroopS(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white"
          >
            <option value="全部">不限 S 适性</option>
            <option value="骑">骑兵 S</option>
            <option value="盾">盾兵 S</option>
            <option value="弓">弓兵 S</option>
            <option value="枪">枪兵 S</option>
          </select>
          <label className="inline-flex items-center gap-1.5 text-xs text-[#4C5C54] ml-1 cursor-pointer">
            <input
              type="checkbox"
              checked={onlySp}
              onChange={(e) => setOnlySp(e.target.checked)}
              className="accent-[#234235]"
            />
            仅看 SP 武将
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6B7A72]">共 {list.length} 名武将</span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8A9790] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索武将或自带战法..."
              className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F5] border border-[#DCD9CE] rounded-lg w-52 outline-none focus:border-[#234235]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {list.map((g) => {
          const fs = FACTION_STYLE[g.faction] || FACTION_STYLE['群'];
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelected(g)}
              className="text-left bg-white rounded-xl border border-[#DFDDD2] hover:border-[#234235] p-3.5 transition-all shadow-2xs hover:shadow-sm cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-lg bg-[#234235] text-[#F1E4C3] flex items-center justify-center font-serif font-bold text-sm shrink-0 overflow-hidden border border-[#3B5F4E]">
                      <span>{g.name.replace(/^SP/, '').slice(0, 2)}</span>
                      {g.avatarUrl && (
                        <img
                          src={g.avatarUrl}
                          alt={g.name}
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display = 'none';
                          }}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[14.5px] text-[#1C2B24] truncate">
                        {g.name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[10.5px] px-1.5 py-0.2 rounded border ${fs.bg} ${fs.text} ${fs.border}`}>
                          {g.faction}
                        </span>
                        <span className="text-[11px] text-[#6E7C74]">{g.cost} 统御</span>
                      </div>
                    </div>
                  </div>
                  {g.simSupported && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EEF4F1] text-[#23533D] shrink-0">
                      可模拟
                    </span>
                  )}
                </div>

                <div className="mt-3 text-xs text-[#2B3C33] truncate">
                  <span className="text-[#7B8881]">自带：</span>
                  <span className="font-medium">{g.innateTactic}</span>
                </div>

                {/* 5 Troop Affinities */}
                <div className="mt-2.5 flex items-center gap-1.5">
                  {(['骑', '盾', '弓', '枪', '器'] as const).map((tr) => (
                    <span
                      key={tr}
                      className="inline-flex items-center gap-0.5 text-[11px] bg-[#FAF9F5] border border-[#EAE8DF] rounded px-1.5 py-0.5"
                    >
                      <span className="text-[#6B7A72]">{tr}</span>
                      <span
                        className={`px-1 rounded text-[10px] font-bold ${
                          AFFINITY_COLOR[g.affinity[tr]] || 'bg-slate-400 text-white'
                        }`}
                      >
                        {g.affinity[tr]}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              {g.stats['武力'] > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#F0EFE7] grid grid-cols-4 gap-1 text-center text-[11px]">
                  {(['武力', '智力', '统率', '速度'] as const).map((st) => (
                    <div key={st}>
                      <div className="text-[10px] text-[#839089]">{st.slice(0, 1)}</div>
                      <div className="font-semibold text-[#1C2B24]">{Math.round(g.stats[st])}</div>
                    </div>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* General Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-xl border border-[#DFDDD2] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#234235] text-white px-5 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#AFC5B9]">
                  {selected.faction}阵营 · 统御 {selected.cost} · {selected.stars}星
                </div>
                <h3 className="text-xl font-bold mt-0.5">{selected.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              {selected.stats['武力'] > 0 && (
                <div className="grid grid-cols-3 gap-2.5">
                  {(['武力', '智力', '统率', '速度', '政治', '魅力'] as const).map((st) => (
                    <div key={st} className="bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-2.5">
                      <div className="text-[#75847C]">{st}（50级）</div>
                      <div className="text-base font-bold text-[#1C2B24] mt-0.5">
                        {selected.stats[st]}
                      </div>
                      <div className="text-[10.5px] text-[#87948D]">
                        基础 {selected.baseStats[st]} (+{selected.growthStats[st]})
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-3.5">
                <div className="font-bold text-[#1C2B24] text-sm">
                  自带战法：{selected.innateTactic}
                </div>
                <p className="mt-1.5 text-[#3F4E46] leading-relaxed">
                  {tacByName.get(selected.innateTactic)?.effectText || '详见战法图鉴'}
                </p>
              </div>

              <div className="flex items-center justify-between text-[#5F6E66]">
                <span>可用兵书：{selected.availableBingshu.join(' / ')}</span>
                <span>数据源：{selected.source}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const TacticsView: React.FC<{
  catalog: CatalogData;
  initialQuery?: string;
}> = ({ catalog, initialQuery = '' }) => {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState('全部');
  const [source, setSource] = useState('全部');

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const list = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return catalog.tactics.filter((t) => {
      if (kind !== '全部' && t.kind !== kind) return false;
      if (source !== '全部' && t.source !== source) return false;
      if (
        kw &&
        !t.name.toLowerCase().includes(kw) &&
        !t.effectText.toLowerCase().includes(kw) &&
        !t.inheritedFrom.toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog.tactics, query, kind, source]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#DFDDD2] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['全部', '主动', '指挥', '被动', '突击', '阵法', '兵种'].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                kind === k
                  ? 'bg-[#234235] text-white'
                  : 'bg-[#F3F2EC] text-[#4C5C54] hover:bg-[#E7E5DA]'
              }`}
            >
              {k}
            </button>
          ))}
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-[#DCD9CE] bg-white"
          >
            <option value="全部">全部来源</option>
            <option value="传承">传承战法</option>
            <option value="事件">事件战法</option>
            <option value="自带">武将自带</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6B7A72]">共 {list.length} 条战法</span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8A9790] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索战法名 / 效果关键词..."
              className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F5] border border-[#DCD9CE] rounded-lg w-56 outline-none focus:border-[#234235]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {list.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-xl border border-[#DFDDD2] p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[15px] text-[#1C2B24]">{t.name}</span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#F1F0E8] text-[#4B5A52] font-medium">
                    {t.quality} · {t.kind}
                  </span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#EEF4F1] text-[#23533D]">
                    {t.source}
                  </span>
                </div>
                {t.activationRate !== null && (
                  <span className="text-xs font-mono font-semibold text-[#7A5423]">
                    发动率 {Math.round(t.activationRate * 100)}%
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-[#3D4D45] leading-relaxed">{t.effectText}</p>
            </div>
            <div className="mt-3 pt-2 border-t border-[#F0EFE7] flex items-center justify-between text-[11px] text-[#7A8880]">
              <span>
                {t.inheritedFrom ? `来源武将：${t.inheritedFrom}` : `适用兵种：${t.troopLimit.join('/') || '全兵种'}`}
              </span>
              <span className={t.simSupported ? 'text-[#23533D]' : ''}>
                {t.simSupported ? `已入引擎 (${t.effectCount} 原语)` : '仅图鉴'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EquipsView: React.FC<{
  catalog: CatalogData;
  initialQuery?: string;
}> = ({ catalog, initialQuery = '' }) => {
  const [query, setQuery] = useState(initialQuery);
  const [slotType, setSlotType] = useState('全部');

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const list = useMemo(() => {
    const kw = query.trim().toLowerCase();
    return catalog.equips.filter((e) => {
      if (slotType !== '全部' && e.type !== slotType) return false;
      if (
        kw &&
        !e.name.toLowerCase().includes(kw) &&
        !(e.exclusive && e.exclusive.toLowerCase().includes(kw)) &&
        !e.effectText.toLowerCase().includes(kw)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog.equips, query, slotType]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#DFDDD2] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {['全部', '武器', '防具', '坐骑', '宝物'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSlotType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                slotType === t
                  ? 'bg-[#234235] text-white'
                  : 'bg-[#F3F2EC] text-[#4C5C54] hover:bg-[#E7E5DA]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6B7A72]">共 {list.length} 条装备特技</span>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8A9790] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索特技名 / 专属武将..."
              className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F5] border border-[#DCD9CE] rounded-lg w-52 outline-none focus:border-[#234235]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {list.map((eq) => (
          <div key={eq.id} className="bg-white rounded-xl border border-[#DFDDD2] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#234235]" />
                <span className="font-bold text-sm text-[#1C2B24]">{eq.name}</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#F1F0E8] text-[#55645C]">
                  {eq.type}
                </span>
              </div>
              {eq.exclusive && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                  专属 · {eq.exclusive}
                </span>
              )}
            </div>
            {eq.equipItemName && (
              <div className="mt-1.5 text-[11px] text-[#7B8881]">限定装备：{eq.equipItemName}</div>
            )}
            <p className="mt-2 text-xs text-[#3C4C44] leading-relaxed">
              {eq.effectText || '已在引擎内置该特技的战斗数值效果。'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StrategistsView: React.FC<{ catalog: CatalogData }> = ({ catalog }) => (
  <div className="space-y-4">
    <div className="bg-white rounded-xl border border-[#DFDDD2] p-4">
      <h2 className="text-base font-bold text-[#1C2B24] flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#234235]" /> 军师技图鉴（赛季策略参考）
      </h2>
      <p className="text-xs text-[#6B7A72] mt-1">
        汇总常见剧本中的主力军师技能与联动体系，便于编队时统筹战前策略与体系搭配。
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {catalog.strategists.map((s) => (
        <div key={s.id} className="bg-white rounded-xl border border-[#DFDDD2] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[15px] text-[#1C2B24]">{s.name}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-[#EEF4F1] text-[#23533D] font-medium">
                {s.skillName}
              </span>
            </div>
            <span className="text-[11px] text-[#6E7C74]">
              {s.faction} · {s.type}
            </span>
          </div>
          <p className="text-xs text-[#3C4C44] leading-relaxed">{s.effect}</p>
          <div className="text-[11px] text-[#7D6C44] pt-1 border-t border-[#F0EFE7] flex justify-between">
            <span>作用对象：{s.target}</span>
            <span>{s.remark}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);
