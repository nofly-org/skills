---
description: Audit what coding agents may do in this repo without asking, and tighten it
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(nofly secrets:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(npx -y @nofly/agent@0.3.62 secrets:*), Bash(git ls-files:*), Bash(git check-ignore:*), Bash(git log:*)
---

Follow the harden-agent-permissions skill for this repo. $ARGUMENTS

Report the risky rules first as a table: the rule, what it really allows, the proposed replacement, and why. Then report leaked secrets: file, line and key type, never the value. Then report whether `.claude/settings.local.json` is tracked by git. Make no edits until the user agrees to the proposed changes.
