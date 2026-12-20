import { describe, it, expect } from 'vitest';
import {
  buildEffortSegment,
  buildThinkingSegment,
  buildFastModeSegment,
  buildOutputStyleSegment,
  buildVimSegment,
  buildAgentSegment,
  buildSessionNameSegment,
  buildSessionIdSegment,
  buildVersionSegment,
  buildModelIdSegment,
  buildDurationSegment,
  buildApiDurationSegment,
  buildLinesSegment,
  buildExceeds200kSegment,
  buildModelWithEffortSegment,
} from './session-segments.js';
import { stripAnsi } from '../utils/colors.js';
import type { RenderOptions } from './formatter.js';
import type { ClaudeCodeInput } from '../types/claude-code.js';

const EMOJI: RenderOptions = { showEmojis: true, showBars: true };
const PLAIN: RenderOptions = { showEmojis: false, showBars: false };

/** Builds input from arbitrary JSON to exercise runtime validation. */
function raw(value: Record<string, unknown>): ClaudeCodeInput {
  return value as ClaudeCodeInput;
}

describe('buildEffortSegment', () => {
  it('should render effort level with bulb emoji when effort is present', () => {
    expect(buildEffortSegment({ effort: { level: 'high' } }, EMOJI)).toBe('💡 high');
  });

  it('should render text label when emojis are disabled', () => {
    expect(buildEffortSegment({ effort: { level: 'xhigh' } }, PLAIN)).toBe('effort: xhigh');
  });

  it('should return empty string when effort is absent or invalid', () => {
    expect(buildEffortSegment({}, EMOJI)).toBe('');
    expect(buildEffortSegment(raw({ effort: { level: 3 } }), EMOJI)).toBe('');
    expect(buildEffortSegment(raw({ effort: 'high' }), EMOJI)).toBe('');
  });
});

describe('buildThinkingSegment', () => {
  it('should render on when thinking is enabled', () => {
    expect(buildThinkingSegment({ thinking: { enabled: true } }, EMOJI)).toBe('💭 on');
  });

  it('should render off with text label when thinking is disabled and emojis are off', () => {
    expect(buildThinkingSegment({ thinking: { enabled: false } }, PLAIN)).toBe('thinking: off');
  });

  it('should return empty string when thinking is absent or invalid', () => {
    expect(buildThinkingSegment({}, EMOJI)).toBe('');
    expect(buildThinkingSegment(raw({ thinking: { enabled: 'yes' } }), EMOJI)).toBe('');
  });
});

describe('buildFastModeSegment', () => {
  it('should render fast indicator when fast mode is enabled', () => {
    expect(buildFastModeSegment({ fast_mode: true }, EMOJI)).toBe('⚡ fast');
    expect(buildFastModeSegment({ fast_mode: true }, PLAIN)).toBe('fast');
  });

  it('should return empty string when fast mode is disabled or absent', () => {
    expect(buildFastModeSegment({ fast_mode: false }, EMOJI)).toBe('');
    expect(buildFastModeSegment({}, EMOJI)).toBe('');
    expect(buildFastModeSegment(raw({ fast_mode: 'true' }), EMOJI)).toBe('');
  });
});

describe('buildOutputStyleSegment', () => {
  it('should render output style name when present', () => {
    expect(buildOutputStyleSegment({ output_style: { name: 'Explanatory' } }, EMOJI)).toBe('🎨 Explanatory');
    expect(buildOutputStyleSegment({ output_style: { name: 'default' } }, PLAIN)).toBe('style: default');
  });

  it('should return empty string when output style is absent', () => {
    expect(buildOutputStyleSegment({}, EMOJI)).toBe('');
  });
});

describe('buildVimSegment', () => {
  it('should render vim mode when vim mode is enabled', () => {
    expect(buildVimSegment({ vim: { mode: 'NORMAL' } }, EMOJI)).toBe('⌨️ NORMAL');
    expect(buildVimSegment({ vim: { mode: 'VISUAL LINE' } }, PLAIN)).toBe('vim: VISUAL LINE');
  });

  it('should return empty string when vim is absent', () => {
    expect(buildVimSegment({}, EMOJI)).toBe('');
  });
});

