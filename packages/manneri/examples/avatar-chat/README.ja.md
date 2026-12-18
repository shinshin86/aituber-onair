# Manneri Chat

[English](README.md)

同じ質問でも、OFFではミコがラーメンの話を続け、ONでは自分で話題を変えます。
リポジトリのルートで次のコマンドを実行し、Vite が表示する URL を開いてください。

```sh
npm ci
npm -w @aituber-onair/manneri run example:avatar-chat
```

「デモ再生」を押すと、OFFとONで同じ7問を順に試し、約40秒後に最高点と最終スコアを比較します。
途中で止めて自分で質問することもできます。OFFとONを切り替えても履歴は残り、次の返事から設定が反映されます。リセットや言語の変更で履歴が消えます。

「ラーメンの話になりがちな質問」を続けると、ONではミコが話題を変える直前に、AIへの指示がチャットに表示されます。
「同じ質問を繰り返す」では、ミコが別の角度から答えます。自由入力にはキーワードに応じた返事か、用意した返事を順に使います。
返事は台本で、APIキーも外部通信も音声再生も不要です。

両モードとも `getStaleness(messages)` でミコの返事だけを採点します。話題が変わっても直前の返事が判定に残るので、数回かけてスコアが下がります。
ONでは、質問を履歴に加えてから次の返事を選ぶ前に判定します。短い返事も含め、デモ中に何度でも判定できるよう待ち時間をゼロにしています。
実際のLLMを使う場合は、次のように指示を渡せます。

```ts
import { ManneriDetector, type Message } from '@aituber-onair/manneri';

const detector = new ManneriDetector({
  language: 'ja',
  repetitionRoles: ['assistant'],
  minMessageLength: 0,
  interventionCooldown: 0,
});

async function reply(messages: Message[], askLLM: (input: Message[]) => Promise<string>) {
  const input = [...messages];
  if (detector.shouldIntervene(messages)) {
    const { content } = detector.generateDiversificationPrompt(messages);
    input.unshift({ role: 'system', content });
  }
  return askLLM(input);
}
```

ビルドには `npm -w @aituber-onair/manneri run example:avatar-chat:build` を使います。

## ミコのアバター

Vite が [Core サンプルのアバター](../../../core/examples/react-mesh-avatar-app/public/avatar/) を配信し、ビルド時に出力先へコピーします。WebGL 2 が使えない場合やアバターを読み込めない場合も、会話と判定は試せます。

ミコ © Yuki Shindo (AITuber OnAir)。[素材の利用条件](../../../core/examples/react-mesh-avatar-app/MIKO_ASSET_TERMS.md)と[ミコのキャラクター利用ガイドライン](https://miko.aituberonair.com/#terms)をご確認ください。
