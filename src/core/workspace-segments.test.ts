import { describe, it, expect } from 'vitest';
import {
  buildCwdSegment,
  buildProjectSegment,
  buildRepoSegment,
  buildWorktreeSegment,
  buildPrSegment,
} from './workspace-segments.js';
import { stripAnsi } from '../utils/colors.js';
import type { RenderOptions } from './formatter.js';
import type { ClaudeCodeInput } from '../types/claude-code.js';

const EMOJI: RenderOptions = { showEmojis: true, showBars: true };
const PLAIN: RenderOptions = { showEmojis: false, showBars: false };

function raw(value: Record<string, unknown>): ClaudeCodeInput {
  return value as ClaudeCodeInput;
}

describe('buildCwdSegment', () => {
  it('should render basename of workspace.current_dir when present', () => {
    const input = { workspace: { current_dir: '/home/u/src/app' }, cwd: '/other' };
    expect(buildCwdSegment(input, EMOJI)).toBe('📁 app');
    expect(buildCwdSegment(input, PLAIN)).toBe('dir: app');
  });

  it('should fall back to cwd when workspace.current_dir is absent', () => {
    expect(buildCwdSegment({ cwd: '/home/u/src/app/' }, EMOJI)).toBe('📁 app');
  });

  it('should render root path as-is when directory is root', () => {
    expect(buildCwdSegment({ cwd: '/' }, EMOJI)).toBe('📁 /');
  });

  it('should return empty string when no directory is present', () => {
    expect(buildCwdSegment({}, EMOJI)).toBe('');
  });
});

describe('buildProjectSegment', () => {
  it('should render basename of workspace.project_dir when present', () => {
    const input = { workspace: { project_dir: '/home/u/src/app' } };
    expect(buildProjectSegment(input, EMOJI)).toBe('🏠 app');
    expect(buildProjectSegment(input, PLAIN)).toBe('project: app');
  });

  it('should return empty string when project_dir is absent', () => {
    expect(buildProjectSegment({ workspace: {} }, EMOJI)).toBe('');
  });
});

describe('buildRepoSegment', () => {
  it('should render owner/name when repo identity is present', () => {
    const input = { workspace: { repo: { host: 'github.com', owner: 'anthropics', name: 'claude-code' } } };
    expect(buildRepoSegment(input, EMOJI)).toBe('📚 anthropics/claude-code');
    expect(buildRepoSegment(input, PLAIN)).toBe('repo: anthropics/claude-code');
  });

  it('should render name only when owner is absent', () => {
    expect(buildRepoSegment({ workspace: { repo: { name: 'claude-code' } } }, EMOJI)).toBe('📚 claude-code');
  });

  it('should return empty string when repo is absent or has no name', () => {
    expect(buildRepoSegment({}, EMOJI)).toBe('');
    expect(buildRepoSegment({ workspace: { repo: { owner: 'x' } } }, EMOJI)).toBe('');
  });
});

describe('buildWorktreeSegment', () => {
  it('should render worktree name and branch when session worktree is present', () => {
    const input = { worktree: { name: 'my-feature', branch: 'worktree-my-feature' } };
    expect(buildWorktreeSegment(input, EMOJI)).toBe('🌳 my-feature (worktree-my-feature)');
    expect(buildWorktreeSegment(input, PLAIN)).toBe('wt: my-feature (worktree-my-feature)');
  });

  it('should render name only when branch is absent', () => {
    expect(buildWorktreeSegment({ worktree: { name: 'hook-wt' } }, EMOJI)).toBe('🌳 hook-wt');
  });

  it('should fall back to workspace.git_worktree when session worktree is absent', () => {
    expect(buildWorktreeSegment({ workspace: { git_worktree: 'feature-xyz' } }, EMOJI)).toBe('🌳 feature-xyz');
  });

  it('should return empty string when no worktree is present', () => {
    expect(buildWorktreeSegment({}, EMOJI)).toBe('');
  });
});

describe('buildPrSegment', () => {
  it('should render GitHub PR number and review state when present', () => {
    const input = { pr: { number: 1234, url: 'https://x', review_state: 'approved' } };
    expect(stripAnsi(buildPrSegment(input, EMOJI))).toBe('🔀 #1234 approved');
    expect(stripAnsi(buildPrSegment(input, PLAIN))).toBe('pr: #1234 approved');
  });

  it('should use ! prefix when PR is a GitLab merge request', () => {
    const input = { pr: { number: 7, kind: 'mr', review_state: 'pending' } };
    expect(stripAnsi(buildPrSegment(input, EMOJI))).toBe('🔀 !7 pending');
  });

  it('should render changes_requested state with spaces when present', () => {
    const input = { pr: { number: 1, review_state: 'changes_requested' } };
    expect(stripAnsi(buildPrSegment(input, EMOJI))).toBe('🔀 #1 changes requested');
  });

  it('should render number only when review state is absent', () => {
    expect(stripAnsi(buildPrSegment({ pr: { number: 42 } }, EMOJI))).toBe('🔀 #42');
  });

  it('should return empty string when pr is absent or number is invalid', () => {
    expect(buildPrSegment({}, EMOJI)).toBe('');
    expect(buildPrSegment(raw({ pr: { number: '12' } }), EMOJI)).toBe('');
    expect(buildPrSegment({ pr: { number: 0 } }, EMOJI)).toBe('');
  });
});

describe('workspace display text sanitization', () => {
  it('should strip escape sequences when repo and worktree names contain them', () => {
    expect(buildRepoSegment({ workspace: { repo: { owner: 'o\u001b[2J', name: 'r' } } }, EMOJI)).toBe('📚 o/r');
    expect(buildWorktreeSegment({ worktree: { name: 'w\u0007t' } }, EMOJI)).toBe('🌳 wt');
  });

  it('should strip escape sequences when directory name contains them', () => {
    expect(buildCwdSegment({ cwd: '/tmp/a\u001b[31mb' }, EMOJI)).toBe('📁 ab');
  });
});
