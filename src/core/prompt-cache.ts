/**
 * Prompt cache segment from Claude Code's `prompt_cache` stdin field.
 * Output: "♻️ 91% warm, 2 misses"
 */

import pc from 'picocolors';
import type { ClaudeCodeInput } from '../types/claude-code.js';
import { formatLabeledSegment, type RenderOptions } from './formatter.js';
import { asBoolean, asFiniteNumber, asNonNegativeInteger, asRecord } from '../utils/guards.js';

export function buildPromptCacheSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const cache = asRecord(input.prompt_cache);
  if (cache === undefined) return '';

  const rawRatio = asFiniteNumber(cache.hit_ratio);
  const ratio = rawRatio !== undefined && rawRatio >= 0 && rawRatio <= 1 ? rawRatio : undefined;
  const expiresAt = asFiniteNumber(cache.expires_at);
  const expired = expiresAt !== undefined && expiresAt * 1000 <= Date.now();
  // `warm` reflects the last stdin event; the TTL may have elapsed since then.
  const reportedWarm = asBoolean(cache.warm);
  const warm = reportedWarm === true && expired ? false : reportedWarm;
  const misses = asNonNegativeInteger(cache.misses);

  const parts: string[] = [];
  if (ratio !== undefined) {
    parts.push(`${String(Math.round(ratio * 100))}%`);
  }
  if (warm !== undefined) {
    parts.push(warm ? pc.green('warm') : pc.yellow('cold'));
  }
  const missText = misses !== undefined && misses > 0
    ? `${String(misses)} ${misses === 1 ? 'miss' : 'misses'}`
    : undefined;

  if (parts.length === 0 && missText === undefined) return '';

  const value = [parts.join(' '), missText].filter(part => part !== undefined && part !== '').join(', ');
  return formatLabeledSegment('♻️', 'cache', value, options);
}
