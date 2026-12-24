"use client";

/**
 * @file 選択した地域の翌日予報を取得し、表示する
 */

import { useEffect, useState } from "react";

import dayjs from "@/lib/dayjs";
import type { Region } from "@/types/region";
import type { DailyWeatherForecast } from "@/types/weather";
import { fetcher } from "@/utils/fetchUtils";

import {
  WeatherForecastView,
  type WeatherForecastState,
} from "./WeatherForecastView";

type WeatherForecastProps = {
  region: Region;
  onChangeRegion: () => void;
};

export const WeatherForecast = ({
  region,
  onChangeRegion,
}: WeatherForecastProps) => {
  const [state, setState] = useState<WeatherForecastState>({
    status: "loading",
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const load = async () => {
      try {
        const query = new URLSearchParams({
          regionCode: region.municipalityCode,
        });
        const forecast = await fetcher<DailyWeatherForecast>(
          `/api/weather?${query}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );
        if (controller.signal.aborted) return;

        const expiresAt = dayjs.tz(forecast.date, "Asia/Tokyo").valueOf();
        const checkDate = () => {
          if (Date.now() >= expiresAt) {
            setState({ status: "expired" });
          }
        };

        if (
          forecast.date !==
          dayjs().tz("Asia/Tokyo").add(1, "day").format("YYYY-MM-DD")
        ) {
          setState({ status: "expired" });
          return;
        }

        setState({ status: "success", forecast });
        timer = setTimeout(checkDate, Math.max(0, expiresAt - Date.now()));
        document.addEventListener("visibilitychange", checkDate);
        controller.signal.addEventListener("abort", () =>
          document.removeEventListener("visibilitychange", checkDate)
        );
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: "error" });
        }
      }
    };

    void load();
    return () => {
      controller.abort();
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [attempt, region.municipalityCode]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  };

  return (
    <WeatherForecastView
      state={state}
      region={region}
      onRetry={retry}
      onChangeRegion={onChangeRegion}
    />
  );
};
