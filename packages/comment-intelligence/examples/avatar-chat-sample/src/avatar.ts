import { loadMeshAvatar, type MeshAvatar } from 'mesh-avatar';
import type { reaction } from './chat';
import {
  DEFAULT_EMOTION_EFFECT_ANCHOR,
  drawPngTuberEmotionEffectBack,
  drawPngTuberEmotionEffectFront,
} from './effects';

export type Mood = ReturnType<typeof reaction>['mood'];

// mesh-avatar 0.2 has a half-lidded expression but no thinking emotion.
export const cues = {
  happy: { emotion: 'happy', expression: 'neutral', effect: 'happy' },
  thinking: {
    emotion: 'neutral',
    expression: 'halfLidded',
    effect: 'thinking',
  },
  idle: { emotion: 'relaxed', expression: 'neutral', effect: 'relaxed' },
  annoyed: { emotion: 'angry', expression: 'angry', effect: 'angry' },
  alert: { emotion: 'angry', expression: 'angry', effect: 'surprised' },
} as const;

export function createPortrait(
  canvas: HTMLCanvasElement,
  back: HTMLCanvasElement,
  front: HTMLCanvasElement,
  status: (state: 'ready' | 'failed') => void
) {
  let avatar: MeshAvatar | undefined;
  let disposed = false;
  let pending: Mood | undefined;
  let frame = 0;
  const layers = [
    [back, drawPngTuberEmotionEffectBack],
    [front, drawPngTuberEmotionEffectFront],
  ] as const;

  function reset() {
    pending = undefined;
    cancelAnimationFrame(frame);
    if (!avatar) return;
    avatar.setSpeaking(false);
    avatar.setVoiceLevel(0);
    avatar.setParameters({});
    avatar.setExpression('neutral');
    avatar.setEmotion(null);
    for (const [layer] of layers)
      layer.getContext('2d')?.clearRect(0, 0, layer.width, layer.height);
  }

  function play(mood: Mood) {
    const model = avatar;
    if (!model) {
      pending = mood;
      return;
    }
    reset();
    const cue = cues[mood];
    model.setEmotion(cue.emotion, { playMotion: cue.emotion !== 'angry' });
    if (cue.emotion === 'angry') model.setParameters({ mouthForm: 0.9 });
    model.setExpression(cue.expression);
    const start = performance.now();
    const speak = mood !== 'idle';
    model.setSpeaking(speak);
    const animate = (now: number) => {
      const ms = now - start;
      if (ms >= 3200) {
        reset();
        return;
      }
      if (speak) {
        // Animate a silent line without passing viewer text to the avatar.
        if (ms < (cue.emotion === 'angry' ? 1250 : 1900))
          model.setVoiceLevel(
            0.45 + 0.35 * Math.sin(ms * 0.029) + 0.15 * Math.sin(ms * 0.013)
          );
        else model.setSpeaking(false);
      }
      const weight = Math.max(0, Math.min(1, ms / 180, (3200 - ms) / 550));
      for (const [layer, draw] of layers) {
        const ratio = Math.min(window.devicePixelRatio, 2);
        const w = Math.round(layer.clientWidth * ratio);
        const h = Math.round(layer.clientHeight * ratio);
        if (layer.width !== w || layer.height !== h) {
          layer.width = w;
          layer.height = h;
        }
        const ctx = layer.getContext('2d');
        if (!ctx || !w || !h) continue;
        ctx.clearRect(0, 0, w, h);
        draw(ctx, w, h, cue.effect, weight, ms, DEFAULT_EMOTION_EFFECT_ANCHOR);
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
  }

  function destroy() {
    disposed = true;
    reset();
    avatar?.destroy();
    avatar = undefined;
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      if (!disposed) {
        destroy();
        status('failed');
      }
    },
    { once: true }
  );
  loadMeshAvatar(canvas, '/avatar/miko-qipao.mavatar', {
    preserveMouthForm: true,
    padSide: -0.32,
  })
    .then((model) => {
      if (disposed) {
        model.destroy();
        return;
      }
      avatar = model;
      model.setAutoIdle(true);
      status('ready');
      if (pending) play(pending);
    })
    .catch(() => {
      if (!disposed) status('failed');
    });
  return { play, reset, destroy };
}
