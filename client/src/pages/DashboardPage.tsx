import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  Car,
  Compass,
  Landmark,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { PersonFormBar } from '../components/PersonFormBar';
import { TermBadge } from '../components/TermBadge';
import { api, type SavedRecord } from '../api';

export type NavTab =
  | 'dashboard'
  | 'zeri'
  | 'bazhai'
  | 'plate'
  | 'wealth'
  | 'office'
  | 'wardrobe'
  | 'encyclopedia';

interface DashboardPageProps {
  onNavigate: (tab: NavTab) => void;
}

const MODULES: {
  id: NavTab;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}[] = [
  {
    id: 'zeri',
    title: '紅書擇日優選',
    subtitle: '輸入姓名、國曆生辰與預計區間，依台灣通書建除、黑黃道、宜忌與個人命理自動排行開工／入宅／簽約吉日與吉時。',
    badge: '紅書通書',
    icon: CalendarDays,
    accent: 'text-[#B33A2B] bg-[#B33A2B]/10',
  },
  {
    id: 'bazhai',
    title: '八宅明鏡・二十四山羅盤',
    subtitle: '輸入羅盤度數或二十四山方位，立即判斷宅卦、東西四命相配度、八方吉凶、大小空亡與八宅化解解法。',
    badge: '互動羅盤',
    icon: Compass,
    accent: 'text-[#B08439] bg-[#B08439]/12',
  },
  {
    id: 'plate',
    title: '游年星訣・車牌／手機購機與選號',
    subtitle: '雙軌整合八星數字磁場與命卦游年，內建通訊行實戰「手機品牌排行、開運機身色、保護殼通關與 09 門號選配」。',
    badge: '車牌＋手機',
    icon: Car,
    accent: 'text-[#2C6B54] bg-[#2C6B54]/10',
  },
  {
    id: 'wealth',
    title: '財位與文昌位速查',
    subtitle: '一次對照台灣明財位、八宅暗財位、紫白飛星流年與本命方位，並附上實務取捨斷吉凶心法。',
    badge: '多派對照',
    icon: Landmark,
    accent: 'text-[#8C5B16] bg-[#B08439]/15',
  },
  {
    id: 'office',
    title: '辦公桌擺放與座向指南',
    subtitle: '結合入口門向、採光窗位與個人命卦，用互動九宮平面圖標示最佳靠山桌位、朝向與青龍白虎佈局。',
    badge: '職場旺運',
    icon: Briefcase,
    accent: 'text-[#2B4C6F] bg-[#2B4C6F]/10',
  },
  {
    id: 'wardrobe',
    title: '五行穿搭・品牌 Logo 與開運飾品',
    subtitle: '整合八字喜用通關、每日五行穿衣、生肖貴人本命佛、品牌 Logo 象數與左進右出生命靈數，解決衣飾挑選難題。',
    badge: '五大跨派',
    icon: Shirt,
    accent: 'text-[#9A3A5B] bg-[#9A3A5B]/10',
  },
  {
    id: 'encyclopedia',
    title: '命理與風水百科教室',
    subtitle: '收錄二十四山、八卦、五行相生相剋與人體五臟六腑對應圖解，隨時邊查結果邊精進風水實學。',
    badge: '圖解學習',
    icon: BookOpen,
    accent: 'text-[#6D3B5E] bg-[#6D3B5E]/10',
  },
];