describe('buildAgentSegment', () => {
  it('should render agent name when agent is present', () => {
    expect(buildAgentSegment({ agent: { name: 'security-reviewer' } }, EMOJI)).toBe('🕵️ security-reviewer');
    expect(buildAgentSegment({ agent: { name: 'security-reviewer' } }, PLAIN)).toBe('agent: security-reviewer');
  });

  it('should return empty string when agent is absent', () => {
    expect(buildAgentSegment({}, EMOJI)).toBe('');
  });
});

describe('buildSessionNameSegment', () => {
  it('should render session name when present', () => {
    expect(buildSessionNameSegment({ session_name: 'my-session' }, EMOJI)).toBe('🏷️ my-session');
    expect(buildSessionNameSegment({ session_name: 'my-session' }, PLAIN)).toBe('session: my-session');
  });

  it('should return empty string when session name is absent or blank', () => {
    expect(buildSessionNameSegment({}, EMOJI)).toBe('');
    expect(buildSessionNameSegment({ session_name: '  ' }, EMOJI)).toBe('');
  });
});

describe('buildSessionIdSegment', () => {
  it('should render first 8 characters of session id when present', () => {
    const input = { session_id: '550e8400-e29b-41d4-a716-446655440000' };
    expect(buildSessionIdSegment(input, EMOJI)).toBe('🆔 550e8400');
    expect(buildSessionIdSegment(input, PLAIN)).toBe('id: 550e8400');
  });

  it('should return empty string when session id is absent', () => {
    expect(buildSessionIdSegment({}, EMOJI)).toBe('');
  });
});

describe('buildVersionSegment', () => {
  it('should render Claude Code version when present', () => {
    expect(buildVersionSegment({ version: '2.1.90' }, EMOJI)).toBe('🔖 2.1.90');
    expect(buildVersionSegment({ version: '2.1.90' }, PLAIN)).toBe('cc: 2.1.90');
  });

  it('should return empty string when version is absent', () => {
    expect(buildVersionSegment({}, EMOJI)).toBe('');
  });
});

describe('buildModelIdSegment', () => {
  it('should render raw model id when nested model id is present', () => {
    const input = { model: { id: 'claude-opus-5-5', display_name: 'Opus' } };
    expect(buildModelIdSegment(input, EMOJI)).toBe('🤖 claude-opus-5-5');
    expect(buildModelIdSegment(input, PLAIN)).toBe('claude-opus-5-5');
  });

  it('should return empty string when model id is absent', () => {
    expect(buildModelIdSegment({ model: { display_name: 'Opus' } }, EMOJI)).toBe('');
    expect(buildModelIdSegment({ model: 'claude-opus' }, EMOJI)).toBe('');
  });
});

describe('buildDurationSegment', () => {
  it('should render session wall-clock duration when present', () => {
    expect(buildDurationSegment({ cost: { total_duration_ms: 3_900_000 } }, EMOJI)).toBe('⏱️ 1h 5m');
    expect(buildDurationSegment({ cost: { total_duration_ms: 45_000 } }, PLAIN)).toBe('time: 45s');
  });

  it('should return empty string when duration is absent or negative', () => {
    expect(buildDurationSegment({}, EMOJI)).toBe('');
    expect(buildDurationSegment({ cost: { total_duration_ms: -1 } }, EMOJI)).toBe('');
  });
});

describe('buildApiDurationSegment', () => {
  it('should render API wait duration when present', () => {
    expect(buildApiDurationSegment({ cost: { total_api_duration_ms: 720_000 } }, EMOJI)).toBe('📡 12m');
    expect(buildApiDurationSegment({ cost: { total_api_duration_ms: 720_000 } }, PLAIN)).toBe('api: 12m');
  });

  it('should return empty string when API duration is absent', () => {
    expect(buildApiDurationSegment({ cost: {} }, EMOJI)).toBe('');
  });
});

