// Copie de joutes-app `lib/sheets/formula.ts` : le même moteur de fiche, pour calculer et
// modifier une fiche sans attendre le serveur. À garder identique à l'original.

/**
 * Le petit langage des formules de fiche.
 *
 * Un modèle de fiche s'ouvre chez n'importe qui : celui d'un inconnu, publié
 * dans la librairie, aussi. Ses formules ne sont donc jamais du JavaScript —
 * ni `eval`, ni `new Function` — mais des expressions de ce langage, lues ici
 * et calculées pareil par le site, l'app mobile et le serveur.
 *
 *   @corps            la valeur du champ `corps`
 *   @corps.mod        une partie d'un champ (modificateur, max d'une jauge…)
 *   @armes.poids      une colonne d'un tableau : une liste, pour sum() ou count()
 *   1 + 2 * (3 - 1)   les quatre opérations, % (reste), et le moins unaire
 *   @a >= 3 and not @b   comparaisons, and, or, not
 *   if(@a > 3, 1, 0)  floor ceil round abs min max sum count clamp
 *   "texte"           une chaîne, pour if() et les comparaisons
 *
 * Une référence absente vaut 0 et une erreur de calcul rend `null` : une
 * fiche s'affiche toujours, même quand son modèle a une formule bancale.
 * C'est `validateTemplate` qui refuse ces formules à l'enregistrement.
 */

export type FormulaValue = number | string | boolean | FormulaValue[] | null;

export type FormulaNode =
  | { kind: "number"; value: number }
  | { kind: "string"; value: string }
  | { kind: "ref"; path: string[] }
  | { kind: "unary"; op: "-" | "not"; operand: FormulaNode }
  | { kind: "binary"; op: BinaryOp; left: FormulaNode; right: FormulaNode }
  | { kind: "call"; name: FormulaFunction; args: FormulaNode[] };

type BinaryOp = "+" | "-" | "*" | "/" | "%" | "<" | "<=" | ">" | ">=" | "==" | "!=" | "and" | "or";

export const FORMULA_FUNCTIONS = ["floor", "ceil", "round", "abs", "min", "max", "sum", "count", "if", "clamp"] as const;
export type FormulaFunction = (typeof FORMULA_FUNCTIONS)[number];

/** Une formule trop longue est refusée : elle n'a rien à faire dans une fiche. */
export const MAX_FORMULA_LENGTH = 1000;
const MAX_DEPTH = 40;

export class FormulaError extends Error {
  readonly position?: number;
  constructor(message: string, position?: number) {
    super(message);
    this.position = position;
    this.name = "FormulaError";
  }
}

type Token =
  | { type: "number"; value: number; pos: number }
  | { type: "string"; value: string; pos: number }
  | { type: "ref"; path: string[]; pos: number }
  | { type: "ident"; value: string; pos: number }
  | { type: "op"; value: string; pos: number }
  | { type: "end"; pos: number };

const KEY = /[a-z][a-z0-9_]*/y;

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (/\s/.test(char)) {
      i += 1;
      continue;
    }
    if (/[0-9]/.test(char) || (char === "." && /[0-9]/.test(source[i + 1] ?? ""))) {
      const match = /\d*\.?\d+(?:[eE][+-]?\d+)?/y;
      match.lastIndex = i;
      const found = match.exec(source);
      if (!found) throw new FormulaError("Nombre illisible", i);
      tokens.push({ type: "number", value: Number(found[0]), pos: i });
      i += found[0].length;
      continue;
    }
    if (char === '"' || char === "'") {
      const end = source.indexOf(char, i + 1);
      if (end < 0) throw new FormulaError("Guillemet non fermé", i);
      tokens.push({ type: "string", value: source.slice(i + 1, end), pos: i });
      i = end + 1;
      continue;
    }
    if (char === "@") {
      const path: string[] = [];
      let j = i + 1;
      for (;;) {
        KEY.lastIndex = j;
        const found = KEY.exec(source);
        if (!found) throw new FormulaError("Clé attendue après @ ou .", j);
        path.push(found[0]);
        j += found[0].length;
        if (source[j] === "." && /[a-z]/.test(source[j + 1] ?? "")) {
          j += 1;
          continue;
        }
        break;
      }
      tokens.push({ type: "ref", path, pos: i });
      i = j;
      continue;
    }
    if (/[a-z]/i.test(char)) {
      const match = /[a-z_]+/iy;
      match.lastIndex = i;
      const word = match.exec(source)![0];
      const lower = word.toLowerCase();
      if (lower === "and" || lower === "or" || lower === "not") tokens.push({ type: "op", value: lower, pos: i });
      else if (lower === "true" || lower === "false") tokens.push({ type: "number", value: lower === "true" ? 1 : 0, pos: i });
      else tokens.push({ type: "ident", value: lower, pos: i });
      i += word.length;
      continue;
    }
    const two = source.slice(i, i + 2);
    if (["<=", ">=", "==", "!="].includes(two)) {
      tokens.push({ type: "op", value: two, pos: i });
      i += 2;
      continue;
    }
    if ("+-*/%<>(),".includes(char)) {
      tokens.push({ type: "op", value: char, pos: i });
      i += 1;
      continue;
    }
    throw new FormulaError(`Caractère inattendu « ${char} »`, i);
  }
  tokens.push({ type: "end", pos: source.length });
  return tokens;
}

