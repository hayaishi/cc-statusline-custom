/**
 * Type definitions for Claude Code statusline input.
 *
 * These types represent the JSON payload received via stdin from Claude Code.
 * The schema follows the official Claude Code statusline documentation.
 *
 * @see https://code.claude.com/docs/en/statusline
 */

/**
 * Model information from Claude Code.
 */
export interface ModelInfo {
  readonly id?: string;
  readonly display_name?: string;
}

/**
 * Cost information for the current session.
 */
export interface CostInfo {
  readonly total_cost_usd?: number;
  readonly total_duration_ms?: number;
  readonly total_api_duration_ms?: number;
  readonly total_lines_added?: number;
  readonly total_lines_removed?: number;
}

/**
 * Current token usage counters from the last API call.
 * May be null if no messages have been sent yet.
 */
export interface CurrentUsage {
  readonly input_tokens?: number;
  readonly output_tokens?: number;
  readonly cache_creation_input_tokens?: number;
  readonly cache_read_input_tokens?: number;
}

/**
 * Context window usage information.
 */
export interface ContextWindow {
  readonly total_input_tokens?: number;
  readonly total_output_tokens?: number;
  readonly context_window_size?: number;
  readonly used_percentage?: number;
  readonly remaining_percentage?: number;
  readonly current_usage?: CurrentUsage | null;
}

/**
 * Workspace information.
 */
export interface WorkspaceInfo {
  readonly current_dir?: string;
  readonly project_dir?: string;
  readonly added_dirs?: readonly string[];
  readonly git_worktree?: string;
  readonly repo?: RepoInfo;
}

/**
 * Repository identity parsed from the `origin` remote.
 */
export interface RepoInfo {
  readonly host?: string;
  readonly owner?: string;
  readonly name?: string;
}

/**
 * Output style configuration.
 */
export interface OutputStyle {
  readonly name?: string;
}

/**
 * Single rate-limit window from Claude Code's official statusline data.
 */
export interface RateLimitWindow {
  readonly used_percentage?: number;
  readonly resets_at?: number;
}

/**
 * Rate limit data from Claude Code's official statusline data.
 */
export interface RateLimits {
  readonly five_hour?: RateLimitWindow | null;
  readonly seven_day?: RateLimitWindow | null;
  readonly spend_limit?: SpendLimitWindow | null;
}

/**
 * Spend limit window reported behind a Claude apps gateway.
 * `used_percentage` may exceed 100 once the limit is exceeded.
 */
export interface SpendLimitWindow extends RateLimitWindow {
  readonly used_usd?: number;
  readonly limit_usd?: number;
  readonly period?: string;
}

/**
 * Reasoning effort level for the session.
 */
export interface EffortInfo {
  readonly level?: string;
}

/**
 * Extended thinking state for the session.
 */
export interface ThinkingInfo {
  readonly enabled?: boolean;
}

/**
 * Vim mode state (present only when vim mode is enabled).
 */
export interface VimInfo {
  readonly mode?: string;
}

/**
 * Agent information (present only with --agent or agent settings).
 */
export interface AgentInfo {
  readonly name?: string;
}

/**
 * Open pull request (or GitLab merge request) for the current branch.
 */
export interface PrInfo {
  readonly number?: number;
  readonly url?: string;
  readonly review_state?: string;
  readonly kind?: string;
}

/**
 * Active worktree session information.
 */
export interface WorktreeInfo {
  readonly name?: string;
  readonly path?: string;
  readonly branch?: string;
  readonly original_cwd?: string;
  readonly original_branch?: string;
}

/**
 * Prompt cache statistics for the main conversation.
 */
export interface PromptCacheInfo {
  readonly warm?: boolean;
  readonly caching_observed?: boolean;
  readonly ttl?: string;
  readonly expires_at?: number | null;
  readonly requests?: number;
  readonly misses?: number;
  readonly hit_ratio?: number | null;
}

/**
 * Input payload from Claude Code's statusline feature.
 *
 * This interface represents the JSON structure passed via stdin.
 * All fields are optional to support graceful degradation.
 *
 * Supports both:
 * - Nested schema (official Claude Code format)
 * - Flat schema (backward compatibility)
 */
export interface ClaudeCodeInput {
  // Event metadata
  readonly hook_event_name?: string;
  readonly session_id?: string;
  readonly session_name?: string;
  readonly prompt_id?: string;
  readonly transcript_path?: string;
  readonly cwd?: string;
  readonly version?: string;

  // Nested model info (official format)
  readonly model?: ModelInfo | string;

  // Nested cost info (official format)
  readonly cost?: CostInfo;
  // Flat cost (backward compat)
  readonly cost_usd?: number;

  // Context window info
  readonly context_window?: ContextWindow;
  // Flat current_usage (backward compat)
  readonly current_usage?: CurrentUsage;

  // Workspace info
  readonly workspace?: WorkspaceInfo;

  // Output style
  readonly output_style?: OutputStyle;

  // Rate limit data (official Claude Code statusline field)
  readonly rate_limits?: RateLimits | null;

  // Session state
  readonly exceeds_200k_tokens?: boolean;
  readonly fast_mode?: boolean;
  readonly effort?: EffortInfo;
  readonly thinking?: ThinkingInfo;
  readonly vim?: VimInfo;
  readonly agent?: AgentInfo;
  readonly prompt_cache?: PromptCacheInfo;

  // Git context
  readonly pr?: PrInfo;
  readonly worktree?: WorktreeInfo;

  // Allow additional unknown fields for forward compatibility
  readonly [key: string]: unknown;
}

/**
 * Result of parsing Claude Code input.
 * null indicates parsing failed and fallback should be used.
 */
export type ParseResult = ClaudeCodeInput | null;
