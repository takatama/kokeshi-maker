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
2. 白木を削り出す（92%到達または25秒で進行）
3. 色と長押し時間で色の線を入れる
4. 目・鼻と口・髪飾り・胴模様を選ぶ
5. 蝋引き演出後、1080×1350 PNG を共有 / 保存

効果音は既定オフ、振動は既定オンです。`prefers-reduced-motion: reduce` に対応しています。

## ライセンス

[MIT License](./LICENSE)
