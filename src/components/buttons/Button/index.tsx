import { ReactNode, ComponentProps, JSX, createElement } from "react";

import { Stack } from "@/components/layout/Stack";
import { cn } from "@/lib/cn";
import { iconMap, Icon } from "@/lib/reactIcons";
import {
  colorVariantMap,
  interactiveColorVariantMap,
  type ColorVariant,
} from "@/styles/variants/colorVariants";
import { buttonInteractionStyles } from "@/styles/variants/buttonInteractionStyles";
import { fontSizeMap, FontSize } from "@/styles/maps/typographyStyles";
import { roundedMap } from "@/styles/maps/borderStyles";
import { paddingXMap, paddingYMap } from "@/styles/maps/spacingStyles";

import type { Color } from "@/types/color";

type ButtonProps = {
  children: ReactNode;
  variant?: ColorVariant;
  color?: Color;
  size?: FontSize;
  block?: boolean;
  disabled?: boolean;
  prependIcon?: Icon;
  appendIcon?: Icon;
  onClick?: ComponentProps<"button">["onClick"];
} & ComponentProps<"button">;

/**
 * ボタンコンポーネント
 *
 * @param children 子要素
 * @param variant ボタンのバリアント
 * @param color 色の選択
 * @param size ボタンのサイズ
 * @param disabled 押せない状態(真偽値)
 * @param block ボタンをブロック要素にする(真偽値)
 * @param onClick 実行する関数
 * @param rest button要素の標準属性
 * @returns
 */
export const Button = ({
  children,
  variant = "paint",
  color = "primary",
  size = "base",
  disabled = false,
  block = false,
  prependIcon,
  appendIcon,
  onClick,
  className,
  ...rest
}: ButtonProps): JSX.Element => {
  return (
    <button
      type={"button"}
      className={cn(
        colorVariantMap[variant](color),
        buttonInteractionStyles,
        interactiveColorVariantMap[variant](color),
        fontSizeMap[size],
        roundedMap["full"],
        paddingXMap[4],
        paddingYMap[1],
        block && "block w-full",
        className
      )}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      <Stack justify="between" align="center" gap={1}>
        {prependIcon && createElement(iconMap[prependIcon])}
        {children}
        {appendIcon && createElement(iconMap[appendIcon])}
      </Stack>
    </button>
  );
};
