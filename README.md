# cc-statusline-custom

A customizable statusline command for Claude Code.
It reads JSON from stdin and outputs model, cost, subscription usage, context, and optional plugin segments — on one line or multiple lines.

## Install

```bash
git clone https://github.com/hayaishi/cc-statusline-custom.git
cd cc-statusline-custom
npm install
npm install -g .
```

Then add this to your `settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "cc-statusline-custom --segments=model,cost,ctx",
    "padding": 0
  }
}
```

Example output:

```text
🤖 Opus | 💰 $0.23 | 🧠 31,616 [█░░░░░░░] (16%)
```

### Update

```bash
cd cc-statusline-custom
git pull
npm install
npm install -g .
```

## Common Examples

- Basic: `--segments=model,cost,ctx`
- No emojis: `--segments=model,cost,ctx --no-emojis`
- No bars: `--segments=model,cost,ctx --no-bars`
- No emojis + no bars: `--segments=model,cost,ctx --no-emojis --no-bars`
- Load your plugin file: `--config=your.plugins.yml --segments=model,:git_branch,cost,ctx`

## Configuration (CLI options + environment variables)

Resolution order: **CLI > ENV > default**.

### CLI options

| Option | Description |
| --- | --- |
| `--segments <csv>` / `-s <csv>` | Segment order and visibility (last flag wins). |
| `--config <path>` / `-c <path>` | Path to plugin config YAML file. |
| `--no-emojis` | Disable emojis in output. |
| `--no-bars` | Disable progress bars in output. |
| `--debug` | Enable debug mode. See `docs/debug-logging.md`. |
| `--disable-bg-update` | Disable background cache updates. |
| `--update-cache` | Update plugin cache and print the result. |
| `--auto` | Internal flag for background updates (usually not needed manually). |

### Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `CCSTATUSLINE_SEGMENTS` | Segment order/visibility (CSV). | Uses built-in default |
| `CCSTATUSLINE_NO_EMOJIS` | `true`/`1` disables emojis. | `false` |
| `CCSTATUSLINE_NO_BARS` | `true`/`1` disables bars. | `false` |
| `CCSTATUSLINE_DEBUG` | `true`/`1` enables debug mode. | `false` |
| `CCSTATUSLINE_CACHE_DIR` | Cache directory path. | `~/.cache/cc-statusline-custom` |
| `CCSTATUSLINE_PLUGIN_CONFIG` | Path to plugin config YAML file. | (none) |
| `CCSTATUSLINE_PLUGIN_CACHE_TTL` | Plugin cache TTL in seconds. | `60` |
| `CCSTATUSLINE_CONTEXT_LOW_THRESHOLD` | Context low threshold percentage. | `50` |
| `CCSTATUSLINE_CONTEXT_MEDIUM_THRESHOLD` | Context medium threshold percentage. | `80` |

### Built-in segments

| Canonical ID | Aliases | Example output |
| --- | --- | --- |
| `model` | - | `🤖 Opus` |
| `cost_session` | `cost`, `cost_usd`, `cost_sess`, `sess` | `💰 $0.23` |
| `subscription_usage` | `usage`, `subscription`, `sub`, `sub_usage` | `⌛️ 55% [████░░░░] (~3:45pm)` |
| `subscription_usage_all` | `sub_all`, `usage_all` | `⌛️ 55% [████░░░░] (~3:45pm) 🌙 20% [██░░] (~10:45pm, Feb 1)` |
| `context` | `ctx` | `🧠 31,616 [█░░░░░░░] (16%)` |
| `br` | - | *(line break — starts a new line in the statusline)* |

#### Stdin field segments

These segments each render one field group of Claude Code's [statusline stdin JSON](https://code.claude.com/docs/en/statusline). They have no aliases and are not in the default order. With `--no-emojis`, the emoji is replaced by the text label shown in parentheses.

