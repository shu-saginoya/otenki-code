/**
 * @file 格子状に要素を整列させるコンポーネント群
 */
import { ReactNode, JSX } from "react";

import { cn } from "@/lib/cn";
import {
  gapMap,
  Gap,
  gridColMap,
  mdGridColMap,
  lgGridColMap,
  xlGridColMap,
  GridCol,
  justifySelfMap,
  JustifySelf,
  alignItemsMap,
  AlignItems,
} from "@/styles/maps/containerStyles";

type GridProps = {
  children: ReactNode;
  as?: keyof JSX.IntrinsicElements;
  gap?: Gap;
  align?: AlignItems;
  className?: string;
};

/**
 * Gridコンポーネント
 * 要素を格子状に整列させるためのコンポーネント
 * 子要素としてColコンポーネントと組み合わせて利用する
 *
 * @param as - タグの指定
 * @param gap - 子要素同士の間隔
 * @param className - 追加のクラス
 * @returns
 */
export const Grid = ({
  children,
  gap,
  align,
  className,
  as: Component = "div",
}: GridProps): JSX.Element => {
  return (
    <Component
      className={cn(
        "grid grid-cols-12",
        gap !== undefined && gapMap[gap],
        align !== undefined && alignItemsMap[align],
        className
      )}
    >
      {children}
    </Component>
  );
};

type ColProps = {
  children: ReactNode;
  as?: keyof JSX.IntrinsicElements;
  // 基本の横幅（1～12の整数。12なら100%、6なら50%）
  cols?: GridCol;
  // レスポンシブ対応：sm, md, lg, xl それぞれでのカラム数を指定
  md?: GridCol;
  lg?: GridCol;
  xl?: GridCol;
  justify?: JustifySelf;
};

/**
 * Colコンポーネント
 * Gridコンポーネントの子要素
 *
 * @param cols - 基本の横幅(カラム数1～12)
 * @param md - レスポンシブ時の横幅(カラム数1～12)
 * @param lg - レスポンシブ時の横幅(カラム数1～12)
 * @param xl - レスポンシブ時の横幅(カラム数1～12)
 * @param as - タグの種類を指定(デフォルトはdiv)
 * @param justify - 行揃え
 * @returns
 */
export const Col = ({
  cols,
  md,
  lg,
  xl,
  children,
  justify,
  as: Component = "div",
}: ColProps): JSX.Element => {
  return (
    <Component
      className={cn(
        cols !== undefined && gridColMap[cols],
        md !== undefined && mdGridColMap[md],
        lg !== undefined && lgGridColMap[lg],
        xl !== undefined && xlGridColMap[xl],
        justify !== undefined && justifySelfMap[justify]
      )}
    >
      {children}
    </Component>
  );
};
