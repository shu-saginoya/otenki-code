/**
 * @file 地域マスターデータを検索する
 */

import regionData from "@/data/regions.json";
import type { Region } from "@/types/region";

type Prefecture = (typeof regionData.prefectures)[number];
type Municipality = Prefecture["municipalities"][number];

/**
 * 都道府県と市区町村から地域を作成する
 */
const createRegion = (
  prefecture: Prefecture,
  municipality: Municipality
): Region => ({
  municipalityCode: municipality.code,
  municipalityName: municipality.name,
  prefectureCode: prefecture.code,
  prefectureName: prefecture.name,
  latitude: municipality.latitude,
  longitude: municipality.longitude,
});

const regionsByMunicipalityCode = new Map<string, Region>();

regionData.prefectures.forEach((prefecture) => {
  prefecture.municipalities.forEach((municipality) => {
    regionsByMunicipalityCode.set(
      municipality.code,
      createRegion(prefecture, municipality)
    );
  });
});

/**
 * 都道府県の市区町村一覧を返す
 */
export const getMunicipalities = (prefectureCode: string) =>
  regionData.prefectures.find(
    (prefecture) => prefecture.code === prefectureCode
  )?.municipalities ?? [];

/**
 * 選択された都道府県と市区町村の地域を返す
 */
export const getSelectedRegion = (
  prefectureCode: string,
  municipalityCode: string
): Region | undefined => {
  const region = regionsByMunicipalityCode.get(municipalityCode);
  return region?.prefectureCode === prefectureCode ? region : undefined;
};

/**
 * 市区町村コードから地域を返す
 */
export const getRegionByCode = (municipalityCode: string) =>
  regionsByMunicipalityCode.get(municipalityCode);

export const prefectures = regionData.prefectures;
