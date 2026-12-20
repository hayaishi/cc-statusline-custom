import { describe, it, expect } from 'vitest';
import { asNonEmptyString, asFiniteNumber, asBoolean, asRecord, asDisplayText, asNonNegativeInteger } from './guards.js';

describe('asNonEmptyString', () => {
  it('should return trimmed string when value is a non-empty string', () => {
    expect(asNonEmptyString('  high ')).toBe('high');
  });

  it('should return undefined when value is empty or whitespace', () => {
    expect(asNonEmptyString('')).toBeUndefined();
    expect(asNonEmptyString('   ')).toBeUndefined();
  });

  it('should return undefined when value is not a string', () => {
    expect(asNonEmptyString(1)).toBeUndefined();
    expect(asNonEmptyString(null)).toBeUndefined();
    expect(asNonEmptyString({})).toBeUndefined();
  });
});

describe('asFiniteNumber', () => {
  it('should return number when value is finite', () => {
    expect(asFiniteNumber(0)).toBe(0);
    expect(asFiniteNumber(-1.5)).toBe(-1.5);
  });

  it('should return undefined when value is not finite', () => {
    expect(asFiniteNumber(Number.NaN)).toBeUndefined();
    expect(asFiniteNumber(Number.POSITIVE_INFINITY)).toBeUndefined();
  });

  it('should return undefined when value is not a number', () => {
    expect(asFiniteNumber('1')).toBeUndefined();
    expect(asFiniteNumber(undefined)).toBeUndefined();
  });
});

describe('asBoolean', () => {
  it('should return boolean when value is boolean', () => {
    expect(asBoolean(true)).toBe(true);
    expect(asBoolean(false)).toBe(false);
  });

  it('should return undefined when value is not boolean', () => {
    expect(asBoolean('true')).toBeUndefined();
    expect(asBoolean(1)).toBeUndefined();
  });
});

describe('asRecord', () => {
  it('should return object when value is a plain object', () => {
    const obj = { a: 1 };
    expect(asRecord(obj)).toBe(obj);
  });

  it('should return undefined when value is null, array, or primitive', () => {
    expect(asRecord(null)).toBeUndefined();
    expect(asRecord([])).toBeUndefined();
    expect(asRecord('x')).toBeUndefined();
  });
});

describe('asDisplayText', () => {
  it('should strip ANSI escape sequences and control characters when value contains them', () => {
    expect(asDisplayText('a\u001b[2Jb\u001b]0;title\u0007c\td')).toBe('abcd');
    expect(asDisplayText('x\u009by\u007f')).toBe('xy');
  });

  it('should return undefined when nothing remains after stripping', () => {
    expect(asDisplayText('\u001b[31m\u0007')).toBeUndefined();
  });

  it('should return trimmed text when value is plain', () => {
    expect(asDisplayText(' my-session ')).toBe('my-session');
  });

  it('should return undefined when value is not a string', () => {
    expect(asDisplayText(42)).toBeUndefined();
  });
});

describe('asNonNegativeInteger', () => {
  it('should return value when it is a non-negative integer', () => {
    expect(asNonNegativeInteger(0)).toBe(0);
    expect(asNonNegativeInteger(156)).toBe(156);
  });

  it('should return undefined when value is negative, fractional, or not a number', () => {
    expect(asNonNegativeInteger(-3)).toBeUndefined();
    expect(asNonNegativeInteger(1.5)).toBeUndefined();
    expect(asNonNegativeInteger('2')).toBeUndefined();
  });
});
