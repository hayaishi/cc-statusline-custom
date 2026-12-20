/**
 * Segments for session-level state from Claude Code's statusline stdin:
 * effort, thinking, fast mode, output style, vim, agent, session identity,
 * version, raw model id, durations, line counts, and the 200k flag.
 *
 * Every builder validates its field at runtime and returns '' when the field
 * is absent or malformed, so the segment is omitted rather than misleading.
 */

import pc from 'picocolors';
import type { ClaudeCodeInput } from '../types/claude-code.js';
import { formatLabeledSegment, formatModelWithEffortSegment, type RenderOptions } from './formatter.js';
import { extractModelDisplayName } from './parser.js';
import { asBoolean, asDisplayText, asFiniteNumber, asNonNegativeInteger, asRecord } from '../utils/guards.js';
import { formatDuration } from '../utils/format.js';

const SESSION_ID_DISPLAY_LENGTH = 8;

/** Reads a string field from a nested object field of the input. */
function nestedString(input: ClaudeCodeInput, key: string, field: string): string | undefined {
  return asDisplayText(asRecord(input[key])?.[field]);
}

/** Reads a number field from the nested cost object. */
function costNumber(input: ClaudeCodeInput, field: string): number | undefined {
  return asFiniteNumber(asRecord(input.cost)?.[field]);
}

/** Returns the validated effort level, or undefined when absent. */
export function extractEffortLevel(input: ClaudeCodeInput): string | undefined {
  return nestedString(input, 'effort', 'level');
}

function labeledOrEmpty(
  value: string | undefined,
  emoji: string,
  label: string,
  options: RenderOptions
): string {
  return value === undefined ? '' : formatLabeledSegment(emoji, label, value, options);
}

export function buildModelWithEffortSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return formatModelWithEffortSegment(extractModelDisplayName(input), extractEffortLevel(input), options);
}

export function buildEffortSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(extractEffortLevel(input), '💡', 'effort', options);
}

export function buildThinkingSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const enabled = asBoolean(asRecord(input.thinking)?.enabled);
  if (enabled === undefined) return '';
  return formatLabeledSegment('💭', 'thinking', enabled ? 'on' : 'off', options);
}

export function buildFastModeSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  if (asBoolean(input.fast_mode) !== true) return '';
  return formatLabeledSegment('⚡', '', 'fast', options);
}

export function buildOutputStyleSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(nestedString(input, 'output_style', 'name'), '🎨', 'style', options);
}

export function buildVimSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(nestedString(input, 'vim', 'mode'), '⌨️', 'vim', options);
}

export function buildAgentSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(nestedString(input, 'agent', 'name'), '🕵️', 'agent', options);
}

export function buildSessionNameSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(asDisplayText(input.session_name), '🏷️', 'session', options);
}

export function buildSessionIdSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const id = asDisplayText(input.session_id)?.slice(0, SESSION_ID_DISPLAY_LENGTH);
  return labeledOrEmpty(id, '🆔', 'id', options);
}

export function buildVersionSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(asDisplayText(input.version), '🔖', 'cc', options);
}

export function buildModelIdSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return labeledOrEmpty(nestedString(input, 'model', 'id'), '🤖', '', options);
}

function buildMsDurationSegment(
  ms: number | undefined,
  emoji: string,
  label: string,
  options: RenderOptions
): string {
  if (ms === undefined || ms < 0) return '';
  const seconds = ms / 1000;
  const formatted = seconds < 60 ? `${String(Math.floor(seconds))}s` : formatDuration(seconds);
  return formatLabeledSegment(emoji, label, formatted, options);
}

export function buildDurationSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return buildMsDurationSegment(costNumber(input, 'total_duration_ms'), '⏱️', 'time', options);
}

export function buildApiDurationSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  return buildMsDurationSegment(costNumber(input, 'total_api_duration_ms'), '📡', 'api', options);
}

export function buildLinesSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const cost = asRecord(input.cost);
  const added = asNonNegativeInteger(cost?.total_lines_added);
  const removed = asNonNegativeInteger(cost?.total_lines_removed);
  if (added === undefined && removed === undefined) return '';
  const value = `${pc.green(`+${String(added ?? 0)}`)} ${pc.red(`-${String(removed ?? 0)}`)}`;
  return formatLabeledSegment('✏️', 'lines', value, options);
}

export function buildExceeds200kSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  if (asBoolean(input.exceeds_200k_tokens) !== true) return '';
  return formatLabeledSegment('⚠️', '', pc.yellow('>200k'), options);
}

