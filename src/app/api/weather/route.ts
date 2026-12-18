/**
 * @file 東京の翌日予報を返すAPI
 */

import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { fetchTomorrowWeatherForecast } from "@/lib/weatherApi";
import { WeatherApiError } from "@/lib/weatherApi/errors";

export const GET = async (): Promise<Response> => {
  await connection();

  try {
    const forecast = await fetchTomorrowWeatherForecast();
    return Response.json(forecast, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    unstable_rethrow(error);
    const details =
      error instanceof WeatherApiError
        ? { kind: error.kind, ...error.details }
        : { kind: "unexpected_error" };
    console.error("天気予報の取得に失敗しました。", details);
    return Response.json(
      { message: "天気予報を取得できませんでした。" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
};
