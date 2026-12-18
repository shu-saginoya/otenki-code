/**
 * @file WeatherAPI.comの取得失敗を分類する
 */

type WeatherApiErrorKind =
  | "missing_api_key"
  | "network_error"
  | "timeout"
  | "api_error"
  | "invalid_response"
  | "outdated_date"
  | "missing_forecast";

type WeatherApiErrorDetails = {
  httpStatus?: number;
  apiCode?: number;
};

export class WeatherApiError extends Error {
  constructor(
    public readonly kind: WeatherApiErrorKind,
    message: string,
    public readonly details: WeatherApiErrorDetails = {}
  ) {
    super(message);
    this.name = "WeatherApiError";
  }
}
