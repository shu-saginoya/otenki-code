"use client";

/**
 * @file トップページ
 */

import { useState } from "react";

import { RegionSelector } from "@/features/region/components/RegionSelector";
import { WeatherForecast } from "@/features/weather/components/WeatherForecast";
import type { Region } from "@/types/region";

export default function Home() {
  const [region, setRegion] = useState<Region>();
  const [isChangingRegion, setIsChangingRegion] = useState(false);

  return (
    <div className="mx-auto max-w-lg px-4 py-10 text-foreground-dark">
      <h1 className="mb-6 text-2xl font-bold">お天気コーデ</h1>
      {!region || isChangingRegion ? (
        <RegionSelector
          currentRegion={region}
          onSelect={(selectedRegion) => {
            setRegion(selectedRegion);
            setIsChangingRegion(false);
          }}
          onCancel={region ? () => setIsChangingRegion(false) : undefined}
        />
      ) : (
        <WeatherForecast
          region={region}
          onChangeRegion={() => setIsChangingRegion(true)}
        />
      )}
    </div>
  );
}
