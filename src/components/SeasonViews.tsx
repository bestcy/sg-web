import React from 'react';
import { ExternalLink, FileCheck2, Globe, SlidersHorizontal, Sparkles } from 'lucide-react';
import type { CatalogData } from '../types';

export const ScenariosView: React.FC<{
  catalog: CatalogData;
  currentScenario: string;
  onSelectScenario: (name: string) => void;
}> = ({ catalog, currentScenario, onSelectScenario }) => (
  <div className="space-y-5">
    {/* Deduction Recipes Card */}
    <div className="bg-white rounded-xl border border-[#DFDDD2] p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#1C2B24] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#94763E]" /> 龙舆争衡 · 常见推演战法词条配方参考
        </h3>
        <span className="text-xs text-[#6B7A72]">可在「阵容编成」中挂载记录</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {catalog.deductionRecipes.map((r) => (
          <div key={r.id} className="rounded-lg border border-[#E6DAC2] bg-[#FDFBF6] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1C2B24]">{r.name}</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#EFE4CC] text-[#6B5121]">
                {r.type} · {r.rate}
              </span>
            </div>
            <div className="text-[11px] text-[#7D6B4B] mt-1">作用目标：{r.target}</div>
            <p className="text-[#46544D] mt-1.5 leading-relaxed">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>

    {/* All Scenarios */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {catalog.scenarios.map((sc) => {
        const isCurrent = sc.name.startsWith(currentScenario);
        return (
          <div
            key={sc.id}
            className={`bg-white rounded-xl border p-5 flex flex-col justify-between ${
              isCurrent ? 'border-[#234235] ring-1 ring-[#234235]/20' : 'border-[#DFDDD2]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-bold text-[#1C2B24] flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#234235]" /> {sc.name}
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectScenario(sc.name.split('（')[0])}
                  className={`text-xs px-2.5 py-1 rounded-md cursor-pointer ${
                    isCurrent
                      ? 'bg-[#234235] text-white'
                      : 'bg-[#F2F1EA] text-[#4C5C54] hover:bg-[#E5E3D8]'
                  }`}
                >
                  {isCurrent ? '当前剧本' : '设为当前'}
                </button>
              </div>
              <p className="mt-2 text-xs text-[#4C5C54] leading-relaxed">{sc.description}</p>
              {sc.coreMechanics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {sc.coreMechanics.map((m, i) => (
                    <span
                      key={i}
                      className="text-[11px] px-2 py-0.5 rounded bg-[#EEF4F1] text-[#23533D]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              )}
              {sc.exclusiveSkills.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#F0EFE7] space-y-1.5">
                  {sc.exclusiveSkills.map((sk, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-semibold text-[#1C2B24]">{sk.name}</span>
                      <span className="text-[#7E8C84] mx-1">({sk.type})</span>：
                      <span className="text-[#4B5B53]">{sk.effect}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const FactorsView: React.FC<{ catalog: CatalogData }> = ({ catalog }) => (
  <div className="space-y-5">
    <div className="bg-white rounded-xl border border-[#DFDDD2] p-5 space-y-4">
      <h2 className="text-base font-bold text-[#1C2B24] flex items-center gap-2">
        <SlidersHorizontal className="w-4 h-4 text-[#234235]" /> 核心战斗数值公式与属性管线
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-4 space-y-2">
          <div className="font-bold text-[#1C2B24]">1. 伤害结算主公式</div>
          <code className="block bg-white border border-[#E2E0D6] rounded p-2.5 text-[11.5px] leading-relaxed text-[#234235]">
            伤害 = max(4.76×√兵力 + 1.44×(攻-防), 0.9×√兵力) × 战法系数 × 兵种克制 × 士气系数 × 增伤 × (1 - 减伤) × random(0.96~1.04)
          </code>
          <p className="text-[#5C6B63]">
            克制规则：骑 &gt; 盾 &gt; 弓 &gt; 枪 &gt; 骑（器械被全兵种克制），克制 ×1.15 / 被克 ×0.85。
          </p>
        </div>

        <div className="bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-4 space-y-2">
          <div className="font-bold text-[#1C2B24]">2. 战内属性管线顺序</div>
          <code className="block bg-white border border-[#E2E0D6] rounded p-2.5 text-[11.5px] leading-relaxed text-[#234235]">
            (基础属性 + 升级/红度加点) × 兵种适性(S:120% A:100% B:85% C:70%) → +城建20 → ×阵营1.10 → +兵种营加成 → +装备平加
          </code>
          <p className="text-[#5C6B63]">
            受属性影响缩放：默认基准 100、每 +350 翻倍（部分警戒/状态类按战报锚点走 375 独立曲线）。
          </p>
        </div>
      </div>

      {catalog.anchorsSummary.length > 0 && (
        <div>
          <div className="text-xs font-bold text-[#1C2B24] mb-2">实测战报校准锚点摘录</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {catalog.anchorsSummary.map((a) => (
              <div key={a.id} className="rounded-lg border border-[#ECEAE1] bg-[#FCFCF9] p-3 text-xs">
                <div className="font-semibold text-[#1C2B24]">{a.title}</div>
                <div className="text-[#5B6B63] mt-1 line-clamp-3">{a.note}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>

    <div className="bg-white rounded-xl border border-[#DFDDD2] p-5">
      <div className="text-sm font-bold text-[#1C2B24] mb-3">公式考据原文（formula.md）</div>
      <pre className="whitespace-pre-wrap text-xs text-[#3A4A42] bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-4 max-h-[420px] overflow-y-auto leading-relaxed font-mono">
        {catalog.formulaDoc}
      </pre>
    </div>
  </div>
);

export const SourcesView: React.FC<{ catalog: CatalogData }> = ({ catalog }) => (
  <div className="space-y-5">
    <div className="bg-white rounded-xl border border-[#DFDDD2] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-[#1C2B24] flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-[#234235]" /> 开源数据来源与核验统计
        </h2>
        <span className="text-xs text-[#738179]">
          数据构建时间：{new Date(catalog.meta.generatedAt).toLocaleString('zh-CN')}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: '武将图鉴', value: catalog.meta.counts.generals, sub: `引擎支持 ${catalog.meta.counts.simGenerals}` },
          { label: '战法图鉴', value: catalog.meta.counts.tactics, sub: `原语编码 ${catalog.meta.counts.simTactics}` },
          { label: '对战阵容库', value: catalog.meta.counts.lineups, sub: `可载入模拟 ${catalog.meta.counts.simLineups}` },
          { label: '兵书与缘分', value: `${catalog.meta.counts.bingshu} / ${catalog.meta.counts.bonds}`, sub: '全部入引擎' },
          { label: '装备特技', value: catalog.meta.counts.equips, sub: '含武将专属特技' },
        ].map((card) => (
          <div key={card.label} className="bg-[#FAF9F5] border border-[#ECEAE1] rounded-lg p-3.5">
            <div className="text-[11px] text-[#6B7A72]">{card.label}</div>
            <div className="text-xl font-bold text-[#1C2B24] mt-1">{card.value}</div>
            <div className="text-[11px] text-[#7A8880] mt-0.5">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="space-y-2.5 pt-2">
        {catalog.meta.sources.map((src) => (
          <div
            key={src.name}
            className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-lg border border-[#ECEAE1] bg-[#FCFCF9]"
          >
            <div>
              <div className="font-bold text-sm text-[#1C2B24]">{src.name}</div>
              <div className="text-xs text-[#5B6B63] mt-0.5">{src.role}</div>
            </div>
            <a
              href={src.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#234235] hover:underline"
            >
              查看 GitHub 仓库 <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-[#EEF4F1] border border-[#CFE0D7] p-3.5 text-xs text-[#244738]">
        <b>本地数据更新说明：</b>原始开源数据保存在 <code className="px-1 bg-white rounded">raw-data/</code>，随时可运行{' '}
        <code className="px-1 bg-white rounded">node scripts/build-data.mjs</code> 重新繁转简、清洗合并并生成{' '}
        <code className="px-1 bg-white rounded">public/data/catalog.json</code>。
      </div>
    </div>
  </div>
);
