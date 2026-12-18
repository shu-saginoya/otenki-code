/**
 * @file 東京の翌日予報を返すAPI
 */

import { fetchTomorrowWeatherForecast } from "@/lib/weatherApi";

export const GET = async (): Promise<Response> => {
  try {
    const forecast = await fetchTomorrowWeatherForecast();
    return Response.json(forecast, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error(
      "天気予報の取得に失敗しました。",
      error instanceof Error ? error.name : "Unknown error"
    );
    return Response.json(
      { message: "天気予報を取得できませんでした。" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
};
