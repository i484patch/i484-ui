# Self-Hosted Heading Font (Source Han Sans JP Heavy / 源ノ角ゴシック JP Heavy)

見出し用フォントとして `Source Han Sans JP Heavy`（源ノ角ゴシック JP Heavy v2.005R）を JIS 第 1 水準＋かな・英数字・記号（3,587 字）へサブセット化し、WOFF2 でセルフホストしています。

- 配布元: https://github.com/adobe-fonts/source-han-sans (v2.005R SubsetOTF/JP)
- ライセンス: SIL Open Font License 1.1（商用利用・Webフォント利用・改変・再配布可）
- 配置ファイル（`src/client/styles/theme.css` の `@font-face` に対応）:
  - `SourceHanSansJP-Heavy.woff2` (weight 400–900, 約 820KB)

# Self-Hosted Numeric Font (M PLUS Rounded 1c)

実データ数値・インデックス表記用フォントとして `M PLUS Rounded 1c`（Medium 500 / Bold 700）を英数字・記号・最小限の単位文字へサブセット化し、外部通信（Google Fonts）を避けるため WOFF2 でセルフホストしています。

- 配布元: https://fonts.google.com/specimen/M+PLUS+Rounded+1c (M+ FONTS PROJECT)
- ライセンス: SIL Open Font License 1.1（商用利用・Webフォント利用・改変・再配布可）
- 配置ファイル:
  - `MPLUSRounded1c-Medium.woff2` (weight 500, 約 12KB)
  - `MPLUSRounded1c-Bold.woff2` (weight 700, 約 12KB)