const PRECEDENCE: Record<string, number> = {
  or: 1,
  and: 2,
  "==": 3,
  "!=": 3,
  "<": 4,
  "<=": 4,
  ">": 4,
  ">=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
  "%": 6,
};

/** Lit une formule. Lève `FormulaError` si elle est mal écrite. */
export function parseFormula(source: string): FormulaNode {
  if (source.length > MAX_FORMULA_LENGTH) throw new FormulaError(`Formule trop longue (${MAX_FORMULA_LENGTH} caractères au plus)`);
  const tokens = tokenize(source);
  let index = 0;
  const peek = () => tokens[index];
  const next = () => tokens[index++];

  function expect(op: string) {
    const token = next();
    if (token.type !== "op" || token.value !== op) throw new FormulaError(`« ${op} » attendu`, token.pos);
  }

  function primary(depth: number): FormulaNode {
    if (depth > MAX_DEPTH) throw new FormulaError("Formule trop imbriquée");
    const token = next();
    switch (token.type) {
      case "number":
        return { kind: "number", value: token.value };
      case "string":
        return { kind: "string", value: token.value };
      case "ref":
        return { kind: "ref", path: token.path };
      case "ident": {
        if (!(FORMULA_FUNCTIONS as readonly string[]).includes(token.value)) {
          throw new FormulaError(`Fonction inconnue « ${token.value} »`, token.pos);
        }
        expect("(");
        const args: FormulaNode[] = [];
        if (!(peek().type === "op" && (peek() as { value: string }).value === ")")) {
          for (;;) {
            args.push(expression(0, depth + 1));
            const sep = peek();
            if (sep.type === "op" && sep.value === ",") {
              next();
              continue;
            }
            break;
          }
        }
        expect(")");
        const name = token.value as FormulaFunction;
        const arity: Partial<Record<FormulaFunction, [number, number]>> = {
          floor: [1, 1],
          ceil: [1, 1],
          round: [1, 1],
          abs: [1, 1],
          if: [3, 3],
          clamp: [3, 3],
          count: [1, 1],
        };
        const [min, max] = arity[name] ?? [1, 20];
        if (args.length < min || args.length > max) throw new FormulaError(`${name}() : mauvais nombre d'arguments`, token.pos);
        return { kind: "call", name, args };
      }
      case "op":
        if (token.value === "(") {
          const inner = expression(0, depth + 1);
          expect(")");
          return inner;
        }
        if (token.value === "-") return { kind: "unary", op: "-", operand: expression(7, depth + 1) };
        if (token.value === "not") return { kind: "unary", op: "not", operand: expression(3, depth + 1) };
        throw new FormulaError(`« ${token.value} » inattendu`, token.pos);
      default:
        throw new FormulaError("Formule incomplète", token.pos);
    }
  }

  function expression(minPrecedence: number, depth: number): FormulaNode {
    let left = primary(depth);
    for (;;) {
      const token = peek();
      if (token.type !== "op") break;
      const precedence = PRECEDENCE[token.value];
      if (precedence === undefined || precedence <= minPrecedence) break;
      next();
      const right = expression(precedence, depth + 1);
      left = { kind: "binary", op: token.value as BinaryOp, left, right };
    }
    return left;
  }

  const tree = expression(0, 0);
  const rest = peek();
  if (rest.type !== "end") throw new FormulaError("Fin de formule attendue", rest.pos);
  return tree;
}

