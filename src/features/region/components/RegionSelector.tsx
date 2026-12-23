"use client";

/**
 * @file 都道府県と市区町村を選択する
 */

import { FormEvent, useState } from "react";

import { Button } from "@/components/buttons/Button";
import { Card } from "@/components/display/Card";
import { RegionDataAttribution } from "@/components/display/RegionDataAttribution";
import {
  getMunicipalities,
  getSelectedRegion,
  prefectures,
} from "@/features/region/utils/regionUtils";
import type { Region } from "@/types/region";

type RegionSelectorProps = {
  currentRegion?: Region;
  onSelect: (region: Region) => void;
  onCancel?: () => void;
};

export const RegionSelector = ({
  currentRegion,
  onSelect,
  onCancel,
}: RegionSelectorProps) => {
  const [prefectureCode, setPrefectureCode] = useState(
    currentRegion?.prefectureCode ?? ""
  );
  const [municipalityCode, setMunicipalityCode] = useState(
    currentRegion?.municipalityCode ?? ""
  );

  const municipalities = getMunicipalities(prefectureCode);
  const selectedRegion = getSelectedRegion(prefectureCode, municipalityCode);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedRegion) {
      onSelect(selectedRegion);
    }
  };

  return (
    <section aria-labelledby="region-heading">
      <h2 id="region-heading" className="mb-3 text-xl font-bold">
        {currentRegion ? "地域を変更" : "地域を選択してください"}
      </h2>
      <Card padding={4} className="space-y-5 text-foreground-dark">
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="prefecture" className="block font-bold">
              都道府県
            </label>
            <select
              id="prefecture"
              required
              value={prefectureCode}
              onChange={(event) => {
                setPrefectureCode(event.target.value);
                setMunicipalityCode("");
              }}
              className="mt-2 block w-full rounded border border-neutral-400 bg-background-light p-3 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <option value="">都道府県を選択</option>
              {prefectures.map((prefecture) => (
                <option key={prefecture.code} value={prefecture.code}>
                  {prefecture.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="municipality" className="block font-bold">
              市区町村
            </label>
            <select
              id="municipality"
              required
              disabled={!prefectureCode}
              value={municipalityCode}
              onChange={(event) => setMunicipalityCode(event.target.value)}
              className="mt-2 block w-full rounded border border-neutral-400 bg-background-light p-3 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50"
            >
              <option value="">市区町村を選択</option>
              {municipalities.map((municipality) => (
                <option key={municipality.code} value={municipality.code}>
                  {municipality.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={!selectedRegion}>
              {currentRegion ? "変更する" : "この地域に設定"}
            </Button>
            {onCancel && (
              <Button
                type="button"
                variant="outlined"
                color="primary"
                onClick={onCancel}
              >
                キャンセル
              </Button>
            )}
          </div>
        </form>
        <RegionDataAttribution />
      </Card>
    </section>
  );
};
