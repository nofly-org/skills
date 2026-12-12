---
description: Run NoFly on this repo's AI agent files and fix what it flags
argument-hint: "[--changed | --staged | <path>]"
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(git status:*), Bash(git diff:*), Bash(npm view:*), Bash(pip index versions:*)
---

Run `nofly check $ARGUMENTS --json` from the repo root. Use `npx -y @nofly/agent@0.3.62` in place of `nofly` when `nofly --version` fails. With no arguments it checks every agent file in the repo.

Then follow the check-agent-changes skill:

1. Report BLOCK and FLAG findings grouped by file, with line numbers and NoFly's remediation text.
2. Propose a fix for each one, and apply the edits once the user agrees.
3. Run the check again and report what is left.

If everything is clean, say so in one line and list how many files were checked.
