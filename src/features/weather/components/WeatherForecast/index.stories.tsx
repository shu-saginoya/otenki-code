import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import type { Region } from "@/types/region";

import { WeatherForecastView } from "./WeatherForecastView";

const region: Region = {
  municipalityCode: "131016",
  municipalityName: "千代田区",
  prefectureCode: "130001",
  prefectureName: "東京都",
  latitude: 35.694003,
  longitude: 139.753634,
};

const meta = {
  title: "Features/WeatherForecast",
  component: WeatherForecastView,
  args: { onRetry: fn(), onChangeRegion: fn(), region },
} satisfies Meta<typeof WeatherForecastView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: { state: { status: "loading" } },
};

export const Success: Story = {
  args: {
    state: {
      status: "success",
      forecast: {
        date: "2026-12-18",
        condition: "くもり",
        maxTempC: 13.5,
        minTempC: 5.2,
        chanceOfRain: 30,
      },
    },
  },
};

export const Error: Story = {
  args: { state: { status: "error" } },
};

export const Expired: Story = {
  args: { state: { status: "expired" } },
};
