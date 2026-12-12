# NoFly

The `nofly` MCP server is available. Use it to check AI agent artifacts before they land:

- Before you write or edit an MCP config, a skill, a slash command, a hook or a rules file (GEMINI.md, AGENTS.md, CLAUDE.md), call `nofly_review_change` with the proposed content and path. Do not write content it blocks; show the user the findings instead.
- When the user asks whether the repo's agent setup is safe, call `nofly_check` on the repo.
- When code loads Hugging Face models, call `nofly_scan_models` on it.

The `/nofly:*` commands cover the longer workflows: `/nofly:check`, `/nofly:vet`, `/nofly:permissions`, `/nofly:pin`, `/nofly:secrets` and `/nofly:protect`.
