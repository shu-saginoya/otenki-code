/**
 * @file 地域選択画面に地域データの出典とライセンスを表示する
 */

export const RegionDataAttribution = () => (
  <p className="text-sm">
    地域データ:{" "}
    <a
      href="https://github.com/geolonia/japanese-addresses-v2"
      target="_blank"
      rel="noreferrer"
      className="text-link underline"
    >
      Geolonia 住所データ v2
    </a>
    （元データ:{" "}
    <a
      href="https://www.digital.go.jp/policies/base_registry_address"
      target="_blank"
      rel="noreferrer"
      className="text-link underline"
    >
      デジタル庁アドレス・ベース・レジストリ
    </a>
    、ライセンス:{" "}
    <a
      href="https://creativecommons.org/licenses/by/4.0/deed.ja"
      target="_blank"
      rel="noreferrer"
      className="text-link underline"
    >
      CC BY 4.0
    </a>
    ）
  </p>
);
