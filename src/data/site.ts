export const siteConfig = {
  name: "お天気コーデ",
  description:
    "気温や天気の予報をもとに服装の目安をお知らせするWebアプリです。幼稚園・保育園などの幼いお子さんのいる忙しい家庭を応援します。準備の時短と間違いを減らして親子の毎日をサポートします。",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  ogImage: "https://example.com",
  links: {
    twitter: "https://twitter.com",
    github: "https://github.com",
  },
} as const;

export type SiteConfig = typeof siteConfig;
