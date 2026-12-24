/**
 * @file 選択した地域の翌日予報を返すAPI
 */

import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { getRegionByCode } from "@/features/region/utils/regionUtils";
import { fetchTomorrowWeatherForecast } from "@/lib/weatherApi";
import { WeatherApiError } from "@/lib/weatherApi/errors";

export const GET = async (request: Request): Promise<Response> => {
  await connection();

  const regionCode = new URL(request.url).searchParams.get("regionCode");
  if (!regionCode || !/^\d+$/.test(regionCode)) {
    return Response.json(
      { message: "天気予報を表示する地域を選択してください。" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const region = getRegionByCode(regionCode);
  if (!region) {
    return Response.json(
      { message: "指定された地域が見つかりません。" },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const forecast = await fetchTomorrowWeatherForecast(region);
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
