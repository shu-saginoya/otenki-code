import { ComponentProps, JSX, ReactNode } from "react";

import { cn } from "@/lib/cn";
import {
  colorVariantMap,
  type ColorVariant,
} from "@/styles/variants/colorVariants";
import { paddingMap, type Padding } from "@/styles/maps/spacingStyles";

import type { Color } from "@/types/color";

type CardProps = {
  children: ReactNode;
  color?: Color;
  variant?: ColorVariant;
  padding?: Padding;
  className?: string;
} & Omit<ComponentProps<"div">, "children" | "color" | "className">;

/**
 * コンテンツをグループ化するカードコンポーネント
 *
 * @param children - カード内に表示するコンテンツ
 * @param color - カードの色
 * @param variant - カードのデザインの異型
 * @param padding - カード内のコンテンツのパディング
 * @param className - 追加のスタイリングのためのクラス名
 * @param rest - div要素の標準属性
 */
export const Card = ({
  children,
  className,
  color = "foreground",
  variant = "outlined",
  padding = 2,
  ...rest
}: CardProps): JSX.Element => {
  return (
    <div
      className={cn([
        // 基本スタイル
        "box-border rounded-lg",
        // Padding
        paddingMap[padding],
        // デザインの異型
        colorVariantMap[variant](color),
        // カスタムクラス
        className,
      ])}
      {...rest}
    >
      {children}
    </div>
  );
};
