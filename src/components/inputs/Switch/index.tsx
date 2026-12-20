import { Switch as HUSwitch } from "@headlessui/react";
import { ComponentProps, JSX } from "react";

import { cn } from "@/lib/cn";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
} & Omit<
  ComponentProps<typeof HUSwitch>,
  "checked" | "onChange" | "disabled" | "className"
>;

/**
 * トグルスイッチコンポーネント
 *
 * @param checked - スイッチの状態
 * @param onChange - 状態変更時のコールバック
 * @param disabled - 無効状態
 * @param rest - button要素の標準属性とアクセシブルなラベル
 */
export const Switch = ({
  checked,
  onChange,
  disabled = false,
  className,
  ...rest
}: SwitchProps): JSX.Element => {
  return (
    <HUSwitch
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      className={cn(
        "group inline-flex h-6 w-11 items-center rounded-full bg-disabled transition-colors disabled:cursor-not-allowed disabled:opacity-25 data-[checked]:bg-primary",
        className
      )}
      {...rest}
    >
      <span
        className={
          "size-4 translate-x-1 rounded-full bg-white transition-transform group-data-[checked]:translate-x-6"
        }
      />
    </HUSwitch>
  );
};
