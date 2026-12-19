import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

/**
 * NOTE ON EXECUTION ENVIRONMENT:
 * The container runtime does not include a Java (JRE/JDK) binary required by Firebase's
 * local Java Firestore Emulator. Therefore, in addition to structural AST/syntax checks,
 * this suite parses the exact `/firestore.rules` source file into an in-memory CEL
 * rule engine and evaluates the actual `function` and `allow` expressions verbatim
 * against realistic Firestore document & auth states.
 */

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const RULES_SOURCE = fs.readFileSync(RULES_PATH, 'utf8');

// ============================================================================
// Minimal Exact CEL-Subset & Firestore Rules Parser / Evaluator
// ============================================================================

type CelValue = any;

interface RuleFunction {
  name: string;
  params: string[];
  exprSrc: string;
}

interface MatchRuleEntry {
  pathPattern: string;
  ops: Record<string, string[]>;
}

function stripLineComments(src: string): string {
  return src
    .split('\n')
    .map((line) => {
      let inSingle = false;
      let inDouble = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const prev = i > 0 ? line[i - 1] : '';
        if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
        else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
        else if (ch === '/' && line[i + 1] === '/' && !inSingle && !inDouble) {
          return line.slice(0, i);
        }
      }
      return line;
    })
    .join('\n');
}

function findMatchingBrace(src: string, openIdx: number): number {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    const prev = i > 0 ? src[i - 1] : '';
    if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
    else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return i;
      }
    }
  }
  throw new Error(`Unclosed brace starting at index ${openIdx}`);
}

