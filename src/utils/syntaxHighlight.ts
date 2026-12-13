import { ProgrammingLanguage } from '../types/code';

export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'tag'
  | 'type';

export interface CodeToken {
  text: string;
  kind: TokenKind;
}

const KEYWORDS = new Set([
  'import', 'export', 'from', 'default', 'function', 'const', 'let', 'var', 'return',
  'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'continue', 'try', 'catch',
  'async', 'await', 'new', 'class', 'extends', 'implements', 'interface', 'type', 'enum',
  'public', 'private', 'protected', 'static', 'final', 'void', 'true', 'false', 'null',
  'undefined', 'def', 'None', 'True', 'False', 'in', 'not', 'and', 'or', 'raise', 'as',
  'with', 'yield', 'fun', 'val', 'suspend', 'repeat', 'record', 'package', 'declare',
  'template', 'typename', 'noexcept', 'bool', 'auto', 'include', 'strict_types',
  'echo', 'use', 'namespace', 'throw',
]);

const TYPES = new Set([
  'React', 'useState', 'useEffect', 'useMemo', 'useRef', 'String', 'Int', 'Long',
  'List', 'Page', 'Request', 'HTTPException', 'status', 'std', 'array', 'atomic',
  'optional', 'size_t', 'CsrfGuard', 'PagedResponse', 'RingBuffer', 'SlidingWindowLimiter',
]);

export function tokenizeCodeLine(line: string, language: ProgrammingLanguage): CodeToken[] {
  const tokens: CodeToken[] = [];
  const isHashCommentLang = language === 'Python';
  const isMarkup = language === 'HTML' || language === 'Tailwind CSS';

  let i = 0;
  while (i < line.length) {
    // Line comments
    if (line.slice(i, i + 2) === '//' || (isHashCommentLang && line[i] === '#')) {
      tokens.push({ text: line.slice(i), kind: 'comment' });
      break;
    }

    // HTML comments
    if (line.slice(i, i + 4) === '<!--') {
      const end = line.indexOf('-->', i + 4);
      const slice = end === -1 ? line.slice(i) : line.slice(i, end + 3);
      tokens.push({ text: slice, kind: 'comment' });
      i += slice.length;
      continue;
    }

    // Block comment inline
    if (line.slice(i, i + 2) === '/*') {
      const end = line.indexOf('*/', i + 2);
      const slice = end === -1 ? line.slice(i) : line.slice(i, end + 2);
      tokens.push({ text: slice, kind: 'comment' });
      i += slice.length;
      continue;
    }

    // Strings
    const ch = line[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ text: line.slice(i, j), kind: 'string' });
      i = j;
      continue;
    }

    // HTML/JSX Tag names
    if (ch === '<' && (/[a-zA-Z!/]/.test(line[i + 1] ?? ''))) {
      const match = line.slice(i).match(/^<\/?[a-zA-Z0-9.:-]+/);
      if (match) {
        tokens.push({ text: match[0], kind: 'tag' });
        i += match[0].length;
        continue;
      }
    }

    // CSS property or selector
    if (language === 'CSS' && (ch === '.' || ch === '@' || ch === ':')) {
      const match = line.slice(i).match(/^[.@:][a-zA-Z0-9_-]+/);
      if (match) {
        tokens.push({ text: match[0], kind: ch === '@' ? 'keyword' : 'tag' });
        i += match[0].length;
        continue;
      }
    }

    // Numbers
    if (/\d/.test(ch) && (i === 0 || !/[a-zA-Z_$]/.test(line[i - 1]))) {
      const match = line.slice(i).match(/^\d+(?:[._]\d+)*(?:px|rem|em|ms|s|%|deg)?/);
      if (match) {
        tokens.push({ text: match[0], kind: 'number' });
        i += match[0].length;
        continue;
      }
    }

    // Identifiers & Keywords
    if (/[a-zA-Z_$]/.test(ch)) {
      const match = line.slice(i).match(/^[a-zA-Z_$][a-zA-Z0-9_$-]*/);
      if (match) {
        const word = match[0];
        let kind: TokenKind = 'plain';
        if (!isMarkup && KEYWORDS.has(word)) {
          kind = 'keyword';
        } else if (TYPES.has(word)) {
          kind = 'type';
        } else if (isMarkup && line[i + word.length] === '=') {
          kind = 'type';
        }
        tokens.push({ text: word, kind });
        i += word.length;
        continue;
      }
    }

    // Plain character accumulation
    const prev = tokens[tokens.length - 1];
    if (prev && prev.kind === 'plain') {
      prev.text += ch;
    } else {
      tokens.push({ text: ch, kind: 'plain' });
    }
    i++;
  }

  return tokens;
}

export const TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: 'text-slate-200',
  keyword: 'text-violet-400 font-medium',
  string: 'text-sky-300',
  comment: 'text-slate-500 italic',
  number: 'text-amber-300',
  tag: 'text-blue-400',
  type: 'text-indigo-300',
};
