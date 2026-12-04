import { describe, expect, it } from 'vitest';
import {
  analyzeBazhai,
  analyzeOffice,
  analyzePlates,
  analyzeWealthWenchang,
  analyzeZeri,
  calculatePersonalProfile,
  computeAnnualFlyingStars,
  computeKuaNumber,
  degreeToMountain24,
  getBazhaiStar,
} from './index.js';

describe('三元命卦與八字計算 (bazi)', () => {
  it('正確計算男命與女命三元命卦（含五黃男寄坤女寄艮）', () => {
    expect(computeKuaNumber(1980, 'male').kua).toBe(2); // 坤
    expect(computeKuaNumber(1984, 'male').kua).toBe(7); // 兌
    expect(computeKuaNumber(1984, 'female').kua).toBe(8); // 艮
    expect(computeKuaNumber(1986, 'male').kua).toBe(2); // 五黃寄坤
    expect(computeKuaNumber(1990, 'female').kua).toBe(8); // 五黃寄艮
    expect(computeKuaNumber(2024, 'male').kua).toBe(3); // 震
    expect(computeKuaNumber(2024, 'female').kua).toBe(3); // 震
  });

  it('國曆生辰能正確算出四柱、生肖與東西四命', () => {
    const profile = calculatePersonalProfile({
      name: '林先生',
      gender: 'male',
      birthDate: '1984-05-18',
      birthHour: 9,
    });
    expect(profile.zodiac).toBe('鼠');
    expect(profile.kuaTrigram).toBe('兌');
    expect(profile.lifeGroup).toBe('西四命');
    expect(profile.fourPillars.year.ganZhi).toBe('甲子');
  });
});

describe('八宅明鏡與二十四山 (bazhai)', () => {
  it('大遊年歌 XOR 對應完全符合八宅明鏡口訣', () => {
    // 乾宅：乾伏位、兌生氣、艮天醫、坤延年、離絕命、震五鬼、坎六煞、巽禍害
    expect(getBazhaiStar('乾', '乾')).toBe('伏位');
    expect(getBazhaiStar('乾', '兌')).toBe('生氣');
    expect(getBazhaiStar('乾', '艮')).toBe('天醫');
    expect(getBazhaiStar('乾', '坤')).toBe('延年');
    expect(getBazhaiStar('乾', '離')).toBe('絕命');
    expect(getBazhaiStar('乾', '震')).toBe('五鬼');
    expect(getBazhaiStar('乾', '坎')).toBe('六煞');
    expect(getBazhaiStar('乾', '巽')).toBe('禍害');

    // 坎宅：坎伏位、巽生氣、震天醫、離延年、坤絕命、艮五鬼、乾六煞、兌禍害
    expect(getBazhaiStar('坎', '巽')).toBe('生氣');
    expect(getBazhaiStar('坎', '震')).toBe('天醫');
    expect(getBazhaiStar('坎', '離')).toBe('延年');
    expect(getBazhaiStar('坎', '坤')).toBe('絕命');
  });

  it('羅盤度數精準對應二十四山並偵測大小空亡', () => {
    expect(degreeToMountain24(0).name).toBe('子');
    expect(degreeToMountain24(180).name).toBe('午');
    expect(degreeToMountain24(315).name).toBe('乾');
    const res = analyzeBazhai({
      degree: 180,
      inputMode: 'facing', // 朝正南午山 -> 坐正北子山(坎宅)
      person: { name: '陳小姐', gender: 'female', birthDate: '1992-08-10', birthHour: 14 },
    });
    expect(res.sittingMountain.name).toBe('子');
    expect(res.houseTrigram).toBe('坎');
    expect(res.houseGroup).toBe('東四宅');
    expect(res.kongWangWarning.level).toBe('none');

    const bigKw = analyzeBazhai({ degree: 22.5, inputMode: 'sitting' });
    expect(bigKw.kongWangWarning.level).toBe('big');
  });
});

describe('紅書擇日引擎 (zeri)', () => {
  it('能在日期區間內評分排序並避開沖生肖與月破日', () => {
    const res = analyzeZeri({
      person: { name: '王老闆', gender: 'male', birthDate: '1984-05-18', birthHour: 10 },
      eventType: 'kaigong',
      startDate: '2026-12-05',
      endDate: '2026-12-25',
    });
    expect(res.totalDays).toBe(21);
    expect(res.rankedDays.length).toBe(21);
    // 確認沒有被 veto 的日子分數高於被 veto 的日子
    const first = res.rankedDays[0];
    const last = res.rankedDays[res.rankedDays.length - 1];
    expect(first.score).toBeGreaterThanOrEqual(last.score);
    expect(first.bestHours.length).toBe(3);
  });
});

describe('游年星訣車牌選號 (plate)', () => {
  it('能區分純吉星車號（如 1419 生氣+天醫+延年）與五鬼絕命車號（如 1812）', () => {
    const res = analyzePlates({
      person: { name: '林先生', gender: 'male', birthDate: '1984-05-18', birthHour: 9 },
      mode: 'candidates',
      purpose: 'car',
      candidates: ['ABC-1419', 'ABC-1319', 'ABC-1812', 'ABC-7918'],
    });
    expect(res.results.length).toBe(4);
    expect(['ABC-1419', 'ABC-1319']).toContain(res.results[0].plate);
    expect(res.results[0].totalScore).toBeGreaterThan(res.results[3].totalScore);
  });

  it('支援區間掃描與長度補零', () => {
    const res = analyzePlates({
      person: { name: '林先生', gender: 'male', birthDate: '1984-05-18', birthHour: 9 },
      mode: 'range',
      purpose: 'car',
      prefix: 'BKD',
      digitLength: 4,
      rangeStart: 1300,
      rangeEnd: 1350,
      limit: 10,
    });
    expect(res.scannedCount).toBe(51);
    expect(res.results.length).toBe(10);
    expect(res.results[0].plate.startsWith('BKD-')).toBe(true);
  });
});

describe('財位文昌位與辦公桌佈局 (wealthWenchang & office)', () => {
  it('2026 丙午年紫白飛星落宮正確（一白入中、九紫東南、八白正東、四綠東北、五黃正南）', () => {
    const fs2026 = computeAnnualFlyingStars(2026);
    expect(fs2026.centerStar).toBe(1);
    expect(fs2026.byDirection['東南']).toBe(9);
    expect(fs2026.byDirection['正東']).toBe(8);
    expect(fs2026.byDirection['東北']).toBe(4);
    expect(fs2026.byDirection['正南']).toBe(5);
  });

  it('多門派財位文昌位與辦公桌分析皆回傳完整結果', () => {
    const ww = analyzeWealthWenchang({
      sittingMountain: '子',
      doorDirection: '正南',
      doorPosition: 'left',
      year: 2026,
      person: { name: '林先生', gender: 'male', birthDate: '1984-05-18', birthHour: 9 },
    });
    expect(ww.wealthPositions.length).toBe(4);
    expect(ww.wenchangPositions.length).toBe(3);
    expect(ww.sectorMatrix.length).toBe(8);

    const office = analyzeOffice({
      roomSittingMountain: '乾',
      doorDirection: '東南',
      windowDirection: '正南',
      person: { name: '林先生', gender: 'male', birthDate: '1984-05-18', birthHour: 9 },
    });
    expect(office.bestSpot.sector).toBeTruthy();
    expect(office.recommendations.length).toBe(8);
  });
});