| Canonical ID | Source field(s) | Example output |
| --- | --- | --- |
| `model_with_effort` | `model.display_name`, `effort.level` | `🤖 Opus (high)` (`Opus (high)`); `🤖 Opus` when effort is absent |
| `model_id` | `model.id` | `🤖 claude-opus-5-5` |
| `effort` | `effort.level` | `💡 high` (`effort: high`) |
| `thinking` | `thinking.enabled` | `💭 on` / `💭 off` (`thinking: on`) |
| `fast_mode` | `fast_mode` | `⚡ fast` (`fast`); shown only when enabled |
| `output_style` | `output_style.name` | `🎨 default` (`style: default`) |
| `vim` | `vim.mode` | `⌨️ NORMAL` (`vim: NORMAL`) |
| `agent` | `agent.name` | `🕵️ security-reviewer` (`agent: …`) |
| `session_name` | `session_name` | `🏷️ my-session` (`session: …`) |
| `session_id` | `session_id` (first 8 chars) | `🆔 abc12345` (`id: …`) |
| `version` | `version` | `🔖 2.1.90` (`cc: 2.1.90`) |
| `duration` | `cost.total_duration_ms` | `⏱️ 1h 5m` (`time: …`) |
| `api_duration` | `cost.total_api_duration_ms` | `📡 12m` (`api: …`) |
| `lines` | `cost.total_lines_added`, `cost.total_lines_removed` | `✏️ +156 -23` (`lines: …`) |
| `exceeds_200k` | `exceeds_200k_tokens` | `⚠️ >200k` (`>200k`); shown only when true |
| `cwd` | `workspace.current_dir` (falls back to `cwd`), basename | `📁 my-app` (`dir: …`) |
| `project` | `workspace.project_dir`, basename | `🏠 my-app` (`project: …`) |
| `repo` | `workspace.repo.owner`, `workspace.repo.name` | `📚 anthropics/claude-code` (`repo: …`) |
| `worktree` | `worktree.name` (falls back to `workspace.git_worktree`), `worktree.branch` | `🌳 my-feature (worktree-my-feature)` (`wt: …`) |
| `pr` | `pr.number`, `pr.kind`, `pr.review_state` | `🔀 #1234 approved` (`pr: …`); GitLab MRs use `!1234` |
| `spend_limit` | `rate_limits.spend_limit.*` | `💳 63% [█████░░░] $314.12/$500.00 (~12am, Mar 1)` (`spend: …`) |
| `prompt_cache` | `prompt_cache.hit_ratio`, `.warm`, `.misses` | `♻️ 91% warm, 2 misses` (`cache: …`) |

Claude Code omits many of these fields outside their context (for example, `effort` on models without effort support, or `pr` when the branch has no open PR). A segment whose field is absent is silently omitted. When you use `vim`, set `"hideVimModeIndicator": true` in `statusLine` to avoid showing the mode twice.

`transcript_path`, `prompt_id`, and `workspace.added_dirs` have no segment.

`subscription_usage` and `subscription_usage_all` render from the `rate_limits` field in Claude Code's stdin JSON. They return an empty string when the field is absent (segment is silently omitted).

Use `br` to split the statusline across multiple lines:

```
--segments model,cost_session,br,context
```

Output:
```
🤖 Opus | 💰 $0.23
🧠 31,616 [█░░░░░░░] (16%)
```

Consecutive `br` segments and leading/trailing `br` are collapsed automatically.

Unknown segment tokens are ignored.

## Plugin support (advanced)

Plugins add custom shell-command segments (for example `:git_branch`, `:node_version`, `:cpu`).

Load your plugin file explicitly with the `--config` option:

```json
{
  "statusLine": {
    "type": "command",
    "command": "cc-statusline-custom --config=your.plugins.yml --segments=model,:git_branch,cost_session,context",
    "padding": 0
  }
}
```

Note: Bundled presets are loaded by default when `--config` is omitted.

For full plugin setup, fields, cache behavior, and troubleshooting, see:

- [Plugin Usage Guide](docs/plugin-usage-guide.md)
- [Plugin Development Guide](docs/plugin-development-guide.md)

## Development

```bash
npm i
git config core.hooksPath .githooks
npm run check
```

## License

MIT. See `LICENSE`.