/** Les références d'une formule, sous la forme `cle` ou `cle.partie`. */
export function formulaRefs(node: FormulaNode): string[] {
  const found = new Set<string>();
  const walk = (current: FormulaNode) => {
    switch (current.kind) {
      case "ref":
        found.add(current.path.join("."));
        break;
      case "unary":
        walk(current.operand);
        break;
      case "binary":
        walk(current.left);
        walk(current.right);
        break;
      case "call":
        current.args.forEach(walk);
        break;
    }
  };
  walk(node);
  return [...found];
}

function toNumber(value: FormulaValue): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string") {
    const parsed = Number(value.replace(",", "."));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (Array.isArray(value)) return value.reduce<number>((total, item) => total + toNumber(item), 0);
  return 0;
}

function truthy(value: FormulaValue): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.length > 0;
  return Boolean(value);
}

function flat(values: FormulaValue[]): FormulaValue[] {
  return values.flatMap((value) => (Array.isArray(value) ? flat(value) : [value]));
}

/**
 * Calcule une formule lue. `resolve` donne la valeur d'une référence
 * (`undefined` : absente, elle vaut 0).
 */
export function evaluateFormula(node: FormulaNode, resolve: (path: string[]) => FormulaValue | undefined): FormulaValue {
  switch (node.kind) {
    case "number":
    case "string":
      return node.value;
    case "ref":
      return resolve(node.path) ?? 0;
    case "unary": {
      const operand = evaluateFormula(node.operand, resolve);
      return node.op === "-" ? -toNumber(operand) : !truthy(operand);
    }
    case "binary": {
      if (node.op === "and") return truthy(evaluateFormula(node.left, resolve)) && truthy(evaluateFormula(node.right, resolve));
      if (node.op === "or") return truthy(evaluateFormula(node.left, resolve)) || truthy(evaluateFormula(node.right, resolve));
      const left = evaluateFormula(node.left, resolve);
      const right = evaluateFormula(node.right, resolve);
      if (node.op === "==" || node.op === "!=") {
        const same =
          typeof left === "string" || typeof right === "string" ? String(left ?? "") === String(right ?? "") : toNumber(left) === toNumber(right);
        return node.op === "==" ? same : !same;
      }
      const a = toNumber(left);
      const b = toNumber(right);
      switch (node.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return b === 0 ? 0 : a / b;
        case "%":
          return b === 0 ? 0 : a % b;
        case "<":
          return a < b;
        case "<=":
          return a <= b;
        case ">":
          return a > b;
        default:
          return a >= b;
      }
    }
    case "call": {
      if (node.name === "if") {
        return truthy(evaluateFormula(node.args[0], resolve)) ? evaluateFormula(node.args[1], resolve) : evaluateFormula(node.args[2], resolve);
      }
      const args = node.args.map((arg) => evaluateFormula(arg, resolve));
      switch (node.name) {
        case "floor":
          return Math.floor(toNumber(args[0]));
        case "ceil":
          return Math.ceil(toNumber(args[0]));
        case "round":
          return Math.round(toNumber(args[0]));
        case "abs":
          return Math.abs(toNumber(args[0]));
        case "clamp":
          return Math.min(Math.max(toNumber(args[0]), toNumber(args[1])), toNumber(args[2]));
        case "count":
          return Array.isArray(args[0]) ? flat(args[0]).filter((value) => value !== null && value !== "").length : truthy(args[0]) ? 1 : 0;
        case "sum":
          return flat(args).reduce<number>((total, value) => total + toNumber(value), 0);
        case "min": {
          const values = flat(args).map(toNumber);
          return values.length ? Math.min(...values) : 0;
        }
        case "max": {
          const values = flat(args).map(toNumber);
          return values.length ? Math.max(...values) : 0;
        }
      }
    }
  }
  return null;
}

/** Valeur numérique d'un résultat de formule, pour l'affichage d'un nombre. */
export function formulaNumber(value: FormulaValue): number {
  return toNumber(value);
}
