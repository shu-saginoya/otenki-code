/**
 * @file 選択された地域の型定義
 */

/**
 * 予報取得に利用する市区町村
 */
export type Region = {
  /** 自治体コード */
  municipalityCode: string;
  /** 自治体名 */
  municipalityName: string;
  /** 都道府県コード */
  prefectureCode: string;
  /** 都道府県名 */
  prefectureName: string;
  /** 緯度 */
  latitude: number;
  /** 経度 */
  longitude: number;
};
