/**
 * Segments for workspace and git context from Claude Code's statusline stdin:
 * current/project directory, repository identity, worktree, and open PR/MR.
 */

import { posix } from 'node:path';
import pc from 'picocolors';
import type { ClaudeCodeInput } from '../types/claude-code.js';
import { formatLabeledSegment, type RenderOptions } from './formatter.js';
import { asDisplayText, asFiniteNumber, asRecord } from '../utils/guards.js';
import { dim } from '../utils/colors.js';

/**
 * Returns the last path component, ignoring trailing slashes.
 * The root directory is returned as "/".
 */
function baseName(dir: string): string {
  const name = posix.basename(dir);
  return name === '' ? '/' : name;
}

function workspaceField(input: ClaudeCodeInput, field: string): unknown {
  return asRecord(input.workspace)?.[field];
}

export function buildCwdSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const dir = asDisplayText(workspaceField(input, 'current_dir')) ?? asDisplayText(input.cwd);
  if (dir === undefined) return '';
  return formatLabeledSegment('📁', 'dir', baseName(dir), options);
}

export function buildProjectSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const dir = asDisplayText(workspaceField(input, 'project_dir'));
  if (dir === undefined) return '';
  return formatLabeledSegment('🏠', 'project', baseName(dir), options);
}

export function buildRepoSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const repo = asRecord(workspaceField(input, 'repo'));
  const name = asDisplayText(repo?.name);
  if (name === undefined) return '';
  const owner = asDisplayText(repo?.owner);
  const value = owner === undefined ? name : `${owner}/${name}`;
  return formatLabeledSegment('📚', 'repo', value, options);
}

export function buildWorktreeSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const worktree = asRecord(input.worktree);
  const name = asDisplayText(worktree?.name) ?? asDisplayText(workspaceField(input, 'git_worktree'));
  if (name === undefined) return '';
  const branch = asDisplayText(worktree?.branch);
  const value = branch === undefined ? name : `${name} (${branch})`;
  return formatLabeledSegment('🌳', 'wt', value, options);
}

const REVIEW_STATE_COLORS: Readonly<Record<string, (text: string) => string>> = {
  approved: pc.green,
  changes_requested: pc.red,
  pending: pc.yellow,
  draft: dim,
};

function formatReviewState(state: string): string {
  const color = REVIEW_STATE_COLORS[state] ?? ((text: string): string => text);
  return color(state.replaceAll('_', ' '));
}

export function buildPrSegment(input: ClaudeCodeInput, options: RenderOptions): string {
  const pr = asRecord(input.pr);
  const num = asFiniteNumber(pr?.number);
  if (num === undefined || !Number.isInteger(num) || num <= 0) return '';

  const sigil = asDisplayText(pr?.kind) === 'mr' ? '!' : '#';
  const state = asDisplayText(pr?.review_state);
  const value = state === undefined
    ? `${sigil}${String(num)}`
    : `${sigil}${String(num)} ${formatReviewState(state)}`;
  return formatLabeledSegment('🔀', 'pr', value, options);
}
