/**
 * @file 選択された地域の型定義
 */

/**
 * 予報取得に利用する市区町村
 */
export type Region = {
  municipalityCode: string;
  municipalityName: string;
  prefectureCode: string;
  prefectureName: string;
  latitude: number;
  longitude: number;
};
