/**
 * Runtime type guards for untrusted stdin values.
 *
 * Each helper returns `undefined` when the value does not have the expected
 * shape, so callers can omit a segment instead of rendering garbage.
 */

/**
 * Returns the trimmed string, or undefined when the value is not a non-empty string.
 */
export function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

/**
 * Returns the number, or undefined when the value is not a finite number.
 */
export function asFiniteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

/**
 * Returns the boolean, or undefined when the value is not a boolean.
 */
export function asBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

/**
 * Returns the value as a record, or undefined when it is not a plain object.
 */
export function asRecord(value: unknown): Readonly<Record<string, unknown>> | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined;
  return value as Readonly<Record<string, unknown>>;
}

/* eslint-disable no-control-regex -- these patterns exist to remove control characters */
const ANSI_CSI_PATTERN = /\u001b\[[0-?]*[ -/]*[@-~]/g;
const ANSI_OSC_PATTERN = /\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)?/g;
const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f-\u009f]/g;
/* eslint-enable no-control-regex */

/**
 * Returns text that is safe to print in a terminal: ANSI escape sequences and
 * C0/C1 control characters are removed, then the result is trimmed.
 * Returns undefined when the value is not a string or nothing printable remains.
 */
export function asDisplayText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const stripped = value
    .replace(ANSI_OSC_PATTERN, '')
    .replace(ANSI_CSI_PATTERN, '')
    .replace(CONTROL_CHAR_PATTERN, '');
  return asNonEmptyString(stripped);
}

/**
 * Returns the number, or undefined when the value is not a non-negative integer.
 */
export function asNonNegativeInteger(value: unknown): number | undefined {
  const num = asFiniteNumber(value);
  return num !== undefined && Number.isInteger(num) && num >= 0 ? num : undefined;
}
