import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarDays,
  Car,
  Compass,
  Landmark,
  LayoutDashboard,
  Menu,
  Shirt,
  X,
} from 'lucide-react';
import { ProfileProvider, useProfile } from './context/ProfileContext';
import { TermDrawerProvider } from './context/TermDrawerContext';
import { DashboardPage, type NavTab } from './pages/DashboardPage';
import { ZeriPage } from './pages/ZeriPage';
import { BazhaiPage } from './pages/BazhaiPage';
import { PlatePage } from './pages/PlatePage';
import { WealthWenchangPage } from './pages/WealthWenchangPage';
import { OfficePage } from './pages/OfficePage';
import { WardrobePage } from './pages/WardrobePage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';

const NAV_ITEMS: { id: NavTab; label: string; shortLabel: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: '命盤總覽', shortLabel: '總覽', icon: LayoutDashboard },
  { id: 'zeri', label: '紅書擇日', shortLabel: '擇日', icon: CalendarDays },
  { id: 'bazhai', label: '八宅二十四山', shortLabel: '八宅', icon: Compass },
  { id: 'plate', label: '游年星訣選號', shortLabel: '選號', icon: Car },
  { id: 'wealth', label: '財位與文昌位', shortLabel: '財位', icon: Landmark },
  { id: 'office', label: '辦公桌擺放', shortLabel: '辦公', icon: Briefcase },
  { id: 'wardrobe', label: '穿搭與飾品', shortLabel: '穿搭', icon: Shirt },
  { id: 'encyclopedia', label: '風水命理百科', shortLabel: '百科', icon: BookOpen },
];

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { profile } = useProfile();

  const handleNav = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* 頂部典雅導覽列 */}
      <header className="sticky top-0 z-30 border-b border-[#E2D4BC] bg-[#FFFDF8]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-16">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B33A2B] font-serif-tc text-lg font-black text-[#FFFDF8] shadow-sm">
              玄
            </div>
            <div className="text-left">
              <div className="font-serif-tc text-base font-black tracking-wider text-[#1F1B16] leading-none">
                玄機閣
              </div>
              <div className="text-[10px] text-[#7A6E60] mt-0.5">紅書擇日・八宅羅盤・風水實學</div>
            </div>
          </button>

          {/* 桌面導覽按鈕 */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#B33A2B] text-white shadow-sm'
                      : 'text-[#4A3F32] hover:bg-[#F4ECE0] hover:text-[#B33A2B]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* 右側快速命主標示 + 手機選單鍵 */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-[#FAF4E8] border border-[#E2D4BC] px-3 py-1 text-xs">
              <span className="font-bold text-[#1F1B16]">{profile.name}</span>
              <span className="text-[#B33A2B] font-semibold">{profile.kuaTrigram}命・{profile.lifeGroup}</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden rounded-xl border border-[#DFD1B8] p-2 text-[#4A3F32] hover:bg-[#F4ECE0]"
              aria-label="切換選單"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* 手機展開選單 */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E5DAC7] bg-[#FFFDF8] px-4 py-3 grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                    isActive ? 'bg-[#B33A2B] text-white' : 'bg-[#FAF4E8] text-[#4A3F32]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* 主內容區 */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'dashboard' && <DashboardPage onNavigate={handleNav} />}
        {activeTab === 'zeri' && <ZeriPage />}
        {activeTab === 'bazhai' && <BazhaiPage />}
        {activeTab === 'plate' && <PlatePage />}
        {activeTab === 'wealth' && <WealthWenchangPage />}
        {activeTab === 'office' && <OfficePage />}
        {activeTab === 'wardrobe' && <WardrobePage />}
        {activeTab === 'encyclopedia' && <EncyclopediaPage />}
      </main>

      {/* 頁尾 */}
      <footer className="border-t border-[#E5DAC7] bg-[#F7F1E5] py-5 text-center text-xs text-[#7A6E60]">
        <div className="mx-auto max-w-7xl px-4">
          玄機閣 FengShuiMaster ｜ 紅書擇日・八宅明鏡・游年星訣・財位文昌與辦公風水整合系統（僅供傳統命理學習與生活規劃參考）
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <ProfileProvider>
      <TermDrawerProvider>
        <AppShell />
      </TermDrawerProvider>
    </ProfileProvider>
  );
}
