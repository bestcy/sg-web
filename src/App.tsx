import React, { useEffect, useState } from 'react';
import { Menu, Search } from 'lucide-react';
import type { CatalogData, LineupTemplate, NavSection, TeamConfig } from './types';
import { Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { LineupsView } from './components/LineupsView';
import { BuilderView } from './components/BuilderView';
import { SimulatorView } from './components/SimulatorView';
import { CompareView } from './components/CompareView';
import {
  EquipsView,
  GeneralsView,
  StrategistsView,
  TacticsView,
} from './components/EncyclopediaViews';
import { FactorsView, ScenariosView, SourcesView } from './components/SeasonViews';
import { lineupToTeamConfig } from './utils/teamHelpers';
import { buildLogTranslator, ensureEnginePool } from './engine/battleEngine';

const SECTION_META: Record<NavSection, { group: string; title: string }> = {
  lineups: { group: '配将工作台', title: '对战阵容库' },
  builder: { group: '配将工作台', title: '阵容编成' },
  simulator: { group: '配将工作台', title: '对战模拟' },
  compare: { group: '配将工作台', title: '换法对照' },
  generals: { group: '资料图鉴', title: '武将图鉴' },
  tactics: { group: '资料图鉴', title: '战法图鉴' },
  equips: { group: '资料图鉴', title: '装备特技' },
  strategists: { group: '资料图鉴', title: '军师技' },
  scenarios: { group: '赛季与考据', title: '剧本资料' },
  factors: { group: '赛季与考据', title: '对战因子' },
  sources: { group: '赛季与考据', title: '来源核验' },
};

export const App: React.FC = () => {
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [active, setActive] = useState<NavSection>('lineups');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sectionQuery, setSectionQuery] = useState('');
  const [currentScenario, setCurrentScenario] = useState('龙舆争衡');
  const [teamA, setTeamA] = useState<TeamConfig | null>(null);
  const [teamB, setTeamB] = useState<TeamConfig | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}data/catalog.json`);
        if (!res.ok) throw new Error(`加载 catalog.json 失败 (${res.status})`);
        const data: CatalogData = await res.json();
        setCatalog(data);
        buildLogTranslator(data);
        // Pre-warm battle engine pool in background
        ensureEnginePool().catch(() => {});

        // Default Team A = S1 经典蜀枪 (or 皇马枪), Team B = S1 经典魏盾 (or 五谋骑)
        const defaultA =
          data.lineups.find((l) => l.id === 'curated-s1-shuqiang') ||
          data.lineups.find((l) => l.canSimulate) ||
          data.lineups[0];
        const defaultB =
          data.lineups.find((l) => l.id === 'curated-s1-weidun') ||
          data.lineups.find((l) => l.canSimulate && l.id !== defaultA.id) ||
          data.lineups[1];

        setTeamA(lineupToTeamConfig(defaultA, data));
        setTeamB(lineupToTeamConfig(defaultB, data));
      } catch (e: any) {
        setLoadError(e?.message || String(e));
      }
    })();
  }, []);

  // Ctrl+K shortcut for global search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const handleLoadTeam = (lineup: LineupTemplate, side: 'A' | 'B') => {
    if (!catalog) return;
    const cfg = lineupToTeamConfig(lineup, catalog);
    if (side === 'A') setTeamA(cfg);
    else setTeamB(cfg);
    showToast(`已将「${lineup.name}」载入${side === 'A' ? '我方' : '对手'}阵容`);
  };

  const handleNavigate = (section: NavSection, q?: string) => {
    setActive(section);
    setSectionQuery(q || '');
    setMobileMenuOpen(false);
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white border border-red-200 rounded-xl p-6 max-w-md text-center space-y-2">
          <div className="text-red-700 font-bold">数据初始化失败</div>
          <div className="text-xs text-[#5E6D65]">{loadError}</div>
        </div>
      </div>
    );
  }

  if (!catalog || !teamA || !teamB) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F4EE]">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-lg bg-[#234235] text-[#E8DFC5] flex items-center justify-center font-serif font-bold animate-pulse">
            三國
          </div>
          <div className="text-sm text-[#4B5B53]">正在加载三国志·战略版开源资料库与战斗引擎...</div>
        </div>
      </div>
    );
  }

  const meta = SECTION_META[active];

  return (
    <div className="min-h-screen flex bg-[#F5F4EE]">
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar
          active={active}
          onSelect={(s) => handleNavigate(s)}
          currentScenario={currentScenario}
          counts={{
            lineups: catalog.meta.counts.lineups,
            generals: catalog.meta.counts.generals,
            tactics: catalog.meta.counts.tactics,
            equips: catalog.meta.counts.equips,
          }}
        />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar
              active={active}
              onSelect={(s) => handleNavigate(s)}
              currentScenario={currentScenario}
              counts={{
                lineups: catalog.meta.counts.lineups,
                generals: catalog.meta.counts.generals,
                tactics: catalog.meta.counts.tactics,
                equips: catalog.meta.counts.equips,
              }}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (matching Image 3 & 4) */}
        <header className="h-14 bg-[#F5F4EE]/90 backdrop-blur-xs border-b border-[#E4E2D8] px-5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5 text-sm">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded-lg hover:bg-[#EAE8DF] cursor-pointer"
            >
              <Menu className="w-4 h-4 text-[#234235]" />
            </button>
            <span className="text-[#728179]">{meta.group}</span>
            <span className="text-[#B8BDB7]">/</span>
            <span className="font-semibold text-[#1C2B24]">{meta.title}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Compact Active Matchup Indicator */}
            <button
              type="button"
              onClick={() => handleNavigate('simulator')}
              className="hidden lg:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white border border-[#DFDDD2] hover:border-[#234235] text-[#35463D] cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-[#23533D]" />
              <span className="max-w-[120px] truncate font-medium">{teamA.name}</span>
              <span className="text-[#94A19A]">vs</span>
              <span className="max-w-[120px] truncate font-medium">{teamB.name}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-white border border-[#DFDDD2] hover:border-[#234235] text-xs text-[#6B7A72] cursor-pointer shadow-2xs"
            >
              <span className="flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                <span>跨库检索</span>
              </span>
              <kbd className="px-1.5 py-0.5 rounded bg-[#F1F0E8] text-[10px] font-mono text-[#5B6B63]">
                Ctrl K
              </kbd>
            </button>
          </div>
        </header>

        {/* Page Workspace */}
        <main className="flex-1 p-5 max-w-[1440px] w-full mx-auto">
          {active === 'lineups' && (
            <LineupsView
              catalog={catalog}
              initialQuery={sectionQuery}
              onLoadTeam={handleLoadTeam}
            />
          )}
          {active === 'builder' && (
            <BuilderView
              catalog={catalog}
              teamA={teamA}
              teamB={teamB}
              onChangeTeamA={setTeamA}
              onChangeTeamB={setTeamB}
              onSwapTeams={() => {
                setTeamA(teamB);
                setTeamB(teamA);
                showToast('已互换我方与对手阵容');
              }}
              onGoSimulate={() => handleNavigate('simulator')}
            />
          )}
          {active === 'simulator' && (
            <SimulatorView
              catalog={catalog}
              teamA={teamA}
              teamB={teamB}
              onEditTeam={() => handleNavigate('builder')}
            />
          )}
          {active === 'compare' && (
            <CompareView
              catalog={catalog}
              teamA={teamA}
              teamB={teamB}
              onApplySwap={(nextA) => {
                setTeamA(nextA);
                showToast('已将替换战法方案应用至我方阵容');
              }}
            />
          )}
          {active === 'generals' && (
            <GeneralsView catalog={catalog} initialQuery={sectionQuery} />
          )}
          {active === 'tactics' && (
            <TacticsView catalog={catalog} initialQuery={sectionQuery} />
          )}
          {active === 'equips' && (
            <EquipsView catalog={catalog} initialQuery={sectionQuery} />
          )}
          {active === 'strategists' && <StrategistsView catalog={catalog} />}
          {active === 'scenarios' && (
            <ScenariosView
              catalog={catalog}
              currentScenario={currentScenario}
              onSelectScenario={(name) => {
                setCurrentScenario(name);
                showToast(`已切换当前剧本为「${name}」`);
              }}
            />
          )}
          {active === 'factors' && <FactorsView catalog={catalog} />}
          {active === 'sources' && <SourcesView catalog={catalog} />}
        </main>
      </div>

      {/* Global Search Modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        catalog={catalog}
        onNavigate={handleNavigate}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1B3228] text-[#F5F4EE] px-4 py-2.5 rounded-xl shadow-lg border border-[#325747] text-xs font-medium">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
