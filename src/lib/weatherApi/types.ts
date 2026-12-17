/**
 * @file WeatherAPI.comの予報API応答の型定義
 */

/**
 * WeatherAPI.comの予報APIから利用する項目
 */
export type WeatherApiForecastResponse = {
  location: {
    localtime: string;
  };
  forecast: {
    forecastday: WeatherApiForecastDay[];
  };
};

/**
 * WeatherAPI.comのエラー応答
 */
export type WeatherApiErrorResponse = {
  error: {
    code: number;
    message: string;
  };
};

/**
 * WeatherAPI.comが返す1日分の予報
 */
export type WeatherApiForecastDay = {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    daily_chance_of_rain: number;
    condition: {
      text: string;
    };
  };
};
