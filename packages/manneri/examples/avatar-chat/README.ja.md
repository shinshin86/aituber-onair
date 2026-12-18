# Manneri Chat

[English](README.md)

ミコと話してみましょう。同じ話が続くとメーターが上がり、ミコが退屈そうな顔になります。
リポジトリのルートで次のコマンドを実行し、Vite が表示する URL を開いてください。

```sh
npm ci
npm -w @aituber-onair/manneri run example:avatar-chat
```

- 「同じ話題」を5回押します。質問は変わっても、ミコの返事には毎回ラーメンが出てきます。
- 「新しい話題」を3回押すとミコが元気を取り戻します。リセットしてから「同じ質問を繰り返す」を3回押すと、返事がまったく同じ場合の判定も試せます。
- 「デモ再生」は会話を最初から約30秒で再生します。途中で停止して自分で質問を送れます。リセットや言語の切り替えで会話履歴が消えます。

自由入力にはキーワードに合う返事を選び、該当する語がなければ用意した返事を順に使います。同じ入力には同じ返事を返します。
APIキーは不要で、外部への通信や音声再生はありません。

短い返事も含めるために `minMessageLength: 0` を指定し、会話履歴を `getStaleness()` に渡します。
70点以上で「AIへの指示」に `generateDiversificationPrompt()` の結果を表示します。この指示をAIに送信する処理はありません。

ビルドには `npm -w @aituber-onair/manneri run example:avatar-chat:build` を使います。

## ミコのアバター

Vite が [Core サンプルのアバター](../../../core/examples/react-mesh-avatar-app/public/avatar/) を配信し、ビルド時に出力先へコピーします。WebGL 2 が使えない場合やアバターを読み込めない場合も、会話と判定は試せます。

ミコ © Yuki Shindo (AITuber OnAir)。[素材の利用条件](../../../core/examples/react-mesh-avatar-app/MIKO_ASSET_TERMS.md)と[ミコのキャラクター利用ガイドライン](https://miko.aituberonair.com/#terms)をご確認ください。