describe('buildLinesSegment', () => {
  it('should render added and removed lines when both are present', () => {
    const input = { cost: { total_lines_added: 156, total_lines_removed: 23 } };
    expect(stripAnsi(buildLinesSegment(input, EMOJI))).toBe('✏️ +156 -23');
    expect(stripAnsi(buildLinesSegment(input, PLAIN))).toBe('lines: +156 -23');
  });

  it('should treat a missing counter as zero when only one is present', () => {
    expect(stripAnsi(buildLinesSegment({ cost: { total_lines_added: 5 } }, EMOJI))).toBe('✏️ +5 -0');
  });

  it('should return empty string when both counters are absent', () => {
    expect(buildLinesSegment({}, EMOJI)).toBe('');
    expect(buildLinesSegment({ cost: {} }, EMOJI)).toBe('');
  });
});

describe('buildExceeds200kSegment', () => {
  it('should render warning when total tokens exceed 200k', () => {
    expect(stripAnsi(buildExceeds200kSegment({ exceeds_200k_tokens: true }, EMOJI))).toBe('⚠️ >200k');
    expect(stripAnsi(buildExceeds200kSegment({ exceeds_200k_tokens: true }, PLAIN))).toBe('>200k');
  });

  it('should return empty string when not exceeded or absent', () => {
    expect(buildExceeds200kSegment({ exceeds_200k_tokens: false }, EMOJI)).toBe('');
    expect(buildExceeds200kSegment({}, EMOJI)).toBe('');
  });
});

describe('sub-minute durations', () => {
  it('should render seconds when duration is under one minute', () => {
    expect(buildApiDurationSegment({ cost: { total_api_duration_ms: 2_300 } }, EMOJI)).toBe('📡 2s');
    expect(buildDurationSegment({ cost: { total_duration_ms: 0 } }, EMOJI)).toBe('⏱️ 0s');
  });

  it('should render minutes when duration is exactly one minute', () => {
    expect(buildDurationSegment({ cost: { total_duration_ms: 60_000 } }, EMOJI)).toBe('⏱️ 1m');
  });
});

describe('display text sanitization', () => {
  it('should strip terminal escape sequences when session name contains them', () => {
    expect(buildSessionNameSegment({ session_name: 'evil\u001b]0;pwned\u0007name' }, EMOJI)).toBe('🏷️ evilname');
  });

  it('should strip control characters when agent name contains them', () => {
    expect(buildAgentSegment({ agent: { name: 'rev\u001b[2Jiewer' } }, PLAIN)).toBe('agent: reviewer');
  });
});

describe('buildModelWithEffortSegment', () => {
  it('should render model family with effort level when both are present', () => {
    const input = { model: { display_name: 'Opus' }, effort: { level: 'high' } };
    expect(buildModelWithEffortSegment(input, EMOJI)).toBe('🤖 Opus (high)');
    expect(buildModelWithEffortSegment(input, PLAIN)).toBe('Opus (high)');
  });

  it('should render model only when effort is absent', () => {
    expect(buildModelWithEffortSegment({ model: { display_name: 'Opus' } }, EMOJI)).toBe('🤖 Opus');
  });

  it('should return empty string when model is absent', () => {
    expect(buildModelWithEffortSegment({ effort: { level: 'high' } }, EMOJI)).toBe('');
  });
});

describe('buildLinesSegment numeric validation', () => {
  it('should treat a negative or fractional counter as absent when stdin is malformed', () => {
    expect(stripAnsi(buildLinesSegment({ cost: { total_lines_added: 4, total_lines_removed: -3 } }, EMOJI))).toBe('✏️ +4 -0');
    expect(buildLinesSegment({ cost: { total_lines_added: -1, total_lines_removed: 1.5 } }, EMOJI)).toBe('');
  });
});
