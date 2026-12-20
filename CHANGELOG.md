# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and this project adheres to Semantic Versioning.

## [Unreleased]
- Add stdin field segments covering the rest of Claude Code's statusline JSON: `model_with_effort`, `model_id`, `effort`, `thinking`, `fast_mode`, `output_style`, `vim`, `agent`, `session_name`, `session_id`, `version`, `duration`, `api_duration`, `lines`, `exceeds_200k`, `cwd`, `project`, `repo`, `worktree`, `pr`, `spend_limit`, and `prompt_cache`. The default segment order is unchanged.
- Drop Node.js 20 (end of life): `engines` is now `>=22.12.0` and CI tests Node 22 and 24.

## [0.3.0] - 2026-04-23
- Add `br` segment for multi-line statusline output. Consecutive and leading/trailing `br` are collapsed.

## [1.1.0] - 2026-01-24
- Add `--segments` / `-s` CLI option for segment order and visibility.

## [1.0.0] - 2026-01-18
- Initial release.
