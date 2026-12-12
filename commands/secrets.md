---
description: Find API keys and tokens in this repo and its git history, then plan the rotation
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly secrets:*), Bash(npx -y @nofly/agent@0.3.62 secrets:*), Bash(git ls-files:*), Bash(git log:*)
---

Run `nofly secrets . --history $ARGUMENTS`. Use `npx -y @nofly/agent@0.3.62` in place of `nofly` when `nofly --version` fails.

Never print a secret value, not even partly. For each finding, give the file, the line or commit, and the kind of key.

Then give the user a rotation plan, ordered by impact. For each key: which provider page to rotate it on, which environment variable or secret store should hold the new one, and which file should reference it instead. Point out keys in agent files: `.claude/settings.local.json` keeps the exact commands the user approved, keys included, and it is often committed by mistake. Rotation comes first. Rewriting git history is optional and only helps after the key has been rotated.
