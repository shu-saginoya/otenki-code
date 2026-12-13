import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { Button } from "./";

export default {
  title: "Base/Button",
  component: Button,
  argTypes: {
    children: {
      control: { type: "text" },
      defaultValue: "Button",
      description: "ボタンテキスト",
      table: {
        type: { summary: "string" },
      },
    },
    variant: {
      control: { type: "text" },
      defaultValue: "paint",
      description: "ボタンのデザイン",
      table: {
        type: { summary: "string" },
      },
    },
    color: {
      control: { type: "text" },
      defaultValue: "primary",
      description: "ボタンの色",
      table: {
        type: { summary: "string" },
      },
    },
    size: {
      control: { type: "text" },
      defaultValue: "base",
      description: "ボタンのサイズ",
      table: {
        type: { summary: "string" },
      },
    },
    disabled: {
      control: { type: "boolean" },
      defaultValue: false,
      description: "Disabledフラグ",
      table: {
        type: { summary: "boolean" },
      },
    },
    block: {
      control: { type: "boolean" },
      defaultValue: false,
      description: "ブロック要素フラグ",
      table: {
        type: { summary: "boolean" },
      },
    },
    prependIcon: {
      control: { type: "text" },
      description: "childrenの前にアイコンを表示",
      table: {
        type: { summary: "string" },
      },
    },
    appendIcon: {
      control: { type: "text" },
      description: "childrenの後にアイコンを表示",
      table: {
        type: { summary: "string" },
      },
    },
    onClick: {
      description: "onClick イベントハンドラ",
      table: {
        type: { summary: "function" },
      },
    },
  },
} as Meta<typeof Button>;

type Story = StoryObj<typeof Button>;

const sampleFunc = () => alert("ボタンが押されました");

// デフォルトボタン
export const Default: Story = {
  args: {
    children: "Default Button",
    onClick: sampleFunc,
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Default Button" });
    const reference = document.createElement("span");
    reference.style.color = "oklch(69.6% 0.17 162.48)";
    document.body.append(reference);

    try {
      const style = getComputedStyle(button);
      await expect(style.backgroundColor).toBe(
        getComputedStyle(reference).color
      );
      await expect(parseFloat(style.borderRadius)).toBeGreaterThan(0);
    } finally {
      reference.remove();
    }
  },
};

// アウトラインボタン
export const Outlined: Story = {
  args: {
    children: "Outlined Button",
    variant: "outlined",
    color: "error",
    onClick: sampleFunc,
  },
};

// トナルボタン
export const Tonal: Story = {
  args: {
    children: "Tonal Button",
    variant: "tonal",
    color: "foreground",
    onClick: sampleFunc,
  },
};

// 無効化ボタン
export const Disabled: Story = {
  args: {
    children: "Disabled Button",
    disabled: true,
    onClick: sampleFunc,
  },
};

// ブロックボタン
export const Block: Story = {
  args: {
    children: "Block Button",
    block: true,
    color: "link",
    onClick: sampleFunc,
  },
};

// アイコンボタン
export const Icon: Story = {
  args: {
    children: "Icon Button",
    appendIcon: "arrowForward",
    color: "background",
    onClick: sampleFunc,
  },
};
