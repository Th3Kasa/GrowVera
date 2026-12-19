/**
 * Store filters as data, so the same query runs on Airtable (as a
 * filterByFormula string) and on D1 (as parameterised SQL). Conditions in a
 * list are ANDed. docs/hosting/d1-plan.md section 2.
 *
 * The Airtable output is byte-for-byte the formulas the code sent before the
 * store existed (scripts/d1-test.ts pins them), so the Airtable backend's
 * behaviour does not change.
 */
import { escapeFormulaValue } from "./airtable";

export type Cond =
  | { op: "eq"; field: string; value: string | number | boolean }
  | { op: "eqCi"; field: string; value: string }
  | { op: "oneOf"; field: string; values: string[] }
  | { op: "isEmpty"; field: string }
  | { op: "notEmpty"; field: string }
  | { op: "withinHours"; field: string; hours: number; style: "diff" | "after" }
  | { op: "gt" | "lt"; field: string; value: string | number };

export type Where = Cond[];

export const eq = (field: string, value: string | number | boolean): Cond => ({ op: "eq", field, value });
/** Case-insensitive match; the value is lower-cased and trimmed. */
export const eqCi = (field: string, value: string): Cond => ({ op: "eqCi", field, value: value.toLowerCase().trim() });
export const oneOf = (field: string, values: string[]): Cond => ({ op: "oneOf", field, values });
export const isEmpty = (field: string): Cond => ({ op: "isEmpty", field });
export const notEmpty = (field: string): Cond => ({ op: "notEmpty", field });
/** The date-time in `field` is less than `hours` old. `style` only picks the Airtable spelling. */
export const withinHours = (field: string, hours: number, style: "diff" | "after" = "diff"): Cond => ({ op: "withinHours", field, hours, style });
/** `field` is greater than `value` (ISO date-times compare correctly as text). An empty field never matches. */
export const gt = (field: string, value: string | number): Cond => ({ op: "gt", field, value });
/** `field` is less than `value`. An empty field never matches. */
export const lt = (field: string, value: string | number): Cond => ({ op: "lt", field, value });

function formulaValue(v: string | number | boolean): string {
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") return String(v);
  return `'${escapeFormulaValue(v)}'`;
}

function condFormula(c: Cond): string {
  switch (c.op) {
    case "eq":
      return `{${c.field}} = ${formulaValue(c.value)}`;
    case "eqCi":
      return `LOWER({${c.field}}) = '${escapeFormulaValue(c.value)}'`;
    case "oneOf":
      return `OR(${c.values.map((v) => `{${c.field}} = '${escapeFormulaValue(v)}'`).join(",")})`;
    case "isEmpty":
      return `{${c.field}} = ''`;
    case "notEmpty":
      return `{${c.field}} != ''`;
    case "withinHours":
      return c.style === "after" && c.hours % 24 === 0
        ? `IS_AFTER({${c.field}}, DATEADD(NOW(), -${c.hours / 24}, 'days'))`
        : `DATETIME_DIFF(NOW(), DATETIME_PARSE({${c.field}}), 'hours') < ${c.hours}`;
    case "gt":
      return `{${c.field}} > ${formulaValue(c.value)}`;
    case "lt":
      return `{${c.field}} < ${formulaValue(c.value)}`;
  }
}

/** Airtable filterByFormula, or undefined for "no filter". */
export function toFormula(where: Where | undefined): string | undefined {
  if (!where || where.length === 0) return undefined;
  if (where.length === 1) return condFormula(where[0]);
  return `AND(${where.map(condFormula).join(", ")})`;
}

/** SQL for one table: `column(field)` returns the SQL expression for a field (a column or JSON in `extra`). */
export function toSql(where: Where | undefined, column: (field: string) => string, now: Date = new Date()): { sql: string; params: unknown[] } {
  if (!where || where.length === 0) return { sql: "", params: [] };
  const parts: string[] = [];
  const params: unknown[] = [];
  for (const c of where) {
    const col = column(c.field);
    switch (c.op) {
      case "eq":
        parts.push(`${col} = ?`);
        params.push(typeof c.value === "boolean" ? (c.value ? 1 : 0) : c.value);
        break;
      case "eqCi":
        parts.push(`lower(${col}) = ?`);
        params.push(c.value);
        break;
      case "oneOf":
        if (c.values.length === 0) parts.push("0");
        else {
          parts.push(`${col} IN (${c.values.map(() => "?").join(", ")})`);
          params.push(...c.values);
        }
        break;
      case "isEmpty":
        parts.push(`(${col} IS NULL OR ${col} = '')`);
        break;
      case "notEmpty":
        parts.push(`(${col} IS NOT NULL AND ${col} != '')`);
        break;
      case "withinHours":
        parts.push(`${col} > ?`);
        params.push(new Date(now.getTime() - c.hours * 3600_000).toISOString());
        break;
      case "gt":
      case "lt":
        parts.push(`${col} ${c.op === "gt" ? ">" : "<"} ?`);
        params.push(c.value);
        break;
    }
  }
  return { sql: ` WHERE ${parts.join(" AND ")}`, params };
}