function parseFirestoreRules(rawSource: string): {
  functions: Map<string, RuleFunction>;
  matches: MatchRuleEntry[];
} {
  const clean = stripLineComments(rawSource);
  const functions = new Map<string, RuleFunction>();
  const matches: MatchRuleEntry[] = [];

  const fnRegex = /\bfunction\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = fnRegex.exec(clean)) !== null) {
    const name = m[1];
    const params = m[2]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const openBrace = m.index + m[0].length - 1;
    const closeBrace = findMatchingBrace(clean, openBrace);
    const body = clean.slice(openBrace + 1, closeBrace).trim();
    const retMatch = /^return\s+([\s\S]+);$/.exec(body);
    if (!retMatch) {
      throw new Error(`Expected single return statement in function ${name}, got: ${body}`);
    }
    functions.set(name, { name, params, exprSrc: retMatch[1].trim() });
  }

  function walkBlock(blockSrc: string, prefixPath: string) {
    let idx = 0;
    const ownOps: Record<string, string[]> = {};

    while (idx < blockSrc.length) {
      // Skip whitespace
      while (idx < blockSrc.length && /\s/.test(blockSrc[idx])) idx++;
      if (idx >= blockSrc.length) break;

      if (blockSrc.startsWith('function ', idx)) {
        const openBrace = blockSrc.indexOf('{', idx);
        const closeBrace = findMatchingBrace(blockSrc, openBrace);
        idx = closeBrace + 1;
        continue;
      }

      const matchHeader = /^match\s+([^\s]+)\s*\{/.exec(blockSrc.slice(idx));
      if (matchHeader) {
        const header = matchHeader[1].trim();
        const openBrace = idx + matchHeader[0].length - 1;
        const closeBrace = findMatchingBrace(blockSrc, openBrace);
        const inner = blockSrc.slice(openBrace + 1, closeBrace);
        const normalizedHeader = header.startsWith('/') ? header : `/${header}`;
        const fullPath =
          prefixPath === ''
            ? normalizedHeader
            : `${prefixPath.replace(/\/$/, '')}${normalizedHeader}`;
        walkBlock(inner, fullPath);
        idx = closeBrace + 1;
        continue;
      }

      if (blockSrc.startsWith('allow ', idx)) {
        const colonIdx = blockSrc.indexOf(':', idx);
        const opsList = blockSrc
          .slice(idx + 6, colonIdx)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        // Find terminating ';' outside quotes/parens
        let semiIdx = colonIdx + 1;
        let inSingle = false;
        let inDouble = false;
        let parenDepth = 0;
        while (semiIdx < blockSrc.length) {
          const ch = blockSrc[semiIdx];
          const prev = semiIdx > 0 ? blockSrc[semiIdx - 1] : '';
          if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
          else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
          else if (!inSingle && !inDouble) {
            if (ch === '(' || ch === '[') parenDepth++;
            else if (ch === ')' || ch === ']') parenDepth--;
            else if (ch === ';' && parenDepth === 0) break;
          }
          semiIdx++;
        }
        const rhs = blockSrc.slice(colonIdx + 1, semiIdx).trim();
        const expr = rhs.startsWith('if ') ? rhs.slice(3).trim() : rhs;
        for (const op of opsList) {
          ownOps[op] = ownOps[op] || [];
          ownOps[op].push(expr);
        }
        idx = semiIdx + 1;
        continue;
      }

      idx++;
    }

    if (Object.keys(ownOps).length > 0) {
      matches.push({ pathPattern: prefixPath, ops: ownOps });
    }
  }

  const rootMatchRegex = /match\s+\/databases\/\{database\}\/documents\s*\{/.exec(clean);
  if (rootMatchRegex) {
    const rootOpen = rootMatchRegex.index + rootMatchRegex[0].length - 1;
    const rootClose = findMatchingBrace(clean, rootOpen);
    walkBlock(clean.slice(rootOpen + 1, rootClose), '');
  }

  return { functions, matches };
}

type TokenType =
  | 'ident'
  | 'number'
  | 'string'
  | 'op'
  | 'punct'
  | 'pathLiteral';

interface Token {
  type: TokenType;
  value: string;
}

function tokenizeCel(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    if (/\s/.test(src[i])) {
      i++;
      continue;
    }

    // Firestore path literal /databases/$(database)/documents/...
    if (
      src[i] === '/' &&
      src.startsWith('/databases/', i)
    ) {
      let j = i;
      let parenDepth = 0;
      while (j < src.length) {
        const ch = src[j];
        if (ch === '(') parenDepth++;
        else if (ch === ')') {
          if (parenDepth === 0) break;
          parenDepth--;
        } else if (parenDepth === 0 && /[\s,;\]}]/.test(ch)) {
          break;
        }
        j++;
      }
      tokens.push({ type: 'pathLiteral', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // Strings
    if (src[i] === "'" || src[i] === '"') {
      const quote = src[i];
      let j = i + 1;
      let out = '';
      while (j < src.length && src[j] !== quote) {
        if (src[j] === '\\' && j + 1 < src.length) {
          out += src[j + 1];
          j += 2;
        } else {
          out += src[j];
          j++;
        }
      }
      tokens.push({ type: 'string', value: out });
      i = j + 1;
      continue;
    }

    // Multi-char operators
    const two = src.slice(i, i + 2);
    if (['&&', '||', '==', '!=', '<=', '>='].includes(two)) {
      tokens.push({ type: 'op', value: two });
      i += 2;
      continue;
    }

    // Single-char operators & punctuation
    if ('!<>+-*/?:'.includes(src[i])) {
      tokens.push({ type: 'op', value: src[i] });
      i++;
      continue;
    }
    if ('()[]{},.'.includes(src[i])) {
      tokens.push({ type: 'punct', value: src[i] });
      i++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(src[i])) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      tokens.push({ type: 'number', value: src.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers
    if (/[A-Za-z_]/.test(src[i])) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      tokens.push({ type: 'ident', value: src.slice(i, j) });
      i = j;
      continue;
    }

    throw new Error(`Unexpected char '${src[i]}' in CEL expression: ${src.slice(i, i + 20)}`);
  }

  return tokens;
}

class CelRuntimeError extends Error {}

function evalCelExpr(
  exprSrc: string,
  env: Record<string, any>,
  functions: Map<string, RuleFunction>,
  docs: Map<string, Record<string, any>>,
  depth = 0
): CelValue {
  if (depth > 15) {
    throw new CelRuntimeError('CEL call depth exceeded');
  }

  const tokens = tokenizeCel(exprSrc);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  // Compile tokens into a lightweight AST so short-circuiting `&&`, `||`, `?:` is exact
  type AstNode = (localEnv: Record<string, any>) => CelValue;

  function compileTernary(): AstNode {
    const cond = compileOr();
    if (peek()?.type === 'op' && peek()?.value === '?') {
      consume();
      const whenTrue = compileTernary();
      const colon = consume();
      if (!colon || colon.value !== ':') throw new CelRuntimeError('Expected : in ternary');
      const whenFalse = compileTernary();
      return (e) => (cond(e) ? whenTrue(e) : whenFalse(e));
    }
    return cond;
  }

  function compileOr(): AstNode {
    let left = compileAnd();
    while (peek()?.type === 'op' && peek()?.value === '||') {
      consume();
      const right = compileAnd();
      const prevLeft = left;
      left = (e) => Boolean(prevLeft(e) || right(e));
    }
    return left;
  }

  function compileAnd(): AstNode {
    let left = compileInEquality();
    while (peek()?.type === 'op' && peek()?.value === '&&') {
      consume();
      const right = compileInEquality();
      const prevLeft = left;
      left = (e) => Boolean(prevLeft(e) && right(e));
    }
    return left;
  }

  function compileInEquality(): AstNode {
    let left = compileRelational();
    while (
      peek()?.type === 'op' &&
      (peek()!.value === '==' || peek()!.value === '!=')
    ) {
      const op = consume().value;
      const right = compileRelational();
      const prevLeft = left;
      left = (e) => {
        const l = prevLeft(e);
        const r = right(e);
        const eq = deepEqual(l, r);
        return op === '==' ? eq : !eq;
      };
    }
    return left;
  }

  function deepEqual(a: any, b: any): boolean {
    if (a === b) return true;
    if (a == null || b == null) return a === b;
    if (Array.isArray(a) && Array.isArray(b)) {
      return a.length === b.length && a.every((v, idx) => deepEqual(v, b[idx]));
    }
    if (typeof a === 'object' && typeof b === 'object') {
      const ka = Object.keys(a);
      const kb = Object.keys(b);
      return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
    }
    return false;
  }

  function compileRelational(): AstNode {
    let left = compileAdditive();
    while (peek()) {
      const tk = peek()!;
      if (tk.type === 'op' && ['<', '<=', '>', '>='].includes(tk.value)) {
        const op = consume().value;
        const right = compileAdditive();
        const prevLeft = left;
        left = (e) => {
          const l = prevLeft(e);
          const r = right(e);
          if (typeof l !== 'number' || typeof r !== 'number') {
            throw new CelRuntimeError(`Non-numeric comparison: ${l} ${op} ${r}`);
          }
          if (op === '<') return l < r;
          if (op === '<=') return l <= r;
          if (op === '>') return l > r;
          return l >= r;
        };
      } else if (tk.type === 'ident' && tk.value === 'in') {
        consume();
        const right = compileAdditive();
        const prevLeft = left;
        left = (e) => {
          const l = prevLeft(e);
          const r = right(e);
          if (Array.isArray(r)) return r.includes(l);
          if (r && typeof r === 'object') return Object.prototype.hasOwnProperty.call(r, String(l));
          throw new CelRuntimeError(`Invalid 'in' target`);
        };
      } else if (tk.type === 'ident' && tk.value === 'is') {
        consume();
        const typeTok = consume();
        const prevLeft = left;
        left = (e) => {
          const v = prevLeft(e);
          switch (typeTok.value) {
            case 'string':
              return typeof v === 'string';
            case 'number':
              return typeof v === 'number' && !Number.isNaN(v);
            case 'bool':
              return typeof v === 'boolean';
            case 'list':
              return Array.isArray(v);
            case 'map':
              return v !== null && typeof v === 'object' && !Array.isArray(v);
            default:
              throw new CelRuntimeError(`Unsupported type check: is ${typeTok.value}`);
          }
        };
      } else {
        break;
      }
    }
    return left;
  }

  function compileAdditive(): AstNode {
    let left = compileMultiplicative();
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const right = compileMultiplicative();
      const prevLeft = left;
      left = (e) => {
        const l = prevLeft(e);
        const r = right(e);
        return op === '+' ? l + r : l - r;
      };
    }
    return left;
  }

  function compileMultiplicative(): AstNode {
    let left = compileUnary();
    while (peek()?.type === 'op' && (peek()!.value === '*' || peek()!.value === '/')) {
      const op = consume().value;
      const right = compileUnary();
      const prevLeft = left;
      left = (e) => {
        const l = prevLeft(e);
        const r = right(e);
        return op === '*' ? l * r : l / r;
      };
    }
    return left;
  }

  function compileUnary(): AstNode {
    if (peek()?.type === 'op' && peek()!.value === '!') {
      consume();
      const inner = compileUnary();
      return (e) => !inner(e);
    }
    if (peek()?.type === 'op' && peek()!.value === '-') {
      consume();
      const inner = compileUnary();
      return (e) => -inner(e);
    }
    return compilePostfix();
  }

  function interpolatePath(rawPath: string, e: Record<string, any>): string {
    let substituted = '';
    let i = 0;
    while (i < rawPath.length) {
      if (rawPath[i] === '$' && rawPath[i + 1] === '(') {
        let depth = 1;
        let j = i + 2;
        while (j < rawPath.length && depth > 0) {
          if (rawPath[j] === '(') depth++;
          else if (rawPath[j] === ')') depth--;
          j++;
        }
        const innerExpr = rawPath.slice(i + 2, j - 1);
        substituted += String(compileExprString(innerExpr)(e));
        i = j;
      } else {
        substituted += rawPath[i];
        i++;
      }
    }
    const m = /^\/databases\/[^/]+\/documents\/(.+)$/.exec(substituted);
    if (!m) throw new CelRuntimeError(`Invalid document path: ${substituted}`);
    return m[1];
  }

  function compileExprString(subExpr: string): AstNode {
    const subVal = (e: Record<string, any>) => evalCelExpr(subExpr, e, functions, docs, depth + 1);
    return subVal;
  }

  function compilePostfix(): AstNode {
    let node = compilePrimary();
    while (peek()) {
      const tk = peek()!;
      if (tk.type === 'punct' && tk.value === '.') {
        consume();
        const prop = consume().value;
        if (peek()?.type === 'punct' && peek()!.value === '(') {
          consume();
          const argNodes: AstNode[] = [];
          while (peek() && !(peek()!.type === 'punct' && peek()!.value === ')')) {
            argNodes.push(compileTernary());
            if (peek()?.type === 'punct' && peek()!.value === ',') consume();
          }
          consume(); // ')'
          const prev = node;
          node = (e) => {
            const target = prev(e);
            const args = argNodes.map((a) => a(e));
            if (prop === 'size') {
              if (typeof target === 'string' || Array.isArray(target)) return target.length;
              if (target && typeof target === 'object') return Object.keys(target).length;
              throw new CelRuntimeError(`Cannot call .size() on ${typeof target}`);
            }
            if (prop === 'matches') {
              return new RegExp(String(args[0])).test(String(target));
            }
            if (prop === 'diff') {
              const other = args[0] || {};
              const changed = new Set<string>();
              const keys = new Set([...Object.keys(target || {}), ...Object.keys(other)]);
              for (const k of keys) {
                if (!deepEqual(target?.[k], other?.[k])) changed.add(k);
              }
              return {
                affectedKeys: () => ({
                  hasOnly: (allowed: string[]) => Array.from(changed).every((k) => allowed.includes(k))
                })
              };
            }
            if (prop === 'affectedKeys') {
              return target.affectedKeys();
            }
            if (prop === 'hasOnly') {
              return target.hasOnly(args[0]);
            }
            throw new CelRuntimeError(`Unsupported method .${prop}()`);
          };
        } else {
          const prev = node;
          node = (e) => {
            const target = prev(e);
            if (target == null || typeof target !== 'object') {
              throw new CelRuntimeError(`Cannot read property '${prop}' of ${target}`);
            }
            if (!Object.prototype.hasOwnProperty.call(target, prop)) {
              throw new CelRuntimeError(`Missing property '${prop}'`);
            }
            return target[prop];
          };
        }
      } else if (tk.type === 'punct' && tk.value === '[') {
        consume();
        const idxNode = compileTernary();
        consume(); // ']'
        const prev = node;
        node = (e) => {
          const target = prev(e);
          const idx = idxNode(e);
          if (Array.isArray(target)) {
            if (idx < 0 || idx >= target.length) {
              throw new CelRuntimeError(`Index ${idx} out of bounds`);
            }
            return target[idx];
          }
          return target[idx];
        };
      } else {
        break;
      }
    }
    return node;
  }

  function compilePrimary(): AstNode {
    const tk = peek();
    if (!tk) throw new CelRuntimeError('Unexpected end of expression');

    if (tk.type === 'punct' && tk.value === '(') {
      consume();
      const inner = compileTernary();
      const close = consume();
      if (!close || close.value !== ')') throw new CelRuntimeError('Expected )');
      return inner;
    }

    if (tk.type === 'punct' && tk.value === '[') {
      consume();
      const items: AstNode[] = [];
      while (peek() && !(peek()!.type === 'punct' && peek()!.value === ']')) {
        items.push(compileTernary());
        if (peek()?.type === 'punct' && peek()!.value === ',') consume();
      }
      consume(); // ']'
      return (e) => items.map((it) => it(e));
    }

    if (tk.type === 'number') {
      consume();
      return () => Number(tk.value);
    }

    if (tk.type === 'string') {
      consume();
      return () => tk.value;
    }

    if (tk.type === 'pathLiteral') {
      consume();
      return (e) => interpolatePath(tk.value, e);
    }

    if (tk.type === 'ident') {
      consume();
      if (tk.value === 'true') return () => true;
      if (tk.value === 'false') return () => false;
      if (tk.value === 'null') return () => null;

      // Function invocation
      if (peek()?.type === 'punct' && peek()!.value === '(') {
        consume();
        const argNodes: AstNode[] = [];
        while (peek() && !(peek()!.type === 'punct' && peek()!.value === ')')) {
          argNodes.push(compileTernary());
          if (peek()?.type === 'punct' && peek()!.value === ',') consume();
        }
        consume(); // ')'

        if (tk.value === 'get') {
          return (e) => {
            const p = argNodes[0](e);
            const doc = docs.get(p);
            if (!doc) throw new CelRuntimeError(`get() failed: missing doc ${p}`);
            return { data: doc };
          };
        }
        if (tk.value === 'exists') {
          return (e) => {
            const p = argNodes[0](e);
            return docs.has(p);
          };
        }
        const fn = functions.get(tk.value);
        if (!fn) {
          throw new CelRuntimeError(`Undefined helper function ${tk.value}`);
        }
        return (e) => {
          const fnEnv: Record<string, any> = {
            request: e.request,
            resource: e.resource,
            database: e.database
          };
          fn.params.forEach((paramName, idx) => {
            fnEnv[paramName] = argNodes[idx](e);
          });
          return evalCelExpr(fn.exprSrc, fnEnv, functions, docs, depth + 1);
        };
      }

      // Variable lookup
      return (e) => {
        if (!Object.prototype.hasOwnProperty.call(e, tk.value)) {
          throw new CelRuntimeError(`Undefined identifier '${tk.value}'`);
        }
        return e[tk.value];
      };
    }

    throw new CelRuntimeError(`Unexpected token ${JSON.stringify(tk)}`);
  }

  const rootAst = compileTernary();
  if (pos !== tokens.length) {
    throw new CelRuntimeError(`Trailing tokens in CEL expression: ${JSON.stringify(tokens.slice(pos))}`);
  }
  return rootAst(env);
}

function matchPathPattern(pattern: string, concretePath: string): Record<string, string> | null {
  const patParts = pattern.split('/').filter(Boolean);
  const docParts = concretePath.split('/').filter(Boolean);
  if (patParts.length !== docParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patParts.length; i++) {
    const p = patParts[i];
    if (p.startsWith('{') && p.endsWith('}')) {
      params[p.slice(1, -1)] = docParts[i];
    } else if (p !== docParts[i]) {
      return null;
    }
  }
  return params;
}

class FirestoreRulesEvaluator {
  private parsed = parseFirestoreRules(RULES_SOURCE);

  evaluate(params: {
    op: 'get' | 'list' | 'create' | 'update' | 'delete';
    path: string;
    auth: { uid: string; token?: Record<string, any> } | null;
    incomingData?: Record<string, any>;
    docs: Map<string, Record<string, any>>;
  }): boolean {
    const matchingEntries: Array<{ entry: MatchRuleEntry; pathParams: Record<string, string> }> = [];
    for (const entry of this.parsed.matches) {
      const pathParams = matchPathPattern(entry.pathPattern, params.path);
      if (pathParams) {
        matchingEntries.push({ entry, pathParams });
      }
    }

    if (matchingEntries.length === 0) return false;

    const existingData = params.docs.get(params.path);
    const opAliases =
      params.op === 'get' || params.op === 'list'
        ? [params.op, 'read']
        : [params.op, 'write'];

    for (const { entry, pathParams } of matchingEntries) {
      for (const opKey of opAliases) {
        const exprs = entry.ops[opKey];
        if (!exprs) continue;
        for (const expr of exprs) {
          try {
            const env: Record<string, any> = {
              database: '(default)',
              request: {
                auth: params.auth
                  ? { uid: params.auth.uid, token: params.auth.token || {} }
                  : null,
                resource: params.incomingData ? { data: params.incomingData } : undefined
              },
              resource: existingData ? { data: existingData } : null,
              ...pathParams
            };
            const result = evalCelExpr(
              expr,
              env,
              this.parsed.functions,
              params.docs
            );
            if (result === true) return true;
          } catch {
            // In Firestore Security Rules, runtime evaluation errors fail closed (deny)
          }
        }
      }
    }

    return false;
  }
}

// ============================================================================
// TEST SUITE
// ============================================================================

describe('Phase 4A-2 — Firestore Rules Static & Behavioral Verification Suite', () => {
  const engine = new FirestoreRulesEvaluator();

  function baseDocs(): Map<string, Record<string, any>> {
    const docs = new Map<string, Record<string, any>>();
    docs.set('users/uid-super', {
      uid: 'uid-super',
      email: 'root@company.com',
      role: 'super_admin',
      status: 'active'
    });
    docs.set('users/uid-ellix', {
      uid: 'uid-ellix',
      email: 'ops@company.com',
      role: 'ellix_admin',
      status: 'active'
    });
    docs.set('users/uid-client-a', {
      uid: 'uid-client-a',
      email: 'ownera@shop.com',
      role: 'client',
      clientId: 'client-a',
      status: 'active'
    });
    docs.set('users/uid-client-b', {
      uid: 'uid-client-b',
      email: 'ownerb@shop.com',
      role: 'client',
      clientId: 'client-b',
      status: 'active'
    });
    docs.set('users/uid-crew-a', {
      uid: 'uid-crew-a',
      email: 'cashier@shop.com',
      role: 'crew',
      clientId: 'client-a',
      assignedStoreIds: ['store-a1'],
      status: 'active'
    });
    docs.set('users/uid-crew-notenant', {
      uid: 'uid-crew-notenant',
      email: 'nocid@shop.com',
      role: 'crew',
      assignedStoreIds: ['store-a1'],
      status: 'active'
    });
    docs.set('users/uid-cust-1', {
      uid: 'uid-cust-1',
      email: 'buyer1@example.com',
      role: 'customer',
      status: 'active'
    });
    docs.set('users/uid-cust-2', {
      uid: 'uid-cust-2',
      email: 'buyer2@example.com',
      role: 'customer',
      status: 'active'
    });
    docs.set('users/uid-wholesaler-1', {
      uid: 'uid-wholesaler-1',
      email: 'dist1@wholesale.com',
      role: 'wholesaler_admin',
      wholesalerId: 'wh-1',
      status: 'active'
    });
    docs.set('users/uid-wholesaler-other', {
      uid: 'uid-wholesaler-other',
      email: 'dist2@wholesale.com',
      role: 'wholesaler_admin',
      wholesalerId: 'wh-2',
      status: 'active'
    });
    docs.set('users/uid-wholesaler-noid', {
      uid: 'uid-wholesaler-noid',
      email: 'distbad@wholesale.com',
      role: 'wholesaler_admin',
      status: 'active'
    });

    docs.set('stores/store-a1', {
      id: 'store-a1',
      name: 'Alpha Mart',
      ownerUid: 'uid-client-a',
      clientId: 'client-a',
      status: 'active',
      subscriptionStatus: 'paid'
    });
    docs.set('stores/store-b1', {
      id: 'store-b1',
      name: 'Beta Mart',
      ownerUid: 'uid-client-b',
      clientId: 'client-b',
      status: 'active',
      subscriptionStatus: 'paid'
    });

    docs.set('stores/store-a1/wholesalers/wh-1', {
      id: 'wh-1',
      storeId: 'store-a1',
      clientId: 'client-a',
      name: 'Trusted Distributor'
    });

    docs.set('stores/store-a1/products/prod-shared', {
      id: 'prod-shared',
      storeId: 'store-a1',
      clientId: 'client-a',
      name: 'Basmati Rice 5kg',
      stock: 15,
      sellingPrice: 450,
      sharedWithWholesalers: true,
      sharedWithWholesalerIds: ['wh-1']
    });

    docs.set('stores/store-a1/products/prod-private', {
      id: 'prod-private',
      storeId: 'store-a1',
      clientId: 'client-a',
      name: 'Store Private Item',
      stock: 8,
      sellingPrice: 120,
      sharedWithWholesalers: false
    });

    docs.set('stores/store-a1/restockOrders/ro-1', {
      id: 'ro-1',
      storeId: 'store-a1',
      clientId: 'client-a',
      productId: 'prod-shared',
      wholesalerId: 'wh-1',
      suggestedQty: 20,
      status: 'pending'
    });

    docs.set('stores/store-a1/customerOrders/co-1', {
      id: 'co-1',
      storeId: 'store-a1',
      clientId: 'client-a',
      customerId: 'uid-cust-1',
      orderNumber: 'ORD-1001',
      orderStatus: 'placed',
      totalAmount: 500,
      items: [{ productId: 'prod-shared', qty: 1, price: 500 }]
    });

    docs.set('stores/store-a1/notifications/notif-owner', {
      id: 'notif-owner',
      storeId: 'store-a1',
      clientId: 'client-a',
      targetRole: 'client',
      message: 'Confidential margin alert'
    });

    docs.set('stores/store-a1/notifications/notif-admin', {
      id: 'notif-admin',
      storeId: 'store-a1',
      clientId: 'client-a',
      targetRole: 'ellix_admin',
      message: 'Compliance review requested'
    });

    docs.set('businessApplications/app-1', {
      id: 'app-1',
      businessName: 'Gamma Traders',
      ownerName: 'Rohan',
      email: 'rohan@gamma.com',
      phone: '+919999999999',
      status: 'pending',
      ownerUid: 'uid-cust-1'
    });

    return docs;
  }

  describe('1. Structural & CEL Syntax Integrity Checks', () => {
    it('has balanced braces, brackets, and parentheses across the entire firestore.rules file', () => {
      const clean = stripLineComments(RULES_SOURCE);
      let braces = 0;
      let parens = 0;
      let brackets = 0;
      let inSingle = false;
      let inDouble = false;
      for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        const prev = i > 0 ? clean[i - 1] : '';
        if (ch === "'" && !inDouble && prev !== '\\') inSingle = !inSingle;
        else if (ch === '"' && !inSingle && prev !== '\\') inDouble = !inDouble;
        else if (!inSingle && !inDouble) {
          if (ch === '{') braces++;
          else if (ch === '}') braces--;
          else if (ch === '(') parens++;
          else if (ch === ')') parens--;
          else if (ch === '[') brackets++;
          else if (ch === ']') brackets--;
          expect(braces).toBeGreaterThanOrEqual(0);
          expect(parens).toBeGreaterThanOrEqual(0);
          expect(brackets).toBeGreaterThanOrEqual(0);
        }
      }
      expect(braces).toBe(0);
      expect(parens).toBe(0);
      expect(brackets).toBe(0);
    });

    it('parses every function and match rule cleanly with zero undefined helper calls or recursion', () => {
      const parsed = parseFirestoreRules(RULES_SOURCE);
      expect(parsed.functions.size).toBeGreaterThanOrEqual(20);
      expect(parsed.matches.length).toBeGreaterThanOrEqual(15);

      const builtinFns = new Set(['get', 'exists', 'size', 'matches', 'diff', 'affectedKeys', 'hasOnly']);
      const callPattern = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;

      for (const [fnName, fn] of parsed.functions.entries()) {
        // Ensure zero self-recursion in Firestore CEL
        let m: RegExpExecArray | null;
        callPattern.lastIndex = 0;
        while ((m = callPattern.exec(fn.exprSrc)) !== null) {
          const called = m[1];
          expect(called).not.toBe(fnName);
          if (!builtinFns.has(called)) {
            expect(parsed.functions.has(called)).toBe(true);
          }
        }
      }
    });

    it('contains zero hardcoded admin emails, token-email checks, or missing-tenant bypasses', () => {
      expect(RULES_SOURCE).not.toMatch(/ellixorrr@gmail\.com|ellic\.admin11@gmail\.com|joshiakash1712@gmail\.com|superadmin@ellic\.com|admin@ellic\.com/);
      expect(RULES_SOURCE).not.toContain('request.auth.token.email');
      expect(RULES_SOURCE).not.toContain("!('clientId' in getUserDoc())");
      expect(RULES_SOURCE).not.toContain("!('wholesalerId' in getUserDoc())");
    });
  });

  describe('2. Email Bypass Removal & Active Status Enforcement', () => {
    it('denies ellixorrr@gmail.com or ellic.admin11@gmail.com when Firestore users/{uid} has customer or missing role', () => {
      const docs = baseDocs();
      docs.set('users/uid-spoof', {
        uid: 'uid-spoof',
        email: 'ellixorrr@gmail.com',
        role: 'customer',
        status: 'active'
      });

      const spoofAuth = {
        uid: 'uid-spoof',
        token: { email: 'ellixorrr@gmail.com', email_verified: true }
      };

      expect(engine.evaluate({ op: 'list', path: 'users', auth: spoofAuth, docs })).toBe(false);
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: spoofAuth,
          incomingData: { ...docs.get('stores/store-a1')!, status: 'paused' },
          docs
        })
      ).toBe(false);
      expect(
        engine.evaluate({
          op: 'create',
          path: 'users/uid-new-ellix',
          auth: { uid: 'uid-new-ellix', token: { email: 'ellic.admin11@gmail.com', email_verified: true } },
          incomingData: { uid: 'uid-new-ellix', role: 'ellix_admin', email: 'ellic.admin11@gmail.com' },
          docs
        })
      ).toBe(false);
    });

    it('denies inactive accounts (active: false, isActive: false, disabled: true, status: revoked) across roles', () => {
      const variants = [
        { active: false, status: 'active' },
        { isActive: false, status: 'active' },
        { disabled: true, status: 'active' },
        { status: 'revoked' }
      ];

      for (const v of variants) {
        const docs = baseDocs();
        docs.set('users/uid-super', { ...docs.get('users/uid-super')!, ...v });
        docs.set('users/uid-client-a', { ...docs.get('users/uid-client-a')!, ...v });

        expect(
          engine.evaluate({
            op: 'list',
            path: 'users/uid-client-a',
            auth: { uid: 'uid-super' },
            docs
          })
        ).toBe(false);

        expect(
          engine.evaluate({
            op: 'get',
            path: 'stores/store-a1/products/prod-shared',
            auth: { uid: 'uid-client-a' },
            docs
          })
        ).toBe(false);

        // Revoked client cannot self-delete their users/{uid} record to reset status
        expect(
          engine.evaluate({
            op: 'delete',
            path: 'users/uid-client-a',
            auth: { uid: 'uid-client-a' },
            docs
          })
        ).toBe(false);
      }
    });
  });

  describe('3. User Profile Self-Tampering & Admin Hierarchy', () => {
    it('blocks self-assignment of role, wholesalerId, subscriptionStatus, active:false, or assignedStoreIds on create', () => {
      const docs = baseDocs();
      const auth = { uid: 'uid-signup' };

      // Valid customer signup succeeds
      expect(
        engine.evaluate({
          op: 'create',
          path: 'users/uid-signup',
          auth,
          incomingData: { uid: 'uid-signup', role: 'customer', status: 'active' },
          docs
        })
      ).toBe(true);

      // Escalation attempts fail
      for (const badFields of [
        { role: 'super_admin' },
        { role: 'ellix_admin' },
        { role: 'wholesaler_admin', wholesalerId: 'wh-1' },
        { wholesalerId: 'wh-1' },
        { subscriptionStatus: 'paid' },
        { subscriptionPlan: 'enterprise' },
        { assignedStoreIds: ['store-a1'] },
        { clientId: 'client-a' },
        { active: false }
      ]) {
        expect(
          engine.evaluate({
            op: 'create',
            path: 'users/uid-signup',
            auth,
            incomingData: { uid: 'uid-signup', ...badFields },
            docs
          })
        ).toBe(false);
      }
    });

    it('prevents ellix_admin from elevating self/others to admin or modifying super_admin while allowing lower-tier role management', () => {
      const docs = baseDocs();
      const ellixAuth = { uid: 'uid-ellix' };

      // Cannot elevate customer to super_admin or ellix_admin
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-cust-1',
          auth: ellixAuth,
          incomingData: { ...docs.get('users/uid-cust-1')!, role: 'ellix_admin' },
          docs
        })
      ).toBe(false);

      // Cannot modify existing super_admin
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-super',
          auth: ellixAuth,
          incomingData: { ...docs.get('users/uid-super')!, role: 'customer' },
          docs
        })
      ).toBe(false);

      // CAN update customer to client
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-cust-1',
          auth: ellixAuth,
          incomingData: { ...docs.get('users/uid-cust-1')!, role: 'client' },
          docs
        })
      ).toBe(true);
    });
  });

  describe('4. Store Governance & Subscription Privilege Escalation Fixes', () => {
    it('blocks client owner from forging subscription fields on create/update while permitting safe profile updates and ellix_admin pause updates', () => {
      const docs = baseDocs();

      // Client creating store with valid tenant clientId succeeds
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a2',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            id: 'store-a2',
            storeId: 'store-a2',
            name: 'Alpha Branch 2',
            ownerUid: 'uid-client-a',
            clientId: 'client-a',
            status: 'active'
          },
          docs
        })
      ).toBe(true);

      // Client forging subscriptionStatus on create fails
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a2',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            id: 'store-a2',
            storeId: 'store-a2',
            name: 'Alpha Branch 2',
            ownerUid: 'uid-client-a',
            clientId: 'client-a',
            subscriptionStatus: 'paid'
          },
          docs
        })
      ).toBe(false);

      // Client owner updating store name succeeds
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: { uid: 'uid-client-a' },
          incomingData: { ...docs.get('stores/store-a1')!, name: 'Alpha Mart Renamed' },
          docs
        })
      ).toBe(true);

      // Client owner trying to change store status, subscriptionStatus, subscriptionPlan, or pausedReason fails
      for (const forbiddenUpdate of [
        { subscriptionStatus: 'unpaid', status: 'paused' },
        { status: 'paused' },
        { subscriptionPlan: 'enterprise' },
        { pausedReason: 'Cleared by owner' },
        { pausedAt: '2026-11-17T00:00:00Z' }
      ]) {
        expect(
          engine.evaluate({
            op: 'update',
            path: 'stores/store-a1',
            auth: { uid: 'uid-client-a' },
            incomingData: { ...docs.get('stores/store-a1')!, ...forbiddenUpdate },
            docs
          })
        ).toBe(false);
      }

      // Also verify paused store CANNOT be self-unpaused by client owner
      const pausedDocs = baseDocs();
      pausedDocs.set('stores/store-a1', {
        ...pausedDocs.get('stores/store-a1')!,
        status: 'paused',
        subscriptionStatus: 'unpaid',
        pausedReason: 'Subscription overdue'
      });
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...pausedDocs.get('stores/store-a1')!,
            status: 'active',
            subscriptionStatus: 'paid',
            pausedReason: null
          },
          docs: pausedDocs
        })
      ).toBe(false);

      // ellix_admin pausing a store succeeds (previously dead branch fixed!)
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: { uid: 'uid-ellix' },
          incomingData: {
            ...docs.get('stores/store-a1')!,
            status: 'paused',
            subscriptionStatus: 'unpaid',
            pausedReason: 'Subscription overdue'
          },
          docs
        })
      ).toBe(true);
    });
  });

  describe('5. Crew Invoice Full-Item Discount & Arithmetic Integrity', () => {
    it('rejects Crew discount on items[1] or understated subtotal/grandTotal, while allowing valid multi-item GST invoices', () => {
      const docs = baseDocs();
      const crewAuth = { uid: 'uid-crew-a' };

      const validMultiItemInvoice = {
        id: 'inv-101',
        invoiceNumber: 'INV-101',
        storeId: 'store-a1',
        clientId: 'client-a',
        cashierId: 'uid-crew-a',
        createdById: 'uid-crew-a',
        discountAmount: 0,
        discountTotal: 0,
        discountPercent: 0,
        loyaltyPointsRedeemed: 0,
        items: [
          { productId: 'p1', quantity: 2, unitPrice: 100, discount: 0, taxRate: 18, taxAmount: 36, total: 236 },
          { productId: 'p2', quantity: 1, unitPrice: 50, discount: 0, taxRate: 5, taxAmount: 2.5, total: 52.5 }
        ],
        subtotal: 250,
        cgst: 19.25,
        sgst: 19.25,
        igst: 0,
        grandTotal: 288.5,
        totalAmount: 288.5
      };

      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/invoices/inv-101',
          auth: crewAuth,
          incomingData: validMultiItemInvoice,
          docs
        })
      ).toBe(true);

      // Discount hidden on second item (items[1]) MUST be rejected
      const secondItemDiscount = structuredClone(validMultiItemInvoice);
      secondItemDiscount.items[1].discount = 25;
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/invoices/inv-102',
          auth: crewAuth,
          incomingData: secondItemDiscount,
          docs
        })
      ).toBe(false);

      // Manipulated grandTotal below item totals MUST be rejected even if >= subtotal
      const understatedGrandTotal = structuredClone(validMultiItemInvoice);
      understatedGrandTotal.subtotal = 100;
      understatedGrandTotal.cgst = 0;
      understatedGrandTotal.sgst = 0;
      understatedGrandTotal.grandTotal = 120;
      understatedGrandTotal.totalAmount = 120;
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/invoices/inv-103',
          auth: crewAuth,
          incomingData: understatedGrandTotal,
          docs
        })
      ).toBe(false);
    });
  });

  describe('6. Multi-Tenant Subcollections, Wholesalers, Customers & Onboarding', () => {
    it('blocks crew missing clientId and blocks cross-tenant clientId spoofing on counters, auditLogs & notifications', () => {
      const docs = baseDocs();

      // Crew without clientId is denied store access
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/counters/inv',
          auth: { uid: 'uid-crew-notenant' },
          incomingData: { storeId: 'store-a1', lastSequence: 1 },
          docs
        })
      ).toBe(false);

      // Valid crew cannot spoof foreign clientId in counter/auditLog/notification
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/counters/inv',
          auth: { uid: 'uid-crew-a' },
          incomingData: { storeId: 'store-a1', clientId: 'client-b', lastSequence: 1 },
          docs
        })
      ).toBe(false);

      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/auditLogs/log-1',
          auth: { uid: 'uid-crew-a' },
          incomingData: {
            id: 'log-1',
            storeId: 'store-a1',
            clientId: 'client-a',
            userId: 'uid-client-a', // Forged userId!
            timestamp: '2026-11-17T00:00:00Z',
            action: 'PRICE_EDIT'
          },
          docs
        })
      ).toBe(false);

      // ellix_admin can read admin-targeted notifications, NOT store-owner confidential notifications
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/notifications/notif-admin',
          auth: { uid: 'uid-ellix' },
          docs
        })
      ).toBe(true);
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/notifications/notif-owner',
          auth: { uid: 'uid-ellix' },
          docs
        })
      ).toBe(false);
    });

    it('enforces wholesaler scoping on products, wholesalers, and restockOrders without missing-field bypasses', () => {
      const docs = baseDocs();

      // Connected wholesaler wh-1 CAN read shared product & update matching restockOrder
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/products/prod-shared',
          auth: { uid: 'uid-wholesaler-1' },
          docs
        })
      ).toBe(true);

      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/products/prod-private',
          auth: { uid: 'uid-wholesaler-1' },
          docs
        })
      ).toBe(false);

      // Unrelated wholesaler wh-2 CANNOT read store-a1 products or restockOrders
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/products/prod-shared',
          auth: { uid: 'uid-wholesaler-other' },
          docs
        })
      ).toBe(false);
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/restockOrders/ro-1',
          auth: { uid: 'uid-wholesaler-other' },
          docs
        })
      ).toBe(false);

      // Wholesaler lacking wholesalerId CANNOT read/update restockOrders
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/restockOrders/ro-1',
          auth: { uid: 'uid-wholesaler-noid' },
          docs
        })
      ).toBe(false);

      // Connected wholesaler wh-1 CAN submit quotation_sent on ro-1
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1/restockOrders/ro-1',
          auth: { uid: 'uid-wholesaler-1' },
          incomingData: {
            ...docs.get('stores/store-a1/restockOrders/ro-1')!,
            status: 'quotation_sent',
            quotedQty: 20,
            quotedUnitPrice: 380,
            totalQuotedAmount: 7600
          },
          docs
        })
      ).toBe(true);

      // Wholesaler wh-1 CANNOT change productId or clientId on ro-1
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1/restockOrders/ro-1',
          auth: { uid: 'uid-wholesaler-1' },
          incomingData: {
            ...docs.get('stores/store-a1/restockOrders/ro-1')!,
            status: 'quotation_sent',
            productId: 'prod-private'
          },
          docs
        })
      ).toBe(false);
    });

    it('preserves Customer own-order workflow while isolating other customers and blocking unauthenticated businessApplications', () => {
      const docs = baseDocs();

      // Customer 1 can place own order, read it, and cancel it
      expect(
        engine.evaluate({
          op: 'create',
          path: 'stores/store-a1/customerOrders/co-2',
          auth: { uid: 'uid-cust-1' },
          incomingData: {
            id: 'co-2',
            storeId: 'store-a1',
            clientId: 'client-a',
            customerId: 'uid-cust-1',
            orderNumber: 'ORD-1002',
            orderStatus: 'placed',
            totalAmount: 250,
            items: [{ productId: 'prod-shared', qty: 1 }]
          },
          docs
        })
      ).toBe(true);

      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/customerOrders/co-1',
          auth: { uid: 'uid-cust-1' },
          docs
        })
      ).toBe(true);

      // Customer 2 CANNOT read Customer 1's order
      expect(
        engine.evaluate({
          op: 'get',
          path: 'stores/store-a1/customerOrders/co-1',
          auth: { uid: 'uid-cust-2' },
          docs
        })
      ).toBe(false);

      // Customer 1 CAN cancel own placed order without changing totalAmount
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1/customerOrders/co-1',
          auth: { uid: 'uid-cust-1' },
          incomingData: {
            ...docs.get('stores/store-a1/customerOrders/co-1')!,
            orderStatus: 'cancelled'
          },
          docs
        })
      ).toBe(true);

      // Customer 1 CANNOT alter totalAmount during cancel
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1/customerOrders/co-1',
          auth: { uid: 'uid-cust-1' },
          incomingData: {
            ...docs.get('stores/store-a1/customerOrders/co-1')!,
            orderStatus: 'cancelled',
            totalAmount: 0
          },
          docs
        })
      ).toBe(false);

      // Unauthenticated user CANNOT create businessApplications
      expect(
        engine.evaluate({
          op: 'create',
          path: 'businessApplications/app-unauth',
          auth: null,
          incomingData: {
            id: 'app-unauth',
            businessName: 'Spam Co',
            ownerName: 'Spam',
            email: 'spam@example.com',
            phone: '+911111111111',
            status: 'pending'
          },
          docs
        })
      ).toBe(false);

      // Signed-in user CAN create pending application, but CANNOT preset provisionedClientId or approved status
      expect(
        engine.evaluate({
          op: 'create',
          path: 'businessApplications/app-new',
          auth: { uid: 'uid-cust-1' },
          incomingData: {
            id: 'app-new',
            businessName: 'Fresh Shop',
            ownerName: 'Buyer',
            email: 'buyer1@example.com',
            phone: '+919876543210',
            status: 'pending',
            ownerUid: 'uid-cust-1'
          },
          docs
        })
      ).toBe(true);

      expect(
        engine.evaluate({
          op: 'create',
          path: 'businessApplications/app-forged',
          auth: { uid: 'uid-cust-1' },
          incomingData: {
            id: 'app-forged',
            businessName: 'Fresh Shop',
            ownerName: 'Buyer',
            email: 'buyer1@example.com',
            phone: '+919876543210',
            status: 'approved',
            provisionedClientId: 'client-a',
            ownerUid: 'uid-cust-1'
          },
          docs
        })
      ).toBe(false);
    });
  });

  describe('7. Business Category Hierarchy Persistence & Governance', () => {
    it('allows owners to update valid structured businessCategory fields on users/{uid} and stores/{storeId} while blocking malformed maps or privilege escalation', () => {
      const docs = baseDocs();

      const validCategoryMap = {
        mainCategoryId: 'retail_trading',
        industryGroupId: 'retail_shops',
        businessTypeId: 'grocery_supermarket',
        workingModel: 'sole_proprietor',
        updatedAt: '2026-12-18T12:00:00Z'
      };

      // Owner can save businessCategory on their own user profile
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-client-a',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...docs.get('users/uid-client-a')!,
            businessCategory: validCategoryMap
          },
          docs
        })
      ).toBe(true);

      // Owner cannot smuggle role escalation alongside businessCategory
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-client-a',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...docs.get('users/uid-client-a')!,
            role: 'super_admin',
            businessCategory: validCategoryMap
          },
          docs
        })
      ).toBe(false);

      // Malformed businessCategory (missing businessTypeId) fails closed
      expect(
        engine.evaluate({
          op: 'update',
          path: 'users/uid-client-a',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...docs.get('users/uid-client-a')!,
            businessCategory: { mainCategoryId: 'retail_trading' }
          },
          docs
        })
      ).toBe(false);

      // Store owner can update structured business category fields on stores/{storeId}
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...docs.get('stores/store-a1')!,
            mainCategoryId: 'retail_trading',
            industryGroupId: 'retail_shops',
            businessTypeId: 'other_custom',
            customBusinessTypeName: 'Organic Millets Store',
            workingModel: 'freelancer_independent',
            businessType: 'Organic Millets Store',
            businessCategory: {
              ...validCategoryMap,
              businessTypeId: 'other_custom',
              customBusinessTypeName: 'Organic Millets Store',
              workingModel: 'freelancer_independent'
            }
          },
          docs
        })
      ).toBe(true);

      // Store owner cannot alter status/subscriptionStatus alongside business category update
      expect(
        engine.evaluate({
          op: 'update',
          path: 'stores/store-a1',
          auth: { uid: 'uid-client-a' },
          incomingData: {
            ...docs.get('stores/store-a1')!,
            businessType: 'Grocery & Supermarket Store',
            subscriptionStatus: 'enterprise'
          },
          docs
        })
      ).toBe(false);
    });
  });
});
