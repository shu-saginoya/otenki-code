import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";

import { fetcher } from "@/utils/fetchUtils";
import type { Region } from "@/types/region";

import { WeatherForecast } from "./index";

vi.mock("@/utils/fetchUtils", () => ({ fetcher: vi.fn() }));

const forecast = {
  date: "2026-12-18",
  condition: "くもり",
  maxTempC: 13.5,
  minTempC: 5.2,
  chanceOfRain: 30,
};

const region: Region = {
  municipalityCode: "131016",
  municipalityName: "千代田区",
  prefectureCode: "130001",
  prefectureName: "東京都",
  latitude: 35.694003,
  longitude: 139.753634,
};

describe("WeatherForecast", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T14:59:00Z"));
    vi.mocked(fetcher).mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("取得中を表示し、取得した予報を表示する", async () => {
    const { promise, resolve } = Promise.withResolvers<typeof forecast>();
    vi.mocked(fetcher).mockReturnValueOnce(promise);

    render(<WeatherForecast region={region} onChangeRegion={vi.fn()} />);
    expect(screen.getByRole("status").textContent).toContain("読み込んで");
    await act(async () => {
      resolve(forecast);
    });

    expect(screen.getByText("くもり")).toBeTruthy();
    expect(screen.getByText("13.5℃")).toBeTruthy();
    expect(screen.getByText("5.2℃")).toBeTruthy();
    expect(screen.getByText("30%")).toBeTruthy();
    expect(fetcher).toHaveBeenCalledWith(
      "/api/weather?regionCode=131016",
      expect.any(Object)
    );
    expect(screen.getByText("12月18日（金）").getAttribute("datetime")).toBe(
      "2026-12-18"
    );
  });

  it("取得失敗を表示し、再試行できる", async () => {
    vi.mocked(fetcher)
      .mockRejectedValueOnce(new Error("fetch failed"))
      .mockResolvedValueOnce(forecast);

    await act(async () => {
      render(<WeatherForecast region={region} onChangeRegion={vi.fn()} />);
    });
    expect(screen.getByRole("alert").textContent).toContain(
      "天気予報を取得できませんでした"
    );

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "再試行" }));
    });
    expect(screen.getByText("くもり")).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("地域を変更すると新しい地域の予報を取得する", async () => {
    vi.mocked(fetcher).mockResolvedValue(forecast);
    const { rerender } = render(
      <WeatherForecast region={region} onChangeRegion={vi.fn()} />
    );

    await act(async () => {
      rerender(
        <WeatherForecast
          region={{ ...region, municipalityCode: "271004" }}
          onChangeRegion={vi.fn()}
        />
      );
    });

    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenNthCalledWith(
      2,
      "/api/weather?regionCode=271004",
      expect.any(Object)
    );
  });

  it("東京の日付が変わると予報を隠し、再取得を促す", async () => {
    vi.mocked(fetcher).mockResolvedValueOnce(forecast);
    await act(async () => {
      render(<WeatherForecast region={region} onChangeRegion={vi.fn()} />);
    });
    expect(screen.getByText("くもり")).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(screen.queryByText("くもり")).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain(
      "日付が変わりました"
    );
    expect(screen.getByRole("button", { name: "再試行" })).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(1);

    vi.mocked(fetcher).mockResolvedValueOnce({
      ...forecast,
      date: "2026-12-19",
      condition: "晴れ",
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "再試行" }));
    });
    expect(screen.getByText("晴れ")).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("スリープから復帰したときにも古い予報を隠す", async () => {
    vi.mocked(fetcher).mockResolvedValueOnce(forecast);
    await act(async () => {
      render(<WeatherForecast region={region} onChangeRegion={vi.fn()} />);
    });

    vi.setSystemTime(new Date("2026-12-17T15:10:00Z"));
    act(() => {
      fireEvent(document, new Event("visibilitychange"));
    });
    expect(screen.queryByText("くもり")).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain(
      "日付が変わりました"
    );
  });

  it("取得時点ですでに古い予報は表示しない", async () => {
    vi.mocked(fetcher).mockResolvedValueOnce({
      ...forecast,
      date: "2026-12-17",
    });
    await act(async () => {
      render(<WeatherForecast region={region} onChangeRegion={vi.fn()} />);
    });
    expect(screen.queryByText("くもり")).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain(
      "日付が変わりました"
    );
  });
});
