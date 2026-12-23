import { fireEvent, render, screen } from "@testing-library/react";

import { prefectures } from "@/features/region/utils/regionUtils";

import { RegionSelector } from "./RegionSelector";

describe("RegionSelector", () => {
  it("都道府県に応じた市区町村を選び、選択した地域を返す", () => {
    const onSelect = vi.fn();
    render(<RegionSelector onSelect={onSelect} />);

    const prefecture = screen.getByRole("combobox", { name: "都道府県" });
    const municipality = screen.getByRole("combobox", { name: "市区町村" });
    expect(municipality.hasAttribute("disabled")).toBe(true);

    fireEvent.change(prefecture, { target: { value: "130001" } });
    expect(municipality.hasAttribute("disabled")).toBe(false);

    fireEvent.change(municipality, { target: { value: "131016" } });
    fireEvent.click(screen.getByRole("button", { name: "この地域に設定" }));

    expect(onSelect).toHaveBeenCalledWith({
      municipalityCode: "131016",
      municipalityName: "千代田区",
      prefectureCode: "130001",
      prefectureName: "東京都",
      latitude: 35.694003,
      longitude: 139.753634,
    });
  });

  it("都道府県を変更すると選択済み市区町村を解除する", () => {
    render(<RegionSelector onSelect={vi.fn()} />);

    const prefecture = screen.getByRole("combobox", { name: "都道府県" });
    const municipality = screen.getByRole("combobox", { name: "市区町村" });

    fireEvent.change(prefecture, { target: { value: "130001" } });
    fireEvent.change(municipality, { target: { value: "131016" } });
    fireEvent.change(prefecture, { target: { value: "10006" } });

    expect((municipality as HTMLSelectElement).value).toBe("");
    expect(screen.getByRole("option", { name: "石狩郡 当別町" })).toBeTruthy();
  });

  it("政令指定都市の区を市名と区名の組み合わせで表示する", () => {
    render(<RegionSelector onSelect={vi.fn()} />);

    const prefecture = screen.getByRole("combobox", { name: "都道府県" });
    const chibaCode = prefectures.find(
      (entry) => entry.name === "千葉県"
    )?.code;
    const osakaCode = prefectures.find(
      (entry) => entry.name === "大阪府"
    )?.code;

    expect(chibaCode).toBeTruthy();
    expect(osakaCode).toBeTruthy();

    fireEvent.change(prefecture, { target: { value: chibaCode } });
    expect(screen.getByRole("option", { name: "千葉市 中央区" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "千葉市" })).toBeNull();

    fireEvent.change(prefecture, { target: { value: osakaCode } });
    expect(screen.getByRole("option", { name: "大阪市 北区" })).toBeTruthy();
    expect(screen.getByRole("option", { name: "堺市 北区" })).toBeTruthy();
    expect(screen.queryByRole("option", { name: "大阪市" })).toBeNull();
  });

  it("変更をキャンセルすると現在の地域を渡さず終了する", () => {
    const onCancel = vi.fn();
    const onSelect = vi.fn();
    render(
      <RegionSelector
        currentRegion={{
          municipalityCode: "131016",
          municipalityName: "千代田区",
          prefectureCode: "130001",
          prefectureName: "東京都",
          latitude: 35.694003,
          longitude: 139.753634,
        }}
        onSelect={onSelect}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
