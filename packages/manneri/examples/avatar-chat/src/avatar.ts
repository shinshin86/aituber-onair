import { loadMeshAvatar, type MeshAvatar } from 'mesh-avatar';
import type { Level } from './chat';

export function portrait(
  canvas: HTMLCanvasElement,
  status: (failed: boolean) => void
) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let model: MeshAvatar | undefined;
  let disposed = false;
  let frame = 0;
  let current: Level = 'fresh';

  function pose(level: Level, speaking = false) {
    let talk = speaking;
    current = level;
    const avatar = model;
    if (!avatar) return;
    cancelAnimationFrame(frame);
    const happy = level === 'fresh';
    const stuck = level === 'critical';
    const troubled = stuck || level === 'stale';
    avatar.setAutoIdle(!motion.matches && !troubled);
    avatar.setAutoMotion(false);
    avatar.setSwayGain(motion.matches ? 0 : 1);
    avatar.setEmotion(happy ? 'happy' : troubled ? 'sad' : 'neutral', {
      playMotion: false,
    });
    avatar.setExpression(troubled ? 'sad' : 'neutral');
    avatar.setParameters(
      stuck
        ? {
            angleY: -24,
            angleZ: 13,
            angleX: -15,
            bodyAngleZ: 7,
            eyeLOpen: 0.58,
            eyeROpen: 0.58,
            gazeX: -0.95,
            gazeY: -0.65,
            mouthForm: 1,
            browY: -0.65,
            browAngle: 0.85,
          }
        : troubled
          ? {
              angleX: 16,
              angleZ: -7,
              angleY: -5,
              gazeX: 1,
              gazeY: 0.25,
              mouthForm: 1,
              eyeLOpen: 0.88,
              eyeROpen: 0.88,
            }
          : happy
            ? { mouthForm: -0.7 }
            : {
                mouthForm: 0,
                angleZ: -3,
                eyeLOpen: 0.74,
                eyeROpen: 0.74,
                gazeX: -0.9,
                gazeY: 0.1,
              }
    );
    avatar.setSpeaking(false);
    avatar.setVoiceLevel(0);
    if (motion.matches) {
      // Settle the face in small steps without rendering intermediate motion.
      for (let i = 0; i < 30; i++) avatar.advanceParameters(1 / 60);
      avatar.advance(1 / 60);
      return;
    }
    // End the silent mouth movement without clearing the level's expression.
    let last = performance.now();
    const start = last;
    avatar.setSpeaking(talk);
    function animate(now: number) {
      if (!model) return;
      if (motion.matches) {
        pose(current);
        return;
      }
      if (talk) {
        const ms = now - start;
        if (ms > (troubled ? 800 : 1650)) {
          model.setSpeaking(false);
          model.setVoiceLevel(0);
          talk = false;
        } else
          model.setVoiceLevel(
            (troubled ? 0.22 : 0.52) *
              (0.9 + 0.6 * Math.sin(ms * 0.028) + 0.25 * Math.sin(ms * 0.017))
          );
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      model.advance(dt, 1 / dt);
      last = now;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }
  const refresh = () => pose(current);
  const resize = new ResizeObserver(() => {
    if (motion.matches) refresh();
  });
  function destroy() {
    disposed = true;
    motion.removeEventListener('change', refresh);
    resize.disconnect();
    cancelAnimationFrame(frame);
    model?.destroy();
    model = undefined;
  }
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      destroy();
      status(true);
    },
    { once: true }
  );
  loadMeshAvatar(canvas, '/avatar/miko-qipao.mavatar', {
    manual: true,
    preserveMouthForm: true,
    padSide: -0.32,
  })
    .then((avatar) => {
      if (disposed) {
        avatar.destroy();
        return;
      }
      model = avatar;
      motion.addEventListener('change', refresh);
      resize.observe(canvas);
      refresh();
      status(false);
    })
    .catch(() => {
      if (!disposed) {
        destroy();
        status(true);
      }
    });
  return { pose, destroy };
}
