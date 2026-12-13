/**
 * @file ボタン要素のカラーバリエーションを生成する関数を定義するファイル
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

// オプション
type Options = {
  actionable?: boolean;
};

// カラーバリデーションを返す型
type ColorVariantFn = (color: Color, options?: Options) => string;

// アクション可能なボタンの基本スタイル
const actionableBtnBase =
  "cursor-pointer focus-visible:ring disabled:cursor-not-allowed disabled:brightness-50";

/**
 * 背景を塗りつぶしたデザイン
 *
 * @param color - 色
 * @param options - オプション
 * @returns - 背景色、文字色を組み合わせたクラス名
 */
export const colorVariantPaint: ColorVariantFn = (
  color: Color,
  options?: Options
) => {
  const actionableStyles =
    options?.actionable && cn(actionableBtnBase, bgHoverDarkColorMap[color]);
  return cn(bgColorMap[color], "text-white", actionableStyles);
};

/**
 * ボーダーのあるデザイン
 *
 * @param color - 色
 * @param options - オプション
 * @returns - 背景色、文字色、ボーダー色を組み合わせたクラス名
 */
export const colorVariantOutlined: ColorVariantFn = (
  color: Color,
  options?: Options
) => {
  const actionableStyles =
    options?.actionable &&
    cn(
      actionableBtnBase,
      bgHoverColorMap[color],
      "hover:text-inherit hover:border-inherit"
    );

  return cn(
    "bg-transparent",
    textColorMap[color],
    "border border-current",
    actionableStyles
  );
};

/**
 * 背景に文字色と同じ不透明度を下げた色を使用したデザイン
 *
 * @param color - 色
 * @param options - オプション
 * @returns - 背景色、文字色を組み合わせたクラス名
 */
export const colorVariantTonal: ColorVariantFn = (
  color: Color,
  options?: Options
) => {
  const actionableStyles =
    options?.actionable && cn(actionableBtnBase, bgHoverOpacityColorMap[color]);

  return cn(bgOpacityColorMap[color], textColorMap[color], actionableStyles);
};

/**
 * 複数のデザインをまとめたオブジェクト
 *
 * @param color - 色
 * @param options - オプション
 * @returns - スタイルを組み合わせたクラス名
 */
export const colorVariantMap = {
  paint: colorVariantPaint,
  outlined: colorVariantOutlined,
  tonal: colorVariantTonal,
};

export type ColorVariant = keyof typeof colorVariantMap;
