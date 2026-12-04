declare module 'lunar-javascript' {
  export class EightChar {
    setSect(sect: number): void;
    getYearGan(): string;
    getYearZhi(): string;
    getYearNaYin(): string;
    getMonthGan(): string;
    getMonthZhi(): string;
    getMonthNaYin(): string;
    getDayGan(): string;
    getDayZhi(): string;
    getDayNaYin(): string;
    getTimeGan(): string;
    getTimeZhi(): string;
    getTimeNaYin(): string;
  }

  export class Lunar {
    getEightChar(): EightChar;
    getJieQiTable(): Record<string, Solar>;
    getJieQi(): string;
    getYearInGanZhiExact(): string;
    getMonthInGanZhiExact(): string;
    getDayInGanZhi(): string;
    getTimeInGanZhi(): string;
    getYearShengXiaoExact(): string;
    getMonth(): number;
    getDay(): number;
    getMonthInChinese(): string;
    getDayInChinese(): string;
    getDayNaYin(): string;
    getZhiXing(): string;
    getDayTianShen(): string;
    getDayTianShenType(): string;
    getTimeTianShen(): string;
    getTimeTianShenType(): string;
    getXiu(): string;
    getXiuLuck(): string;
    getDayChongDesc(): string;
    getDaySha(): string;
    getDayYi(): string[];
    getDayJi(): string[];
    getDayJiShen(): string[];
    getDayXiongSha(): string[];
  }

  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar;
    static fromYmdHms(
      year: number,
      month: number,
      day: number,
      hour: number,
      minute: number,
      second: number,
    ): Solar;
    getYear(): number;
    getMonth(): number;
    getDay(): number;
    getHour(): number;
    getMinute(): number;
    next(days: number): Solar;
    getLunar(): Lunar;
  }
}
