import { cleanup, render, screen } from "@testing-library/react";

import { Card } from "@/components/display/Card";
import { InputField } from "@/components/inputs/InputField";
import { Switch } from "@/components/inputs/Switch";
import { Tab } from "@/components/inputs/Tab";

describe("共通コンポーネントのアクセシビリティ", () => {
  afterEach(cleanup);

  it("InputFieldの説明文とエラー文を入力要素に紐づける", () => {
    render(
      <InputField
        type="text"
        id="email"
        label="メール"
        description="登録済みのメールアドレス"
        errorMessage="形式が正しくありません"
        aria-describedby="external-description"
      />
    );

    const input = screen.getByRole("textbox", { name: "メール" });
    expect(input.getAttribute("aria-describedby")).toBe(
      "email-description email-error external-description"
    );
  });

  it("InputFieldの呼び出し側クラスで既定スタイルを上書きできる", () => {
    render(
      <InputField
        type="text"
        id="styled-input"
        className="border-error rounded-xl"
      />
    );

    const input = screen.getByRole("textbox");
    expect(input.className).toContain("border-error");
    expect(input.className).toContain("rounded-xl");
  });

  it("Cardに固定のregion名を付与しない", () => {
    const { container } = render(<Card>カード本文</Card>);

    expect(container.querySelector("[role='region']")).toBeNull();
    expect(
      container.querySelector("[aria-label='Content section']")
    ).toBeNull();
  });

  it("Cardのアクセシブル名を呼び出し側で指定できる", () => {
    render(<Card aria-label="天気予報">カード本文</Card>);

    expect(screen.getByLabelText("天気予報")).toBeTruthy();
  });

  it("Switchにアクセシブルなラベルとカスタムクラスを指定できる", () => {
    render(
      <Switch
        checked
        onChange={() => {}}
        aria-label="通知を受け取る"
        className="custom-switch bg-error h-8 w-14"
      />
    );

    const switchButton = screen.getByRole("switch", {
      name: "通知を受け取る",
    });
    expect(switchButton.className).toContain("custom-switch");
    expect(switchButton.className).toContain("bg-error");
    expect(switchButton.className).not.toContain("bg-disabled");
    expect(switchButton.className).toContain("h-8");
    expect(switchButton.className).not.toContain("h-6");
    expect(switchButton.className).toContain("w-14");
    expect(switchButton.className).not.toContain("w-11");
  });

  it("Tabは重複するラベルでも安定した任意のIDで区別できる", () => {
    render(
      <Tab
        items={[
          { id: "daytime", label: "服装", content: "日中の服装" },
          { id: "evening", label: "服装", content: "朝夕の服装" },
        ]}
      />
    );

    expect(screen.getAllByRole("tab")).toHaveLength(2);
  });
});