const MODULE_LABELS: Record<SavedRecord['module'], string> = {
  zeri: '紅書擇日',
  bazhai: '八宅羅盤',
  plate: '游年選號',
  wealth: '財位文昌',
  office: '辦公佈局',
  wardrobe: '穿搭飾品',
};

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { profile, dbMode } = useProfile();
  const [records, setRecords] = useState<SavedRecord[]>([]);

  const loadRecords = async () => {
    try {
      const res = await api.listRecords();
      setRecords(res.records.slice(0, 8));
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleDeleteRecord = async (id: number) => {
    await api.deleteRecord(id);
    await loadRecords();
  };

  const maxElementVal = Math.max(...Object.values(profile.elementCounts), 1);

  return (
    <div className="space-y-6">
      {/* 標題橫幅 */}
      <section className="paper-card hongshu-border rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2">
              <span className="seal-badge rounded px-2 py-0.5 text-xs font-bold tracking-widest">
                玄機閣
              </span>
              <span className="text-xs text-[#6B5F50]">
                傳統紅書擇日・八宅明鏡・游年星訣・現代實務風水輔助系統
              </span>
            </div>
            <h1 className="font-serif-tc text-2xl sm:text-3xl font-black text-[#1F1B16] tracking-wide">
              以理入象，讓日常擇日與陽宅佈局有憑有據
            </h1>
            <p className="text-sm text-[#5E5448] leading-relaxed">
              為熟悉八宅明鏡與紅書擇日的朋友打造：所有推演皆呈現清楚的立論依據、優先順序與化解心法，點選畫面上帶虛線底線的專有名詞，隨時展開白話百科解讀。
            </p>
          </div>

          <div className="shrink-0 rounded-2xl bg-[#FAF4E8] border border-[#DFD1B8] p-4 min-w-[240px]">
            <div className="flex items-center justify-between text-xs text-[#7A6E60]">
              <span>目前啟用命盤</span>
              <span className="rounded-full bg-[#2C6B54]/10 px-2 py-0.5 text-[10px] font-medium text-[#2C6B54]">
                {dbMode === 'mariadb' ? 'MariaDB 連線中' : '本機儲存模式'}
              </span>
            </div>
            <div className="mt-2 font-serif-tc text-xl font-bold text-[#1F1B16]">
              {profile.name}{' '}
              <span className="text-sm font-normal text-[#6B5F50]">
                ({profile.gender === 'male' ? '男' : '女'}・屬{profile.zodiac})
              </span>
            </div>
            <div className="mt-1 text-xs text-[#5E5448]">{profile.lunarDateText}</div>
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
              <span className="rounded-md bg-[#B33A2B] px-2 py-0.5 font-semibold text-white">
                {profile.kuaTrigram}命・{profile.lifeGroup}
              </span>
              <span className="rounded-md bg-[#2C6B54]/12 px-2 py-0.5 font-semibold text-[#1F5642]">
                喜用：{profile.favorableElements.join('、')}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 個人國曆生辰設定列 */}
      <PersonFormBar />

      {/* 個人命理速覽卡片（四柱＋五行＋東西四命四吉方） */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 paper-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-tc text-base font-bold text-[#1F1B16] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#B08439]" />
              八字四柱與五行能量分佈
            </h2>
            <TermBadge termId="wuxing-shengke" className="text-xs">
              五行生剋與五臟
            </TermBadge>
          </div>

          <div className="grid grid-cols-4 gap-2.5 text-center">
            {[
              { label: '年柱', p: profile.fourPillars.year },
              { label: '月柱', p: profile.fourPillars.month },
              { label: '日柱（日主）', p: profile.fourPillars.day },
              { label: '時柱', p: profile.fourPillars.hour },
            ].map(({ label, p }) => (
              <div
                key={label}
                className="rounded-xl bg-[#FAF5EB] border border-[#E5DAC7] py-3 px-2"
              >
                <div className="text-[11px] text-[#7A6E60]">{label}</div>
                <div className="mt-1 font-serif-tc text-2xl font-black text-[#1F1B16] tracking-widest">
                  {p.ganZhi}
                </div>
                <div className="mt-1 text-[11px] text-[#8C5B16] font-medium">
                  {p.ganElement}・{p.zhiElement}
                </div>
                <div className="text-[10px] text-[#7A6E60] mt-0.5">{p.naYin}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            {(['木', '火', '土', '金', '水'] as const).map((el) => {
              const val = profile.elementCounts[el];
              const pct = Math.round((val / maxElementVal) * 100);
              const colorMap = {
                木: 'bg-[#2F6B4F]',
                火: 'bg-[#B83B2A]',
                土: 'bg-[#A67C37]',
                金: 'bg-[#7A7D82]',
                水: 'bg-[#254E70]',
              };
              const isFav = profile.favorableElements.includes(el);
              return (
                <div key={el} className="flex items-center gap-3 text-xs">
                  <span className="w-10 font-serif-tc font-bold text-[#1F1B16]">
                    {el} {isFav && <span className="text-[#2C6B54]">★</span>}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-[#EFE7D8] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colorMap[el]} transition-all`}
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-[#6B5F50] tabular-nums">{val}</span>
                </div>
              );
            })}
            <p className="text-[11px] text-[#6B5F50] pt-1">
              ★ 標記為建議補益之喜用五行（開運色：{profile.luckyColors.slice(0, 4).join('、')} ｜ 幸運尾數：{profile.luckyNumbers.join('、')}）
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 paper-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-tc text-base font-bold text-[#1F1B16]">
              本命三元命卦與四吉四凶方
            </h2>
            <TermBadge termId="bazhai-overview" className="text-xs">
              東西四命原理
            </TermBadge>
          </div>

          {profile.kuaNote && (
            <div className="rounded-lg bg-[#FFF7E6] border border-[#E6C88C] px-3 py-2 text-xs text-[#7D5718]">
              {profile.kuaNote}
            </div>
          )}

          <div>
            <div className="text-xs font-bold text-[#2C6B54] mb-2">本命四吉方（宜作門向、床頭、書桌朝向）</div>
            <div className="grid grid-cols-2 gap-2">
              {profile.auspiciousDirections.map((d) => (
                <div
                  key={d.direction}
                  className="rounded-xl bg-[#EEF7F3] border border-[#2C6B54]/25 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[#1B523D]">{d.direction}（{d.trigram}）</span>
                  <span className="rounded bg-[#2C6B54] px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {d.star}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-[#B33A2B] mb-2">本命四凶方（宜作衛浴、儲藏室或化煞）</div>
            <div className="grid grid-cols-2 gap-2">
              {profile.inauspiciousDirections.map((d) => (
                <div
                  key={d.direction}
                  className="rounded-xl bg-[#FDF2F0] border border-[#B33A2B]/20 px-3 py-2 flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-[#7D261C]">{d.direction}（{d.trigram}）</span>
                  <span className="text-[11px] font-semibold text-[#B33A2B]">{d.star}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#5E5448] pt-1 border-t border-[#E5DAC7] space-y-1">
            <div>
              <strong>本命文昌：</strong>年干在「{profile.wenchangByYearGan.direction}」、日干在「{profile.wenchangByDayGan.direction}」
            </div>
            <div>
              <strong>貴人與合沖：</strong>三合（{profile.sanHeZodiacs.join('、')}）、六合（{profile.liuHeZodiac}）、
              <span className="text-[#B33A2B]">正沖忌（{profile.chongZodiac}）</span>
            </div>
          </div>
        </div>
      </section>

      {/* 七大核心功能模組入口 */}
      <section className="space-y-3">
        <h2 className="font-serif-tc text-lg font-bold text-[#1F1B16]">七大核心系統模組</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigate(m.id)}
                className="paper-card group rounded-2xl p-5 text-left hover:border-[#B33A2B]/60 hover:shadow-md transition flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.accent}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#F4ECE0] px-2.5 py-0.5 text-[11px] font-medium text-[#6B5F50]">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="mt-3.5 font-serif-tc text-base font-bold text-[#1F1B16] group-hover:text-[#B33A2B] transition">
                    {m.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5E5448] leading-relaxed">{m.subtitle}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B33A2B]">
                  進入功能 <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 近期收藏紀錄 */}
      {records.length > 0 && (
        <section className="paper-card rounded-2xl p-5 space-y-3">
          <h2 className="font-serif-tc text-base font-bold text-[#1F1B16]">近期收藏分析紀錄</h2>
          <div className="divide-y divide-[#ECE2D0]">
            {records.map((rec) => (
              <div key={rec.id} className="py-3 flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#F4ECE0] px-2 py-0.5 text-[11px] font-semibold text-[#8C5B16]">
                      {MODULE_LABELS[rec.module]}
                    </span>
                    <span className="text-sm font-bold text-[#1F1B16]">{rec.title}</span>
                  </div>
                  <p className="text-xs text-[#5E5448]">{rec.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRecord(rec.id)}
                  className="rounded-lg p-1.5 text-[#9A8C7A] hover:bg-[#FBECE9] hover:text-[#B33A2B] cursor-pointer"
                  title="刪除紀錄"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
