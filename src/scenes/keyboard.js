/* Keys in the order they were modelled; the model stores this index on every vertex. */
export const KEY_CODES = [
  'Escape', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Power',
  'Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace',
  'Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash',
  'CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter',
  'ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight',
  'Fn', 'ControlLeft', 'AltLeft', 'MetaLeft', 'Space', 'MetaRight', 'AltRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight',
];

export const keyIndex = new Map(KEY_CODES.map((code, i) => [code, i]));

/** The keys that have left the keyboard. They are the punctuation the code on the display needs most. */
export const LOOSE_KEYS = ['BracketLeft', 'BracketRight', 'Semicolon', 'Comma', 'Period', 'Slash', 'Equal'];

const SYMBOLS = {
  ' ': 'Space', '\n': 'Enter', '(': 'Digit9', ')': 'Digit0', '{': 'BracketLeft', '[': 'BracketLeft', '}': 'BracketRight', ']': 'BracketRight',
  ';': 'Semicolon', ':': 'Semicolon', "'": 'Quote', ',': 'Comma', '<': 'Comma', '.': 'Period', '>': 'Period', '=': 'Equal', '+': 'Equal',
  '|': 'Backslash', '&': 'Digit7', '!': 'Digit1', '/': 'Slash', '?': 'Slash', '-': 'Minus',
};

/** Which key types this character. */
export function codeFor(char) {
  if (/[a-z]/i.test(char)) return `Key${char.toUpperCase()}`;
  if (/\d/.test(char)) return `Digit${char}`;
  return SYMBOLS[char];
}
