import { fetchTomorrowWeatherForecast } from "./index";

const createForecastDay = (
  date: string,
  maxTemp: number,
  minTemp: number,
  condition: string,
  chanceOfRain: number
) => ({
  date,
  day: {
    maxtemp_c: maxTemp,
    mintemp_c: minTemp,
    daily_chance_of_rain: chanceOfRain,
    condition: { text: condition },
  },
});

const createResponse = (payload: unknown, status = 200) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(payload),
  }) as unknown as Response;

describe("fetchTomorrowWeatherForecast", () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", mockFetch);
    vi.stubEnv("WEATHER_API_KEY", "test-api-key");
    mockFetch.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("東京の現地日付を基準に翌日の予報を取得して変換する", async () => {
    mockFetch.mockResolvedValueOnce(
      createResponse({
        location: { localtime: "2026-12-17 23:30" },
        forecast: {
          forecastday: [
            createForecastDay("2026-12-17", 12, 4, "晴れ", 10),
            createForecastDay("2026-12-18", 13.5, 5.2, "くもり", 30),
          ],
        },
      })
    );

    await expect(fetchTomorrowWeatherForecast()).resolves.toEqual({
      date: "2026-12-18",
      condition: "くもり",
      maxTempC: 13.5,
      minTempC: 5.2,
      chanceOfRain: 30,
    });

    const [requestUrl, requestInit] = mockFetch.mock.calls[0];
    const url = new URL(requestUrl);
    expect(url.searchParams.get("key")).toBe("test-api-key");
    expect(url.searchParams.get("q")).toBe("Tokyo,Japan");
    expect(url.searchParams.get("days")).toBe("2");
    expect(url.searchParams.get("lang")).toBe("ja");
    expect(requestInit).toEqual({ next: { revalidate: 3600 } });
  });

  it("APIキーが未設定の場合はAPIを呼び出さずエラーにする", async () => {
    vi.stubEnv("WEATHER_API_KEY", "");

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WEATHER_API_KEY is not set."
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("WeatherAPI.comのエラー内容を伝える", async () => {
    mockFetch.mockResolvedValueOnce(
      createResponse(
        { error: { code: 2006, message: "Invalid API key." } },
        401
      )
    );

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WeatherAPI.com error 2006: Invalid API key."
    );
  });

  it("翌日のデータが応答にない場合はエラーにする", async () => {
    mockFetch.mockResolvedValueOnce(
      createResponse({
        location: { localtime: "2026-12-17 23:30" },
        forecast: {
          forecastday: [createForecastDay("2026-12-17", 12, 4, "晴れ", 10)],
        },
      })
    );

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WeatherAPI.com did not return a forecast for 2026-12-18."
    );
  });

  it("必要な項目を含まない成功応答はエラーにする", async () => {
    mockFetch.mockResolvedValueOnce(
      createResponse({
        location: { localtime: "2026-12-17 23:30" },
        forecast: { forecastday: [{ date: "2026-12-18", day: {} }] },
      })
    );

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WeatherAPI.com returned an invalid forecast response."
    );
  });
});
