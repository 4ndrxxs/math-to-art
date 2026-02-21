import { parse, compile, evaluate } from 'mathjs';

/**
 * Wraps math.js to parse formulas, extract variables, and compile
 * efficient evaluators for real-time rendering.
 */

// Common math functions to NOT treat as variables
const BUILTIN_FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
  'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'sqrt', 'cbrt', 'abs', 'sign', 'floor', 'ceil', 'round',
  'exp', 'log', 'log2', 'log10', 'pow', 'mod',
  'min', 'max', 'pi', 'e', 'phi', 'tau', 'i',
]);

/**
 * Extract free variables from a math.js expression string.
 * Returns an array of variable names (excluding built-in functions).
 */
export function extractVariables(expr) {
  try {
    const node = parse(expr);
    const vars = new Set();
    node.traverse((node) => {
      if (node.isSymbolNode && !BUILTIN_FUNCTIONS.has(node.name)) {
        vars.add(node.name);
      }
    });
    return [...vars];
  } catch {
    return [];
  }
}

/**
 * Compile a formula string into a fast evaluator function.
 * Returns { evaluate: (scope) => number, error: string|null }
 */
export function compileFormula(expr) {
  try {
    const compiled = compile(expr);
    return {
      evaluate: (scope) => compiled.evaluate(scope),
      error: null,
    };
  } catch (err) {
    return {
      evaluate: () => 0,
      error: err.message,
    };
  }
}

/**
 * Validate a formula string. Returns error message or null if valid.
 */
export function validateFormula(expr) {
  if (!expr || !expr.trim()) return null; // empty is ok
  try {
    parse(expr);
    return null;
  } catch (err) {
    return err.message;
  }
}

/**
 * Convert a formula string to LaTeX for KaTeX rendering.
 */
export function toLatex(expr) {
  if (!expr || !expr.trim()) return '';
  try {
    const node = parse(expr);
    return node.toTex({ parenthesis: 'auto' });
  } catch {
    return expr;
  }
}
