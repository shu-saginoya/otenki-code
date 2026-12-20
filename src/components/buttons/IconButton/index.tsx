import { ComponentProps, JSX, createElement } from "react";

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
import { paddingMap } from "@/styles/maps/spacingStyles";

import type { Color } from "@/types/color";

type IconButtonProps = {
  icon: Icon;
  variant?: ColorVariant;
  color?: Color;
  size?: FontSize;
  disabled?: boolean;
  className?: string;
  onClick?: ComponentProps<"button">["onClick"];
} & ComponentProps<"button">;

/**
 * アイコンボタンコンポーネント
 *
 * @param icon アイコンの種類
 * @param size ボタンのサイズ
 * @param variant ボタンのバリアント
 * @param color 色の選択
 * @param disabled 押せない状態(真偽値)
 * @param onClick 実行する関数
 * @param rest button要素の標準属性
 * @returns
 */
export const IconButton = ({
  icon,
  size = "xl",
  variant = "paint",
  color = "primary",
  disabled = false,
  className,
  onClick,
  ...rest
}: IconButtonProps): JSX.Element => {
  return (
    <button
      type={"button"}
      className={cn(
        colorVariantMap[variant](color),
        buttonInteractionStyles,
        interactiveColorVariantMap[variant](color),
        fontSizeMap[size],
        roundedMap["full"],
        paddingMap[1],
        className
      )}
      onClick={onClick}
      disabled={disabled}
      {...rest}
    >
      {createElement(iconMap[icon])}
    </button>
  );
};
