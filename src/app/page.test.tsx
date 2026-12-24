import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import Home from "./page";

vi.mock("@/utils/fetchUtils", () => ({
  fetcher: vi.fn(() => new Promise(() => {})),
}));

describe("トップページ", () => {
  afterEach(cleanup);

  it("地域データの出典は地域選択画面だけに表示する", () => {
    render(<Home />);

    expect(
      screen.getByRole("link", { name: "Geolonia 住所データ v2" })
    ).toBeTruthy();

    fireEvent.change(screen.getByRole("combobox", { name: "都道府県" }), {
      target: { value: "130001" },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "市区町村" }), {
      target: { value: "131016" },
    });
    fireEvent.click(screen.getByRole("button", { name: "この地域に設定" }));

    expect(screen.getByRole("heading", { name: "天気予報" })).toBeTruthy();
    expect(
      screen.queryByRole("link", { name: "Geolonia 住所データ v2" })
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "地域を変更" }));
    expect(
      screen.getByRole("link", { name: "Geolonia 住所データ v2" })
    ).toBeTruthy();
  });
});
