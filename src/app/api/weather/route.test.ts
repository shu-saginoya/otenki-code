import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";

import { fetchTomorrowWeatherForecast } from "@/lib/weatherApi";
import { WeatherApiError } from "@/lib/weatherApi/errors";

import { GET } from "./route";

const createRequest = (regionCode = "131016") =>
  new Request(`http://localhost/api/weather?regionCode=${regionCode}`);

vi.mock("next/server", () => ({
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("next/navigation", () => ({
  unstable_rethrow: vi.fn(),
}));
vi.mock("@/lib/weatherApi", () => ({
  fetchTomorrowWeatherForecast: vi.fn(),
}));

describe("天気予報API", () => {
  beforeEach(() => {
    vi.mocked(fetchTomorrowWeatherForecast).mockReset();
  });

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

    const response = await GET(createRequest());
    expect(connection).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual(forecast);
    expect(fetchTomorrowWeatherForecast).toHaveBeenCalledWith(
      expect.objectContaining({ municipalityCode: "131016" })
    );
  });

  it("地域コードがない場合は天気APIを呼び出さず400を返す", async () => {
    const response = await GET(new Request("http://localhost/api/weather"));

    expect(response.status).toBe(400);
    expect(fetchTomorrowWeatherForecast).not.toHaveBeenCalled();
  });

  it("登録されていない地域コードには404を返す", async () => {
    const response = await GET(createRequest("999999"));

    expect(response.status).toBe(404);
    expect(fetchTomorrowWeatherForecast).not.toHaveBeenCalled();
  });

  it("取得失敗をクライアントに通知し、詳細を露出しない", async () => {
    vi.mocked(fetchTomorrowWeatherForecast).mockRejectedValueOnce(
      new WeatherApiError("api_error", "sensitive details", {
        httpStatus: 403,
        apiCode: 2007,
      })
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET(createRequest());
    expect(response.status).toBe(500);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({
      message: "天気予報を取得できませんでした。",
    });
    expect(log).toHaveBeenCalledWith("天気予報の取得に失敗しました。", {
      kind: "api_error",
      httpStatus: 403,
      apiCode: 2007,
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("sensitive details");
  });

  it("予期しないエラーの詳細はログに出さず失敗を記録する", async () => {
    vi.mocked(fetchTomorrowWeatherForecast).mockRejectedValueOnce(
      new Error("secret in request URL")
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await GET(createRequest());
    expect(response.status).toBe(500);
    expect(log).toHaveBeenCalledWith("天気予報の取得に失敗しました。", {
      kind: "unexpected_error",
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain(
      "secret in request URL"
    );
  });

  it("Next.jsの内部例外は取得失敗として処理せず再送出する", async () => {
    const internalError = new Error("Next.js internal error");
    vi.mocked(fetchTomorrowWeatherForecast).mockRejectedValueOnce(
      internalError
    );
    vi.mocked(unstable_rethrow).mockImplementationOnce(() => {
      throw internalError;
    });
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(GET(createRequest())).rejects.toBe(internalError);
    expect(log).not.toHaveBeenCalled();
  });
});
