import React from 'react';
import {
  BookOpen,
  Compass,
  FileCheck2,
  GitCompareArrows,
  Globe,
  LayoutGrid,
  Play,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Users,
  UserSquare2,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  active: NavSection;
  onSelect: (s: NavSection) => void;
  currentScenario: string;
  counts?: {
    lineups: number;
    generals: number;
    tactics: number;
    equips: number;
  };
}

const GROUPS: {
  title: string;
  items: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[];
}[] = [
  {
    title: '配将工作台',
    items: [
      { id: 'lineups', label: '对战阵容库', icon: LayoutGrid },
      { id: 'builder', label: '阵容编成', icon: Users },
      { id: 'simulator', label: '对战模拟', icon: Play },
      { id: 'compare', label: '换法对照', icon: GitCompareArrows },
    ],
  },
  {
    title: '资料图鉴',
    items: [
      { id: 'generals', label: '武将图鉴', icon: UserSquare2 },
      { id: 'tactics', label: '战法图鉴', icon: BookOpen },
      { id: 'equips', label: '装备特技', icon: Shield },
      { id: 'strategists', label: '军师技', icon: Sparkles },
    ],
  },
  {
    title: '赛季与考据',
    items: [
      { id: 'scenarios', label: '剧本资料', icon: Globe },
      { id: 'factors', label: '对战因子', icon: SlidersHorizontal },
      { id: 'sources', label: '来源核验', icon: FileCheck2 },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  active,
  onSelect,
  currentScenario,
  counts,
}) => {
  return (
    <aside className="w-[228px] shrink-0 bg-[#182E25] text-[#DCE6E0] flex flex-col border-r border-[#254236] select-none h-screen sticky top-0">
      {/* Brand header */}
      <div className="px-4 pt-5 pb-4 border-b border-[#243E33] flex items-center gap-3">
        <div className="w-10 h-10 rounded border border-[#5B7A69] bg-[#1F3A2F] flex flex-col items-center justify-center leading-none text-[#E8DFC5] font-serif font-bold text-sm tracking-tighter shrink-0">
          <span>三</span>
          <span>國</span>
        </div>
        <div className="min-w-0">
          <div className="text-[11px] text-[#8FA89B] tracking-wide">三国志 · 战略版</div>
          <div className="text-[17px] font-bold text-[#F5F4EE] tracking-tight leading-tight">
            配将资料库
          </div>
        </div>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <div className="px-2.5 mb-1.5 text-[11px] font-medium text-[#7C988A] tracking-wider">
              {g.title}
            </div>
            <div className="space-y-0.5">
              {g.items.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                const badge =
                  item.id === 'lineups'
                    ? counts?.lineups
                    : item.id === 'generals'
                      ? counts?.generals
                      : item.id === 'tactics'
                        ? counts?.tactics
                        : item.id === 'equips'
                          ? counts?.equips
                          : undefined;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#2C4D3E] text-white font-medium shadow-xs'
                        : 'text-[#C8D7CE] hover:bg-[#213B30] hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#E7D8B1]' : 'text-[#89A596]'}`} />
                      <span>{item.label}</span>
                    </span>
                    {badge !== undefined && (
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-[#1D352B] text-[#E7D8B1]'
                            : 'text-[#7F9B8D]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Scenario Card */}
      <div className="p-3 border-t border-[#243E33]">
        <button
          type="button"
          onClick={() => onSelect('scenarios')}
          className="w-full text-left rounded-lg bg-[#20392E] hover:bg-[#274638] border border-[#2F5243] px-3 py-2.5 transition-colors cursor-pointer"
        >
          <div className="text-[11px] text-[#8CA89A] flex items-center justify-between">
            <span>当前剧本</span>
            <Compass className="w-3.5 h-3.5 text-[#A7C0B3]" />
          </div>
          <div className="mt-0.5 text-[15px] font-semibold text-[#F4EFE0] truncate">
            {currentScenario}
          </div>
        </button>
      </div>
    </aside>
  );
};
