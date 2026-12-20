import { describe, it, expect, afterEach, vi } from 'vitest';
import { buildPromptCacheSegment } from './prompt-cache.js';
import { stripAnsi } from '../utils/colors.js';
import type { RenderOptions } from './formatter.js';
import type { ClaudeCodeInput } from '../types/claude-code.js';

const EMOJI: RenderOptions = { showEmojis: true, showBars: true };
const PLAIN: RenderOptions = { showEmojis: false, showBars: false };

describe('buildPromptCacheSegment', () => {
  it('should render hit ratio and warm state when cache is warm', () => {
    const input: ClaudeCodeInput = { prompt_cache: { warm: true, hit_ratio: 0.914, misses: 0 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 91% warm');
    expect(stripAnsi(buildPromptCacheSegment(input, PLAIN))).toBe('cache: 91% warm');
  });

  it('should append miss count when misses are greater than zero', () => {
    const input: ClaudeCodeInput = { prompt_cache: { warm: false, hit_ratio: 0.5, misses: 2 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 50% cold, 2 misses');
  });

  it('should use singular miss when misses equals one', () => {
    const input: ClaudeCodeInput = { prompt_cache: { warm: true, hit_ratio: 0.8, misses: 1 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 80% warm, 1 miss');
  });

  it('should render state only when hit ratio is null', () => {
    const input: ClaudeCodeInput = { prompt_cache: { warm: false, hit_ratio: null } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ cold');
  });

  it('should render ratio only when warm state is absent', () => {
    const input: ClaudeCodeInput = { prompt_cache: { hit_ratio: 0.25 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 25%');
  });

  it('should return empty string when prompt_cache is absent or has no usable fields', () => {
    expect(buildPromptCacheSegment({}, EMOJI)).toBe('');
    expect(buildPromptCacheSegment({ prompt_cache: {} }, EMOJI)).toBe('');
  });
});

describe('buildPromptCacheSegment expiry', () => {
  const NOW_SEC = 1_800_000_000;

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render cold when warm is true but expires_at has passed', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW_SEC * 1000);
    const input: ClaudeCodeInput = { prompt_cache: { warm: true, hit_ratio: 0.9, expires_at: NOW_SEC - 1 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 90% cold');
  });

  it('should render warm when expires_at is in the future', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW_SEC * 1000);
    const input: ClaudeCodeInput = { prompt_cache: { warm: true, hit_ratio: 0.9, expires_at: NOW_SEC + 60 } };
    expect(stripAnsi(buildPromptCacheSegment(input, EMOJI))).toBe('♻️ 90% warm');
  });
});

describe('buildPromptCacheSegment numeric validation', () => {
  it('should render miss count alone when misses is the only metric', () => {
    expect(stripAnsi(buildPromptCacheSegment({ prompt_cache: { misses: 2 } }, EMOJI))).toBe('♻️ 2 misses');
  });

  it('should ignore hit ratio when it is outside 0 to 1', () => {
    expect(stripAnsi(buildPromptCacheSegment({ prompt_cache: { warm: true, hit_ratio: 1.5 } }, EMOJI))).toBe('♻️ warm');
    expect(buildPromptCacheSegment({ prompt_cache: { hit_ratio: -0.1 } }, EMOJI)).toBe('');
  });

  it('should ignore misses when it is fractional or negative', () => {
    expect(stripAnsi(buildPromptCacheSegment({ prompt_cache: { warm: true, misses: 1.5 } }, EMOJI))).toBe('♻️ warm');
    expect(buildPromptCacheSegment({ prompt_cache: { misses: -2 } }, EMOJI)).toBe('');
  });
});
