/**
 * @file WeatherAPI.comから選択した地域の翌日予報を取得する
 */

import "server-only";

import { unstable_rethrow } from "next/navigation";

import dayjs from "@/lib/dayjs";
import type { Region } from "@/types/region";
import type { DailyWeatherForecast } from "@/types/weather";

import { WeatherApiError } from "./errors";
import type {
  WeatherApiErrorResponse,
  WeatherApiForecastDay,
  WeatherApiForecastResponse,
} from "./types";

const API_URL = "https://api.weatherapi.com/v1/forecast.json";
const CACHE_DURATION_MS = 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10 * 1000;
const JAPAN_TIME_FORMAT = "YYYY-MM-DD HH:mm";
const JAPAN_TIME_ZONE = "Asia/Tokyo";

type WeatherLocation = Pick<
  Region,
  "municipalityCode" | "latitude" | "longitude"
>;

type CachedForecast = {
  apiKey: string;
  japanDate: string;
  cachedAt: number;
  forecast: DailyWeatherForecast;
};

const cachedForecasts = new Map<string, CachedForecast>();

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
 * 選択した地域の翌日予報を取得し、アプリ内の型に変換する
 *
 * @throws APIキーが未設定の場合、API要求に失敗した場合、または応答形式が不正な場合
 */
export const fetchTomorrowWeatherForecast = async (
  location: WeatherLocation
): Promise<DailyWeatherForecast> => {
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    throw new WeatherApiError("missing_api_key", "WEATHER_API_KEY is not set.");
  }

  const now = Date.now();
  const japanDate = dayjs(now).tz(JAPAN_TIME_ZONE).format("YYYY-MM-DD");
  const cachedForecast = cachedForecasts.get(location.municipalityCode);
  if (
    cachedForecast?.apiKey === apiKey &&
    cachedForecast.japanDate === japanDate &&
    now >= cachedForecast.cachedAt &&
    now - cachedForecast.cachedAt < CACHE_DURATION_MS
  ) {
    return { ...cachedForecast.forecast };
  }

  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    key: apiKey,
    q: `${location.latitude},${location.longitude}`,
    days: "2",
    lang: "ja",
  }).toString();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  let payload: unknown;
  try {
    try {
      response = await fetch(url, {
        cache: "no-store",
        signal: controller.signal,
      });
    } catch (error) {
      unstable_rethrow(error);
      if (controller.signal.aborted) {
        throw new WeatherApiError("timeout", "WeatherAPI.com timed out.");
      }
      throw new WeatherApiError(
        "network_error",
        "WeatherAPI.com request failed."
      );
    }

    try {
      payload = await response.json();
    } catch (error) {
      unstable_rethrow(error);
      if (controller.signal.aborted) {
        throw new WeatherApiError("timeout", "WeatherAPI.com timed out.");
      }
      if (!response.ok) {
        throw new WeatherApiError(
          "api_error",
          `WeatherAPI.com request failed with status ${response.status}.`,
          { httpStatus: response.status }
        );
      }
      throw new WeatherApiError(
        "invalid_response",
        "WeatherAPI.com returned an invalid forecast response."
      );
    }
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    if (isWeatherApiErrorResponse(payload)) {
      throw new WeatherApiError(
        "api_error",
        `WeatherAPI.com error ${payload.error.code}: ${payload.error.message}`,
        { httpStatus: response.status, apiCode: payload.error.code }
      );
    }

    throw new WeatherApiError(
      "api_error",
      `WeatherAPI.com request failed with status ${response.status}.`,
      { httpStatus: response.status }
    );
  }

  if (!isWeatherApiForecastResponse(payload)) {
    throw new WeatherApiError(
      "invalid_response",
      "WeatherAPI.com returned an invalid forecast response."
    );
  }

  const japanLocalTime = dayjs.utc(
    payload.location.localtime,
    JAPAN_TIME_FORMAT,
    true
  );
  if (!japanLocalTime.isValid()) {
    throw new WeatherApiError(
      "invalid_response",
      "WeatherAPI.com returned an invalid Japan local time."
    );
  }

  const receivedAt = Date.now();
  const currentJapanDate = dayjs(receivedAt)
    .tz(JAPAN_TIME_ZONE)
    .format("YYYY-MM-DD");
  if (japanLocalTime.format("YYYY-MM-DD") !== currentJapanDate) {
    throw new WeatherApiError(
      "outdated_date",
      "WeatherAPI.com returned an outdated Japan local date."
    );
  }

  const tomorrowDate = japanLocalTime.add(1, "day").format("YYYY-MM-DD");
  const tomorrow = payload.forecast.forecastday.find(
    (forecastDay) => forecastDay.date === tomorrowDate
  );
  if (!tomorrow) {
    throw new WeatherApiError(
      "missing_forecast",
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

  cachedForecasts.set(location.municipalityCode, {
    apiKey,
    japanDate: currentJapanDate,
    cachedAt: receivedAt,
    forecast,
  });
  return { ...forecast };
};
