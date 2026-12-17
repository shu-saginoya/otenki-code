/**
 * @file アプリ内で扱う天気予報の型定義
 */

/**
 * 1日分の天気予報
 */
export type DailyWeatherForecast = {
  date: string;
  condition: string;
  maxTempC: number;
  minTempC: number;
  chanceOfRain: number;
};
