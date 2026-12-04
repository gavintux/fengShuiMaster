import { describe, expect, it } from 'vitest';
import {
  analyzeBazhai,
  analyzeOffice,
  analyzePhoneAdvisor,
  analyzePlates,
  analyzeWardrobe,
  analyzeWealthWenchang,
  analyzeZeri,
  calculatePersonalProfile,
  computeAnnualFlyingStars,
  computeKuaNumber,
  computeLifePathNumber,
  degreeToMountain24,
  evaluateWardrobeItem,
  getBazhaiStar,
  getTongGuanBridge,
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

describe('五行穿搭、品牌 Logo 與開運飾品引擎 (wardrobe)', () => {
  const samplePerson = {
    name: '林先生',
    gender: 'male' as const,
    birthDate: '1984-05-18',
    birthHour: 9,
  };

  it('正確計算五行通關橋樑與西方生命靈數', () => {
    // 金剋木 -> 水通關（金生水、水生木）
    expect(getTongGuanBridge('金', '木').bridge).toBe('水');
    // 木剋土 -> 火通關（木生火、火生土）
    expect(getTongGuanBridge('木', '土').bridge).toBe('火');
    // 1984-05-18 => 1+9+8+4+0+5+1+8 = 36 => 9
    const lp = computeLifePathNumber('1984-05-18');
    expect(lp.number).toBe(9);
  });

  it('能輸出完整的個人穿搭、每日干支穿衣、品牌排行與五大跨學派報告', () => {
    const res = analyzeWardrobe({
      person: samplePerson,
      date: '2026-12-04',
      occasion: 'business',
    });

    expect(res.dailyDressing.tiers.length).toBe(5);
    expect(res.schoolReports.length).toBe(5);
    expect(res.brandMatches.length).toBeGreaterThanOrEqual(25);
    expect(res.zodiacGuardian.zodiac).toBe('鼠');
    expect(res.zodiacGuardian.guardianBuddha).toBe('千手觀音菩薩');

    // 屬鼠者正沖「馬」，確認帶有午馬標誌的品牌有明確警示，而三合「猴/龍」品牌得分較高
    const polo = res.brandMatches.find((b) => b.brand.id === 'polo-ralph-lauren');
    const bape = res.brandMatches.find((b) => b.brand.id === 'bape');
    expect(polo).toBeTruthy();
    expect(bape).toBeTruthy();
    expect(polo!.cautions.some((c) => c.includes('正沖'))).toBe(true);
    expect(bape!.reasons.some((r) => r.includes('三合'))).toBe(true);
  });

  it('單品即時診斷能區分喜用三合高分單品與忌神正沖低分單品，並正確給出左右手配戴法則', () => {
    const profile = calculatePersonalProfile(samplePerson);
    const favEl = profile.favorableElements[0];
    const unfavEl = profile.unfavorableElements[0];

    const goodItem = evaluateWardrobeItem({
      person: samplePerson,
      itemCategory: 'charm_pendant',
      itemName: '六合貴人玉墜',
      colorElement: favEl,
      shapeStyle: favEl === '金' ? 'round_arc' : favEl === '木' ? 'long_vertical' : favEl === '水' ? 'wave_fluid' : favEl === '火' ? 'pointed_triangle' : 'square_block',
      materialStyle: favEl === '木' ? 'wood_agarwood' : favEl === '金' ? 'precious_metal' : favEl === '水' ? 'obsidian_water' : favEl === '火' ? 'crystal_colored' : 'jade_ceramic',
      animalZodiac: profile.liuHeZodiac,
      motifType: 'animal',
      occasion: 'daily',
      date: '2026-12-04',
    });

    const badItem = evaluateWardrobeItem({
      person: samplePerson,
      itemCategory: 'charm_pendant',
      itemName: '正沖忌神吊飾',
      colorElement: unfavEl,
      shapeStyle: 'irregular_hollow',
      materialStyle: unfavEl === '木' ? 'cotton_linen' : unfavEl === '金' ? 'precious_metal' : unfavEl === '水' ? 'obsidian_water' : unfavEl === '火' ? 'crystal_colored' : 'wool_knit',
      animalZodiac: profile.chongZodiac,
      motifType: 'animal',
      occasion: 'daily',
      date: '2026-12-04',
    });

    expect(goodItem.score).toBeGreaterThan(badItem.score + 20);
    expect(badItem.warnings.some((w) => w.includes('正沖'))).toBe(true);
    expect(badItem.tongGuanSolutions.length).toBeGreaterThan(0);

    // 檢查手飾左進右出法則：黑曜石建議右手排濁，一般喜用飾品建議左手吸納
    const obsidianBracelet = evaluateWardrobeItem({
      person: samplePerson,
      itemCategory: 'bracelet_watch',
      colorElement: '水',
      shapeStyle: 'round_arc',
      materialStyle: 'obsidian_water',
      occasion: 'protection',
    });
    expect(obsidianBracelet.wearingAdvice).toContain('右手');

    const wealthBracelet = evaluateWardrobeItem({
      person: samplePerson,
      itemCategory: 'bracelet_watch',
      colorElement: '土',
      shapeStyle: 'round_arc',
      materialStyle: 'jade_ceramic',
      occasion: 'wealth',
    });
    expect(wealthBracelet.wearingAdvice).toContain('左手');
  });
});

describe('通訊行實戰：手機購機（品牌／機色／保護殼通關）與 09 門號選號 (phoneAdvisor & plate)', () => {
  const samplePerson = {
    name: '林先生',
    gender: 'male' as const,
    birthDate: '1984-05-18',
    birthHour: 9,
  };

  it('能為命主產出 11 大手機品牌排行、開運色、忌神實機保護殼通關方案與 LINE 文案', () => {
    const profile = calculatePersonalProfile(samplePerson);
    const unfavEl = profile.unfavorableElements[0];

    const res = analyzePhoneAdvisor({
      person: samplePerson,
      goal: 'wealth',
      inStockBodyColorElement: unfavEl,
    });

    expect(res.brandRecommendations.length).toBe(11);
    expect(res.brandRecommendations[0].score).toBeGreaterThanOrEqual(
      res.brandRecommendations[res.brandRecommendations.length - 1].score,
    );
    expect(res.colorRecommendations.length).toBe(5);
    expect(res.colorRecommendations[0].status).toBe('本命最旺首選');
    expect(res.caseRescuePlan.isUnfavorableBody).toBe(true);
    expect(res.caseRescuePlan.recommendedCaseElement).not.toBe(unfavEl);
    expect(res.luckyTailKeywords.length).toBeGreaterThanOrEqual(3);
    expect(res.salesCopyText).toContain('林先生');
    expect(res.salesCopyText).toContain('手機品牌推薦');
  });

  it('手機門號模式能正確格式化 09XX-XXX-XXX、略過固定字頭 09 並分辨吉凶門號', () => {
    const res = analyzePlates({
      person: samplePerson,
      mode: 'candidates',
      purpose: 'phone',
      phoneGoal: 'wealth',
      candidates: ['0912-141-319', '0988-678-913', '0921-791-812'],
    });

    expect(res.results.length).toBe(3);
    expect(res.results[0].plate).toMatch(/^09\d{2}-\d{3}-\d{3}$/);
    // 略過前兩碼 09 後，8 碼解析出的 pairs 不應包含 '09'
    expect(res.results[0].pairs[0].raw.startsWith('09')).toBe(false);
    // 吉星門號分數明顯高於五鬼絕命門號 0921-791-812
    const bad = res.results.find((r) => r.plate === '0921-791-812');
    expect(bad).toBeTruthy();
    expect(res.results[0].totalScore).toBeGreaterThan(bad!.totalScore);

    // 測試手機前綴區間掃描（091234 + 4 碼）
    const rangeRes = analyzePlates({
      person: samplePerson,
      mode: 'range',
      purpose: 'phone',
      prefix: '091234',
      digitLength: 4,
      rangeStart: 1410,
      rangeEnd: 1425,
      limit: 5,
    });
    expect(rangeRes.scannedCount).toBe(16);
    expect(rangeRes.results[0].plate).toMatch(/^0912-341-4\d{2}$/);
  });
});
