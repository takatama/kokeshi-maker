# こけしメーカー

Vanilla JS (ES Modules) + Canvas 2D で作ったモバイル向けミニゲームです。

## 起動

`file://` ではなく静的サーバー経由で開いてください。

```bash
cd kokeshi-maker
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開きます。

## 内容

1. 鳴子系 / 遠刈田系 / 弥治郎系を選択
2. 胴体を削って磨き、色の線を入れる
3. 頭を削って磨き、色の線を入れる
4. 頭と胴体を自動で組み付ける
5. 目・鼻と口・髪飾り・胴模様を選ぶ
6. 蝋引き演出後、1080×1350 PNG を共有 / 保存

効果音は既定オフ、振動は既定オンです。`prefers-reduced-motion: reduce` に対応しています。

## Cloudflare Pages へのデプロイ

このリポジトリはビルド不要の静的サイトです。Cloudflare にログイン済みの環境で、次のコマンドを実行します。

```bash
npx wrangler pages deploy . --project-name kokeshi-maker
```

`wrangler.toml` の `pages_build_output_dir` もリポジトリのルートを指定しています。Cloudflare の Git 連携を使う場合は、ビルドコマンドを空欄、ビルド出力ディレクトリを `.` に設定してください。

Pages へのデプロイでは、既存の Workers は自動削除されません。不要になった Worker は、利用中のルートやカスタムドメインがないことを確認してから Cloudflare ダッシュボードまたは Wrangler で別途削除してください。

## ライセンス

[MIT License](./LICENSE)
