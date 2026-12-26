/*
 * Draws the laptop's display: a code editor showing Biswa's own Java solution to
 * "Valid Parentheses" (github.com/biswaranjanmohapatra/neetcode-submissions).
 * Pure canvas 2D, so the live scene and the pre-rendered still share one drawing.
 */

export const SCREEN_W = 1600;
export const SCREEN_H = 1000;

export const SOURCE = `class Solution {
    public boolean isValid(String s) {

        Stack<Character> stack = new Stack<>();

        for(int i = 0; i < s.length(); i++){

            char ch = s.charAt(i);

            if(ch == '{' || ch == '[' || ch == '('){
                stack.push(ch);
            }

            else if(ch == '}' || ch == ']' || ch == ')'){

                if(stack.isEmpty()){
                    return false;
                }

                char top = stack.peek();

                if(ch == ')' && top != '('){
                    return false;
                }`;

const INK = {
  ground: '#0b0d14',
  bar: '#12151f',
  rule: '#1e2433',
  text: '#dfe4ee',
  dim: '#5d6780',
  key: '#8fa8ff',
  type: '#c3d0ff',
  str: '#ff7a52',
};

const KEYWORDS = new Set(['class', 'public', 'new', 'for', 'if', 'else', 'return', 'false', 'true']);
const TYPES = new Set(['Solution', 'boolean', 'String', 'Stack', 'Character', 'int', 'char']);

/** Split a line into coloured runs. */
export function tokenize(line) {
  const runs = [];
  const re = /('[^']*')|([A-Za-z_]\w*)|(\s+)|([^\sA-Za-z_']+)/g;
  let m;
  while ((m = re.exec(line))) {
    const [text, str, word] = m;
    const color = str ? INK.str : word && KEYWORDS.has(word) ? INK.key : word && TYPES.has(word) ? INK.type : INK.text;
    runs.push({ text, color });
  }
  return runs;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{chars?: number, caret?: boolean, font?: string}} [options]
 */
export function drawEditor(ctx, { chars = SOURCE.length, caret = true, font = 'ui-monospace, monospace' } = {}) {
  const W = SCREEN_W;
  const H = SCREEN_H;
  ctx.save();
  ctx.fillStyle = INK.ground;
  ctx.fillRect(0, 0, W, H);

  // title bar
  ctx.fillStyle = INK.bar;
  ctx.fillRect(0, 0, W, 66);
  ctx.fillStyle = INK.rule;
  ctx.fillRect(0, 66, W, 2);
  ctx.textBaseline = 'middle';
  ctx.font = `500 24px ${font}`;
  ctx.fillStyle = INK.text;
  ctx.fillText('validate-parentheses/submission-0.java', 40, 35);
  ctx.fillStyle = INK.dim;
  ctx.textAlign = 'right';
  ctx.fillText('neetcode-submissions', W - 40, 35);
  ctx.textAlign = 'left';

  // code
  const size = 30;
  const lead = 37.2;
  const top = 106;
  ctx.font = `500 ${size}px ${font}`;
  const cw = ctx.measureText('0').width;
  const x0 = 124;
  const lines = SOURCE.split('\n');
  let left = chars;
  let cx = x0;
  let cy = top;
  lines.forEach((line, i) => {
    const y = top + i * lead;
    ctx.fillStyle = INK.dim;
    ctx.globalAlpha = 0.65;
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1), 88, y);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
    if (left < 0) return;
    let col = 0;
    let budget = left;
    for (const run of tokenize(line)) {
      if (budget <= 0) break;
      const shown = run.text.slice(0, budget);
      ctx.fillStyle = run.color;
      if (shown.trim()) ctx.fillText(shown, x0 + col * cw, y);
      col += shown.length;
      budget -= run.text.length;
    }
    if (left <= line.length) {
      cx = x0 + left * cw;
      cy = y;
    } else {
      cx = x0 + line.length * cw;
      cy = y;
    }
    left -= line.length + 1;
  });
  if (caret) {
    ctx.fillStyle = INK.str;
    ctx.fillRect(cx + 3, cy - 18, 4, 36);
  }
  ctx.restore();
}
