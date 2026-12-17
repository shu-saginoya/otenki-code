/**
 * @file WeatherAPI.comから東京の翌日予報を取得する
 */

import "server-only";

import dayjs from "@/lib/dayjs";
import type { DailyWeatherForecast } from "@/types/weather";

import type {
  WeatherApiErrorResponse,
  WeatherApiForecastDay,
  WeatherApiForecastResponse,
} from "./types";

const API_URL = "https://api.weatherapi.com/v1/forecast.json";
const CACHE_DURATION_MS = 60 * 60 * 1000;
const TOKYO_TIME_FORMAT = "YYYY-MM-DD HH:mm";
const TOKYO_TIME_ZONE = "Asia/Tokyo";

let cachedForecast:
  | {
      apiKey: string;
      tokyoDate: string;
      cachedAt: number;
      forecast: DailyWeatherForecast;
    }
  | undefined;

/**
 * オブジェクトかどうかを判定する
 */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * 有限の数値かどうかを判定する
 */
const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

/**
 * WeatherAPI.comの1日分の予報として必要な項目があるかを判定する
 */
const isWeatherApiForecastDay = (
  value: unknown
): value is WeatherApiForecastDay => {
  if (!isRecord(value) || typeof value.date !== "string") {
    return false;
  }

  if (!isRecord(value.day) || !isRecord(value.day.condition)) {
    return false;
  }

  const { maxtemp_c, mintemp_c, daily_chance_of_rain } = value.day;
  const { text } = value.day.condition;

  return (
    isFiniteNumber(maxtemp_c) &&
    isFiniteNumber(mintemp_c) &&
    isFiniteNumber(daily_chance_of_rain) &&
    daily_chance_of_rain >= 0 &&
    daily_chance_of_rain <= 100 &&
    typeof text === "string"
  );
};

/**
 * WeatherAPI.comの予報応答として必要な項目があるかを判定する
 */
const isWeatherApiForecastResponse = (
  value: unknown
): value is WeatherApiForecastResponse => {
  if (!isRecord(value) || !isRecord(value.location)) {
    return false;
  }

  if (
    typeof value.location.localtime !== "string" ||
    !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value.location.localtime)
  ) {
    return false;
  }

  if (!isRecord(value.forecast) || !Array.isArray(value.forecast.forecastday)) {
    return false;
  }

  return value.forecast.forecastday.every(isWeatherApiForecastDay);
};

/**
 * WeatherAPI.comのエラー応答からエラー情報を読み取る
 */
const isWeatherApiErrorResponse = (
  value: unknown
): value is WeatherApiErrorResponse =>
  isRecord(value) &&
  isRecord(value.error) &&
  typeof value.error.code === "number" &&
  typeof value.error.message === "string";

/**
 * 東京の翌日予報を取得し、アプリ内の型に変換する
 *
 * @throws APIキーが未設定の場合、API要求に失敗した場合、または応答形式が不正な場合
 */
export const fetchTomorrowWeatherForecast =
  async (): Promise<DailyWeatherForecast> => {
    const apiKey = process.env.WEATHER_API_KEY;
    if (!apiKey) {
      throw new Error("WEATHER_API_KEY is not set.");
    }

    const now = Date.now();
    const tokyoDate = dayjs(now).tz(TOKYO_TIME_ZONE).format("YYYY-MM-DD");
    if (
      cachedForecast?.apiKey === apiKey &&
      cachedForecast.tokyoDate === tokyoDate &&
      now >= cachedForecast.cachedAt &&
      now - cachedForecast.cachedAt < CACHE_DURATION_MS
    ) {
      return { ...cachedForecast.forecast };
    }

    const url = new URL(API_URL);
    url.search = new URLSearchParams({
      key: apiKey,
      q: "Tokyo,Japan",
      days: "2",
      lang: "ja",
    }).toString();

    const response = await fetch(url, { cache: "no-store" });
    const payload: unknown = await response.json();

    if (!response.ok) {
      if (isWeatherApiErrorResponse(payload)) {
        throw new Error(
          `WeatherAPI.com error ${payload.error.code}: ${payload.error.message}`
        );
      }

      throw new Error(
        `WeatherAPI.com request failed with status ${response.status}.`
      );
    }

    if (!isWeatherApiForecastResponse(payload)) {
      throw new Error("WeatherAPI.com returned an invalid forecast response.");
    }

    const tokyoLocalTime = dayjs.utc(
      payload.location.localtime,
      TOKYO_TIME_FORMAT,
      true
    );
    if (!tokyoLocalTime.isValid()) {
      throw new Error("WeatherAPI.com returned an invalid Tokyo local time.");
    }

    const receivedAt = Date.now();
    const currentTokyoDate = dayjs(receivedAt)
      .tz(TOKYO_TIME_ZONE)
      .format("YYYY-MM-DD");
    if (tokyoLocalTime.format("YYYY-MM-DD") !== currentTokyoDate) {
      throw new Error("WeatherAPI.com returned an outdated Tokyo local date.");
    }

    const tomorrowDate = tokyoLocalTime.add(1, "day").format("YYYY-MM-DD");
    const tomorrow = payload.forecast.forecastday.find(
      (forecastDay) => forecastDay.date === tomorrowDate
    );
    if (!tomorrow) {
      throw new Error(
        `WeatherAPI.com did not return a forecast for ${tomorrowDate}.`
      );
    }

    const forecast: DailyWeatherForecast = {
      date: tomorrow.date,
      condition: tomorrow.day.condition.text,
      maxTempC: tomorrow.day.maxtemp_c,
      minTempC: tomorrow.day.mintemp_c,
      chanceOfRain: tomorrow.day.daily_chance_of_rain,
    };

    cachedForecast = {
      apiKey,
      tokyoDate: currentTokyoDate,
      cachedAt: receivedAt,
      forecast,
    };
    return { ...forecast };
  };
