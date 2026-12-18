/**
 * @file トップページ
 */

import { WeatherForecast } from "@/features/weather/components/WeatherForecast";

export default function Home() {
  return (
    <div className="mx-auto max-w-lg px-4 py-10 text-foreground-dark">
      <h1 className="mb-6 text-2xl font-bold">お天気コーデ</h1>
      <WeatherForecast />
    </div>
  );
}
