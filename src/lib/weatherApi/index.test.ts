import type { fetchTomorrowWeatherForecast as FetchTomorrowWeatherForecast } from "./index";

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

const region = {
  municipalityCode: "131016",
  latitude: 35.694003,
  longitude: 139.753634,
};

describe("fetchTomorrowWeatherForecast", () => {
  const mockFetch = vi.fn();
  let fetchTomorrowWeatherForecast: (
    location?: typeof region
  ) => ReturnType<typeof FetchTomorrowWeatherForecast>;

  beforeEach(async () => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-17T14:30:00Z"));
    vi.stubGlobal("fetch", mockFetch);
    vi.stubEnv("WEATHER_API_KEY", "test-api-key");
    mockFetch.mockReset();
    const weatherApi = await import("./index");
    fetchTomorrowWeatherForecast = (location = region) =>
      weatherApi.fetchTomorrowWeatherForecast(location);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("選択地域の現地日付を基準に翌日の予報を取得して変換する", async () => {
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
    expect(url.searchParams.get("q")).toBe("35.694003,139.753634");
    expect(url.searchParams.get("days")).toBe("2");
    expect(url.searchParams.get("lang")).toBe("ja");
    expect(requestInit).toEqual({
      cache: "no-store",
      signal: expect.any(AbortSignal),
    });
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

    await expect(fetchTomorrowWeatherForecast()).rejects.toMatchObject({
      message: "WeatherAPI.com error 2006: Invalid API key.",
      kind: "api_error",
      details: { httpStatus: 401, apiCode: 2006 },
    });
  });

  it("通信エラーを分類し、URLなどの詳細をエラーに含めない", async () => {
    mockFetch.mockRejectedValueOnce(new Error("secret in request URL"));

    await expect(fetchTomorrowWeatherForecast()).rejects.toMatchObject({
      kind: "network_error",
      message: "WeatherAPI.com request failed.",
    });
  });

  it("JSONではないエラー応答でもHTTPステータスを記録できる", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: vi.fn().mockRejectedValue(new SyntaxError("invalid JSON")),
    });

    await expect(fetchTomorrowWeatherForecast()).rejects.toMatchObject({
      kind: "api_error",
      details: { httpStatus: 503 },
    });
  });

  it("ヘッダー取得が10秒を超えると中断し、次回再取得できる", async () => {
    let signal: AbortSignal | undefined;
    mockFetch.mockImplementationOnce((_url: URL, init: RequestInit) => {
      signal = init.signal ?? undefined;
      return new Promise((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(new Error("aborted")));
      });
    });
    const request = fetchTomorrowWeatherForecast();
    const rejection = expect(request).rejects.toMatchObject({
      kind: "timeout",
    });
    await vi.advanceTimersByTimeAsync(9_999);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await rejection;
    expect(signal?.aborted).toBe(true);

    mockFetch.mockResolvedValueOnce(
      createResponse({
        location: { localtime: "2026-12-17 23:30" },
        forecast: {
          forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
        },
      })
    );
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      date: "2026-12-18",
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("ヘッダー取得と本文受信を合わせて10秒を超えた場合も中断する", async () => {
    let signal: AbortSignal | undefined;
    mockFetch.mockImplementationOnce((_url: URL, init: RequestInit) => {
      signal = init.signal ?? undefined;
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            ok: true,
            json: () =>
              new Promise((_resolve, reject) => {
                signal?.addEventListener("abort", () =>
                  reject(new Error("aborted"))
                );
              }),
          });
        }, 7_000);
      });
    });

    const request = fetchTomorrowWeatherForecast();
    const rejection = expect(request).rejects.toMatchObject({
      kind: "timeout",
    });
    await vi.advanceTimersByTimeAsync(9_999);
    expect(signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await rejection;
    expect(signal?.aborted).toBe(true);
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

  it("有効な予報を1時間未満は再利用し、1時間後に再取得する", async () => {
    const payload = {
      location: { localtime: "2026-12-17 10:00" },
      forecast: {
        forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
      },
    };
    vi.setSystemTime(new Date("2026-12-17T01:00:00Z"));
    mockFetch.mockResolvedValue(createResponse(payload));

    const first = await fetchTomorrowWeatherForecast();
    first.condition = "変更";
    vi.setSystemTime(new Date("2026-12-17T01:59:59Z"));
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      condition: "晴れ",
    });
    expect(mockFetch).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date("2026-12-17T02:00:00Z"));
    mockFetch.mockResolvedValue(
      createResponse({
        location: { localtime: "2026-12-17 11:00" },
        forecast: {
          forecastday: [createForecastDay("2026-12-18", 14, 6, "雨", 60)],
        },
      })
    );
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      condition: "雨",
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("異なる地域の予報キャッシュを混同しない", async () => {
    const otherRegion = {
      municipalityCode: "271004",
      latitude: 34.6937,
      longitude: 135.5023,
    };
    const payload = {
      location: { localtime: "2026-12-17 10:00" },
      forecast: {
        forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
      },
    };
    mockFetch.mockResolvedValue(createResponse(payload));

    await fetchTomorrowWeatherForecast();
    await fetchTomorrowWeatherForecast(otherRegion);
    await fetchTomorrowWeatherForecast();

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(new URL(mockFetch.mock.calls[0][0]).searchParams.get("q")).toBe(
      "35.694003,139.753634"
    );
    expect(new URL(mockFetch.mock.calls[1][0]).searchParams.get("q")).toBe(
      "34.6937,135.5023"
    );
  });

  it("日本時間の日付が変わると1時間以内でも再取得する", async () => {
    vi.setSystemTime(new Date("2026-12-17T14:59:00Z"));
    mockFetch
      .mockResolvedValueOnce(
        createResponse({
          location: { localtime: "2026-12-17 23:59" },
          forecast: {
            forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
          },
        })
      )
      .mockResolvedValueOnce(
        createResponse({
          location: { localtime: "2026-12-18 00:01" },
          forecast: {
            forecastday: [createForecastDay("2026-12-19", 14, 6, "雨", 60)],
          },
        })
      );

    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      date: "2026-12-18",
    });
    vi.setSystemTime(new Date("2026-12-17T15:01:00Z"));
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      date: "2026-12-19",
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("取得中に日付が変わり古い現地日付が返った場合、キャッシュせず次回再取得する", async () => {
    vi.setSystemTime(new Date("2026-12-17T14:59:59Z"));
    mockFetch.mockImplementationOnce(async () => {
      vi.setSystemTime(new Date("2026-12-17T15:00:00Z"));
      return createResponse({
        location: { localtime: "2026-12-17 23:59" },
        forecast: {
          forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
        },
      });
    });
    mockFetch.mockResolvedValueOnce(
      createResponse({
        location: { localtime: "2026-12-18 00:00" },
        forecast: {
          forecastday: [createForecastDay("2026-12-19", 14, 6, "雨", 60)],
        },
      })
    );

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WeatherAPI.com returned an outdated Japan local date."
    );
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      date: "2026-12-19",
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("不正な成功応答はキャッシュせず次回再取得する", async () => {
    mockFetch
      .mockResolvedValueOnce(
        createResponse({
          location: { localtime: "2026-12-17 23:30" },
          forecast: { forecastday: [{ date: "2026-12-18", day: {} }] },
        })
      )
      .mockResolvedValueOnce(
        createResponse({
          location: { localtime: "2026-12-17 23:30" },
          forecast: {
            forecastday: [createForecastDay("2026-12-18", 13, 5, "晴れ", 10)],
          },
        })
      );

    await expect(fetchTomorrowWeatherForecast()).rejects.toThrow(
      "WeatherAPI.com returned an invalid forecast response."
    );
    await expect(fetchTomorrowWeatherForecast()).resolves.toMatchObject({
      date: "2026-12-18",
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
