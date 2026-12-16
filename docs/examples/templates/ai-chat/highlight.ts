export type SyntaxKind = 'plain' | 'keyword' | 'constant' | 'string' | 'number' | 'comment' | 'tag' | 'attribute' | 'property' | 'function' | 'punctuation' | 'added' | 'removed' | 'meta';

export interface SyntaxToken {
  kind: SyntaxKind
  text: string
}

type Push = (kind: SyntaxKind, text: string) => void;

const scriptKeywords = new Set([
  'as', 'async', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'default', 'delete', 'do', 'else', 'enum', 'export',
  'extends', 'finally', 'for', 'from', 'function', 'if', 'implements', 'import', 'in', 'instanceof', 'interface', 'keyof', 'let', 'new',
  'of', 'return', 'satisfies', 'static', 'switch', 'throw', 'try', 'type', 'typeof', 'var', 'void', 'while', 'yield',
]);

const scriptConstants = new Set(['true', 'false', 'null', 'undefined', 'this', 'NaN', 'Infinity']);

const tagStarters = new Set(['', '(', '=', ',', '?', ':', '{', '[', '>', '&', '|', 'return']);

const isLetter = (char: string) => (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || char === '_' || char === '$';

const isDigit = (char: string) => char >= '0' && char <= '9';

const isWordChar = (char: string) => isLetter(char) || isDigit(char);

const isNumberChar = (char: string) => isWordChar(char) || char === '.';

const isSpace = (char: string) => char === ' ' || char === '\t' || char === '\n' || char === '\r';

const isQuote = (char: string) => char === '\'' || char === '"' || char === '`';

const isTagNameChar = (char: string) => isWordChar(char) || char === '.' || char === '-' || char === ':';

const isCssWordChar = (char: string) => isWordChar(char) || char === '-' || char === '%' || char === '.' || char === '#';

const readWhile = (code: string, start: number, test: (char: string) => boolean) => {
  let index = start;
  while (index < code.length && test(code[index])) index += 1;

  return index;
};

const readUntil = (code: string, start: number, stops: string) => readWhile(code, start, (char) => !stops.includes(char));

const readLine = (code: string, start: number) => {
  const end = code.indexOf('\n', start);
  if (end === -1) return code.length;

  return end;
};

const readBlockComment = (code: string, start: number) => {
  const end = code.indexOf('*/', start + 2);
  if (end === -1) return code.length;

  return end + 2;
};

const readString = (code: string, start: number) => {
  const quote = code[start];
  let index = start + 1;
  while (index < code.length) {
    const char = code[index];
    if (char === '\\') {
      index += 2;
      continue;
    }
    if (char === quote) return index + 1;
    if (char === '\n' && quote !== '`') return index;
    index += 1;
  }

  return code.length;
};

const nextVisible = (code: string, start: number) => code[readWhile(code, start, isSpace)] ?? '';

const findClosingBrace = (code: string, open: number) => {
  let depth = 0;
  let index = open;
  while (index < code.length) {
    const char = code[index];
    if (isQuote(char)) {
      index = readString(code, index);
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}') depth -= 1;
    if (depth === 0) return index;
    index += 1;
  }

  return code.length;
};

const startsLine = (code: string, start: number) => {
  let index = start - 1;
  while (index >= 0 && (code[index] === ' ' || code[index] === '\t')) index -= 1;

  return index < 0 || code[index] === '\n';
};

const isObjectKey = (code: string, start: number, end: number, previous: string) => {
  const afterOpening = previous === '{' || previous === ',' || previous === ';';
  if (!afterOpening && !startsLine(code, start)) return false;

  return nextVisible(code, end) === ':';
};

const wordKind = (code: string, word: string, start: number, end: number, previous: string): SyntaxKind => {
  const next = nextVisible(code, end);
  if (previous === '.') return next === '(' ? 'function' : 'property';
  if (scriptKeywords.has(word)) return 'keyword';
  if (scriptConstants.has(word)) return 'constant';
  if (next === '(') return 'function';
  if (isObjectKey(code, start, end, previous)) return 'property';

  return 'plain';
};

interface Tag {
  end: number
  closing: boolean
  selfClosing: boolean
}

const scanExpression = (code: string, open: number, push: Push) => {
  const close = findClosingBrace(code, open);
  push('punctuation', '{');
  scanScript(code.slice(open + 1, close), push, true);
  if (close < code.length) push('punctuation', '}');

  return close + 1;
};

const scanTag = (code: string, start: number, push: Push): Tag => {
  let index = start + 1;
  const closing = code[index] === '/';
  push('punctuation', closing ? '</' : '<');
  if (closing) index += 1;

  const nameEnd = readWhile(code, index, isTagNameChar);
  push('tag', code.slice(index, nameEnd));
  index = nameEnd;

  while (index < code.length) {
    const char = code[index];
    if (char === '>') {
      push('punctuation', '>');
      return { end: index + 1, closing, selfClosing: false };
    }
    if (char === '/' && code[index + 1] === '>') {
      push('punctuation', '/>');
      return { end: index + 2, closing, selfClosing: true };
    }
    if (isQuote(char)) {
      const end = readString(code, index);
      push('string', code.slice(index, end));
      index = end;
      continue;
    }
    if (char === '{') {
      index = scanExpression(code, index, push);
      continue;
    }
    if (isLetter(char)) {
      const end = readWhile(code, index, isTagNameChar);
      push('attribute', code.slice(index, end));
      index = end;
      continue;
    }
    push(isSpace(char) ? 'plain' : 'punctuation', char);
    index += 1;
  }

  return { end: code.length, closing, selfClosing: true };
};

const startsTag = (code: string, index: number, previous: string, inChildren: boolean) => {
  const next = code[index + 1] ?? '';
  if (!isLetter(next) && next !== '/' && next !== '>') return false;
  if (inChildren) return true;

  return tagStarters.has(previous);
};

function scanScript(code: string, push: Push, jsx: boolean) {
  let index = 0;
  let previous = '';
  let depth = 0;

  while (index < code.length) {
    const char = code[index];
    const next = code[index + 1] ?? '';

    if (depth > 0 && char === '{') {
      index = scanExpression(code, index, push);
      continue;
    }
    if (depth > 0 && char !== '<') {
      const end = readUntil(code, index, '<{');
      push('plain', code.slice(index, end));
      index = end;
      continue;
    }
    if (jsx && char === '<' && startsTag(code, index, previous, depth > 0)) {
      const tag = scanTag(code, index, push);
      if (tag.closing) depth = Math.max(0, depth - 1);
      if (!tag.closing && !tag.selfClosing) depth += 1;
      index = tag.end;
      previous = '>';
      continue;
    }
    if (isSpace(char)) {
      const end = readWhile(code, index, isSpace);
      push('plain', code.slice(index, end));
      index = end;
      continue;
    }
    if (char === '/' && next === '/') {
      const end = readLine(code, index);
      push('comment', code.slice(index, end));
      index = end;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = readBlockComment(code, index);
      push('comment', code.slice(index, end));
      index = end;
      continue;
    }
    if (isQuote(char)) {
      const end = readString(code, index);
      push(isObjectKey(code, index, end, previous) ? 'property' : 'string', code.slice(index, end));
      previous = 'string';
      index = end;
      continue;
    }
    if (isDigit(char)) {
      const end = readWhile(code, index, isNumberChar);
      push('number', code.slice(index, end));
      previous = 'number';
      index = end;
      continue;
    }
    if (isLetter(char)) {
      const end = readWhile(code, index, isWordChar);
      const word = code.slice(index, end);
      push(wordKind(code, word, index, end, previous), word);
      previous = word;
      index = end;
      continue;
    }

    push('punctuation', char);
    previous = char;
    index += 1;
  }
}

const startsCssNumber = (char: string, next: string) => {
  if (isDigit(char) || char === '#') return true;

  return (char === '.' || char === '-') && isDigit(next);
};

const scanCss = (code: string, push: Push) => {
  let index = 0;
  let depth = 0;
  let inValue = false;

  while (index < code.length) {
    const char = code[index];
    const next = code[index + 1] ?? '';

    if (isSpace(char)) {
      const end = readWhile(code, index, isSpace);
      push('plain', code.slice(index, end));
      index = end;
      continue;
    }
    if (char === '/' && next === '*') {
      const end = readBlockComment(code, index);
      push('comment', code.slice(index, end));
      index = end;
      continue;
    }
    if (isQuote(char)) {
      const end = readString(code, index);
      push('string', code.slice(index, end));
      index = end;
      continue;
    }
    if (char === '@') {
      const end = readWhile(code, index + 1, isCssWordChar);
      const preludeEnd = readUntil(code, end, '{;');
      push('keyword', code.slice(index, end));
      push('plain', code.slice(end, preludeEnd));
      index = preludeEnd;
      continue;
    }
    if (char === '{' || char === '}' || char === ';' || (char === ':' && depth > 0 && !inValue)) {
      if (char === '{') depth += 1;
      if (char === '}') depth = Math.max(0, depth - 1);
      inValue = char === ':';
      push('punctuation', char);
      index += 1;
      continue;
    }
    if (inValue && startsCssNumber(char, next)) {
      const end = readWhile(code, index + 1, isCssWordChar);
      push('number', code.slice(index, end));
      index = end;
      continue;
    }
    if (inValue && (isLetter(char) || char === '-')) {
      const end = readWhile(code, index, isCssWordChar);
      push(code[end] === '(' ? 'function' : 'plain', code.slice(index, end));
      index = end;
      continue;
    }
    if (inValue) {
      push('punctuation', char);
      index += 1;
      continue;
    }

    const wordEnd = readWhile(code, index, isCssWordChar);
    if (depth > 0 && wordEnd > index && nextVisible(code, wordEnd) === ':') {
      push('property', code.slice(index, wordEnd));
      index = wordEnd;
      continue;
    }

    const selectorEnd = readUntil(code, index, '{,;}');
    if (selectorEnd === index) {
      push('punctuation', char);
      index += 1;
      continue;
    }

    const selector = code.slice(index, selectorEnd);
    const trimmed = selector.trimEnd();
    push('tag', trimmed);
    push('plain', selector.slice(trimmed.length));
    index = selectorEnd;
  }
};

const diffKind = (line: string): SyntaxKind => {
  if (line.startsWith('@@')) return 'meta';
  if (line.startsWith('+++') || line.startsWith('---')) return 'meta';
  if (line.startsWith('+')) return 'added';
  if (line.startsWith('-')) return 'removed';

  return 'plain';
};

const scanDiff = (code: string, push: Push) => {
  let index = 0;
  while (index < code.length) {
    const end = Math.min(code.length, readLine(code, index) + 1);
    const line = code.slice(index, end);
    push(diffKind(line), line);
    index = end;
  }
};

const scriptLanguages = new Set(['ts', 'typescript', 'js', 'javascript', 'json', 'mjs']);

const jsxLanguages = new Set(['tsx', 'jsx']);

export const highlight = (code: string, language: string): SyntaxToken[] => {
  const tokens: SyntaxToken[] = [];
  const push: Push = (kind, text) => {
    if (text === '') return;

    const last = tokens.at(-1);
    if (last && last.kind === kind) {
      last.text += text;
      return;
    }
    tokens.push({ kind, text });
  };

  const name = language.toLowerCase();
  if (jsxLanguages.has(name)) scanScript(code, push, true);
  else if (scriptLanguages.has(name)) scanScript(code, push, false);
  else if (name === 'css') scanCss(code, push);
  else if (name === 'diff') scanDiff(code, push);
  else push('plain', code);

  return tokens;
};
