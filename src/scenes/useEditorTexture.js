import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture } from 'three';
import { drawEditor, SCREEN_H, SCREEN_W, SOURCE } from './editorScreen.js';
import { codeFor } from './keyboard.js';
import { asDisplay } from './materials.js';

const FONT = '"Monaspace Krypton", ui-monospace, monospace';

/**
 * The laptop's display: rests on the finished solution, then types it again from the start.
 * `onKey` hears about every character, so the keyboard can follow.
 */
export function useEditorTexture(running, onKey) {
  const { texture, ctx } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const context = canvas.getContext('2d');
    drawEditor(context, { font: FONT });
    return { texture: asDisplay(new CanvasTexture(canvas)), ctx: context };
  }, []);
  const s = useRef({ n: SOURCE.length, wait: 3.5, blink: 0, on: true, typing: false });

  useEffect(() => {
    let alive = true;
    document.fonts.load(`500 30px ${FONT}`).then(() => {
      if (!alive) return;
      drawEditor(ctx, { chars: s.current.n, font: FONT });
      texture.needsUpdate = true;
    });
    return () => {
      alive = false;
      texture.dispose();
    };
  }, [ctx, texture]);

  useFrame((_, delta) => {
    if (!running) return;
    const st = s.current;
    const dt = Math.min(delta, 0.1);
    let dirty = false;
    st.wait -= dt;
    st.blink += dt;
    if (st.wait <= 0) {
      if (!st.typing) {
        st.typing = true;
        st.n = 0;
        st.wait = 0.7;
      } else {
        const char = SOURCE[st.n];
        onKey(codeFor(char));
        st.n += 1;
        if (char === '\n') while (SOURCE[st.n] === ' ') st.n += 1; // the editor indents by itself
        st.wait = char === '\n' ? 0.16 : 0.05 + Math.random() * 0.05;
        if (st.n >= SOURCE.length) {
          st.typing = false;
          st.wait = 7;
        }
      }
      st.on = true;
      st.blink = 0;
      dirty = true;
    } else if (st.blink > 0.55) {
      st.on = !st.on;
      st.blink = 0;
      dirty = true;
    }
    if (dirty) {
      drawEditor(ctx, { chars: st.n, caret: st.on, font: FONT });
      texture.needsUpdate = true;
    }
  });

  return texture;
}
