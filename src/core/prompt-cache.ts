/**
 * Prompt cache segment from Claude Code's `prompt_cache` stdin field.
 * Output: "♻️ 91% warm, 2 misses"
 */

import pc from 'picocolors';
import type { ClaudeCodeInput } from '../types/claude-code.js';
import { formatLabeledSegment, type RenderOptions } from './formatter.js';
import { asBoolean, asFiniteNumber, asRecord } from '../utils/guards.js';

export function buildPromptCacheSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const cache = asRecord(input.prompt_cache);
  if (cache === undefined) return '';

  const ratio = asFiniteNumber(cache.hit_ratio);
  const expiresAt = asFiniteNumber(cache.expires_at);
  const expired = expiresAt !== undefined && expiresAt * 1000 <= Date.now();
  // `warm` reflects the last stdin event; the TTL may have elapsed since then.
  const reportedWarm = asBoolean(cache.warm);
  const warm = reportedWarm === true && expired ? false : reportedWarm;
  const misses = asFiniteNumber(cache.misses);

  const parts: string[] = [];
  if (ratio !== undefined) {
    const pct = Math.round(Math.max(0, Math.min(1, ratio)) * 100);
    parts.push(`${String(pct)}%`);
  }
  if (warm !== undefined) {
    parts.push(warm ? pc.green('warm') : pc.yellow('cold'));
  }
  if (parts.length === 0) return '';

  let value = parts.join(' ');
  if (misses !== undefined && misses > 0) {
    value += `, ${String(misses)} ${misses === 1 ? 'miss' : 'misses'}`;
  }
  return formatLabeledSegment('♻️', 'cache', value, options);
}
