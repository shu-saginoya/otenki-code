/**
 * @file コンポーネントで共有する配色のバリエーションを定義する
 */
import { cn } from "@/lib/cn";
import {
  bgColorMap,
  bgOpacityColorMap,
  bgHoverColorMap,
  bgHoverDarkColorMap,
  bgHoverOpacityColorMap,
} from "@/styles/maps/backgroundStyles";
import { textColorMap } from "@/styles/maps/typographyStyles";

import type { Color } from "@/types/color";

type ColorVariantFn = (color: Color) => string;

/**
 * 背景を塗りつぶした配色
 *
 * @param color - 色
 * @returns 背景色と文字色のクラス名
 */
export const colorVariantPaint: ColorVariantFn = (color) =>
  cn(bgColorMap[color], "text-white");

/**
 * ボーダーのある配色
 *
 * @param color - 色
 * @returns 背景色、文字色、ボーダー色のクラス名
 */
export const colorVariantOutlined: ColorVariantFn = (color) =>
  cn("bg-transparent", textColorMap[color], "border border-current");

/**
 * 背景に不透明度を下げた色を使用した配色
 *
 * @param color - 色
 * @returns 背景色と文字色のクラス名
 */
export const colorVariantTonal: ColorVariantFn = (color) =>
  cn(bgOpacityColorMap[color], textColorMap[color]);

export const colorVariantMap = {
  paint: colorVariantPaint,
  outlined: colorVariantOutlined,
  tonal: colorVariantTonal,
};

export type ColorVariant = keyof typeof colorVariantMap;

export const interactiveColorVariantMap = {
  paint: (color) => bgHoverDarkColorMap[color],
  outlined: (color) =>
    cn(bgHoverColorMap[color], "hover:text-inherit hover:border-inherit"),
  tonal: (color) => bgHoverOpacityColorMap[color],
} satisfies Record<ColorVariant, ColorVariantFn>;
