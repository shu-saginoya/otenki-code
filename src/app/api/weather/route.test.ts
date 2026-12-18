import { fetchTomorrowWeatherForecast } from "@/lib/weatherApi";

import { GET } from "./route";

vi.mock("@/lib/weatherApi", () => ({
  fetchTomorrowWeatherForecast: vi.fn(),
}));

describe("天気予報API", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("取得した予報をキャッシュ不可のレスポンスとして返す", async () => {
    const forecast = {
      date: "2026-12-18",
      condition: "くもり",
      maxTempC: 13.5,
      minTempC: 5.2,
      chanceOfRain: 30,
    };
    vi.mocked(fetchTomorrowWeatherForecast).mockResolvedValueOnce(forecast);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual(forecast);
  });

  it("取得失敗をクライアントに通知し、詳細を露出しない", async () => {
    vi.mocked(fetchTomorrowWeatherForecast).mockRejectedValueOnce(
      new Error("sensitive details")
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET();
    expect(response.status).toBe(500);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      message: "天気予報を取得できませんでした。",
    });
    expect(log).toHaveBeenCalled();
    expect(JSON.stringify(log.mock.calls)).not.toContain("sensitive details");
  });
});
