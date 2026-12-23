/**
 * @file 天気予報の取得状態と予報を表示する
 */

import { Button } from "@/components/buttons/Button";
import { Card } from "@/components/display/Card";
import { RegionDataAttribution } from "@/components/display/RegionDataAttribution";
import dayjs from "@/lib/dayjs";
import type { Region } from "@/types/region";
import type { DailyWeatherForecast } from "@/types/weather";

export type WeatherForecastState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "expired" }
  | { status: "success"; forecast: DailyWeatherForecast };

type WeatherForecastViewProps = {
  state: WeatherForecastState;
  region: Region;
  onRetry: () => void;
  onChangeRegion: () => void;
};

export const WeatherForecastView = ({
  state,
  region,
  onRetry,
  onChangeRegion,
}: WeatherForecastViewProps) => (
  <section aria-labelledby="weather-heading">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id="weather-heading" className="text-xl font-bold">
        天気予報
      </h2>
      <Button variant="outlined" color="primary" onClick={onChangeRegion}>
        地域を変更
      </Button>
    </div>
    <Card padding={4} className="text-foreground-dark">
      <p className="mb-4 font-bold">
        {region.prefectureName} {region.municipalityName}
      </p>
      {state.status === "loading" && (
        <p role="status">天気予報を読み込んでいます。</p>
      )}
      {(state.status === "error" || state.status === "expired") && (
        <div className="space-y-4">
          <p role="alert">
            {state.status === "error"
              ? "天気予報を取得できませんでした。"
              : "日付が変わりました。天気予報を取得し直してください。"}
          </p>
          <Button onClick={onRetry}>再試行</Button>
        </div>
      )}
      {state.status === "success" && (
        <div className="space-y-4">
          <p className="text-lg font-bold">
            あした{" "}
            <time dateTime={state.forecast.date}>
              {dayjs(state.forecast.date).format("M月D日（ddd）")}
            </time>
          </p>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt>天気</dt>
              <dd className="text-lg font-bold">{state.forecast.condition}</dd>
            </div>
            <div>
              <dt>降水確率</dt>
              <dd className="text-lg font-bold">
                {state.forecast.chanceOfRain}%
              </dd>
            </div>
            <div>
              <dt>最高気温</dt>
              <dd className="text-lg font-bold">{state.forecast.maxTempC}℃</dd>
            </div>
            <div>
              <dt>最低気温</dt>
              <dd className="text-lg font-bold">{state.forecast.minTempC}℃</dd>
            </div>
          </dl>
        </div>
      )}
      <div className="mt-4">
        <RegionDataAttribution />
      </div>
    </Card>
  </section>
);
