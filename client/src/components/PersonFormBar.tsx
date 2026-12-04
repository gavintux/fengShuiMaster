import React, { useState } from 'react';
import { BookmarkPlus, Check, Trash2, User } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { TermBadge } from './TermBadge';

interface PersonFormBarProps {
  compact?: boolean;
}

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const shichenNames = [
    '子時', '丑時', '丑時', '寅時', '寅時', '卯時', '卯時', '辰時', '辰時',
    '巳時', '巳時', '午時', '午時', '未時', '未時', '申時', '申時', '酉時',
    '酉時', '戌時', '戌時', '亥時', '亥時', '晚子',
  ];
  return {
    hour: i,
    label: `${String(i).padStart(2, '0')}:00（${shichenNames[i]}）`,
  };
});

export const PersonFormBar: React.FC<PersonFormBarProps> = ({ compact = false }) => {
  const {
    person,
    profile,
    savedProfiles,
    setPerson,
    saveCurrentProfile,
    selectSavedProfile,
    removeSavedProfile,
  } = useProfile();

  const [savedToast, setSavedToast] = useState(false);

  const handleSave = async () => {
    await saveCurrentProfile();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="paper-card rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B33A2B]/10 text-[#B33A2B]">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-serif-tc text-sm sm:text-base font-bold text-[#1F1B16]">
              個人國曆生辰設定（全系統同步連動）
            </h3>
            {!compact && (
              <p className="text-xs text-[#6B5F50]">
                輸入一次即可套用於紅書擇日、八宅命卦、車牌選號、本命文昌與辦公桌擺放
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C3A7] bg-[#FAF4E8] px-3 py-1.5 text-xs font-medium text-[#5A4423] hover:border-[#B33A2B] hover:text-[#B33A2B] transition cursor-pointer"
        >
          {savedToast ? <Check className="h-3.5 w-3.5 text-[#2C6B54]" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
          {savedToast ? '已存入命盤庫' : '儲存此命盤'}
        </button>
      </div>

      {/* 表單欄位 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#5E5448] mb-1">姓名／稱呼</label>
          <input
            type="text"
            value={person.name ?? ''}
            onChange={(e) => setPerson({ ...person, name: e.target.value })}
            placeholder="例如：林先生"
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5E5448] mb-1">性別（影響三元命卦）</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setPerson({ ...person, gender: g })}
                className={`rounded-xl border py-2 text-sm font-medium transition cursor-pointer ${
                  person.gender === g
                    ? 'border-[#B33A2B] bg-[#B33A2B] text-white'
                    : 'border-[#DDD0BA] bg-white text-[#4A3F32] hover:bg-[#FAF4E8]'
                }`}
              >
                {g === 'male' ? '男命' : '女命'}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-[#5E5448] mb-1">國曆出生年月日</label>
          <input
            type="date"
            value={person.birthDate}
            onChange={(e) => setPerson({ ...person, birthDate: e.target.value })}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5E5448] mb-1">出生時間（時辰）</label>
          <select
            value={person.birthHour}
            onChange={(e) => setPerson({ ...person, birthHour: Number(e.target.value) })}
            className="w-full rounded-xl border border-[#DDD0BA] bg-white px-3 py-2 text-sm focus:border-[#B33A2B] focus:outline-none"
          >
            {HOURS.map((h) => (
              <option key={h.hour} value={h.hour}>
                {h.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 即時命理摘要列 */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-[#FAF5EB] border border-[#E7DAC3] px-4 py-2.5 text-xs">
        <span className="font-semibold text-[#1F1B16]">
          八字：{profile.fourPillars.year.ganZhi}年 {profile.fourPillars.month.ganZhi}月{' '}
          {profile.fourPillars.day.ganZhi}日 {profile.fourPillars.hour.ganZhi}時
        </span>
        <span className="text-[#6B5F50]">生肖：屬{profile.zodiac}（依立春換年）</span>
        <span>
          <TermBadge termId="bazhai-overview">
            {profile.kuaTrigram}命・{profile.lifeGroup}
          </TermBadge>
        </span>
        <span>
          <TermBadge termId="wuxing-shengke">
            日主{profile.dayMaster}({profile.dayMasterElement}・{profile.strengthLabel})，喜用：
            {profile.favorableElements.join('、')}
          </TermBadge>
        </span>
      </div>

      {/* 已儲存命盤快速切換 */}
      {savedProfiles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-medium text-[#7A6E60]">已存命盤：</span>
          {savedProfiles.map((sp) => (
            <div
              key={sp.id}
              className="inline-flex items-center gap-1 rounded-full border border-[#DFD2BC] bg-white pl-3 pr-1.5 py-1 text-xs"
            >
              <button
                type="button"
                onClick={() => selectSavedProfile(sp)}
                className="font-medium text-[#3C332A] hover:text-[#B33A2B] cursor-pointer"
              >
                {sp.name}（{sp.birthDate}）
              </button>
              <button
                type="button"
                onClick={() => removeSavedProfile(sp.id)}
                title="刪除紀錄"
                className="rounded-full p-0.5 text-[#9A8C7A] hover:bg-[#FBECE9] hover:text-[#B33A2B] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
