---
description: Set up NoFly to keep checking agent files and agent actions on this machine
allowed-tools: Read, Bash(nofly --version), Bash(nofly status:*), Bash(nofly doctor:*), Bash(npx -y @nofly/agent@0.3.62 status:*), Bash(npx -y @nofly/agent@0.3.62 doctor:*)
---

Help the user choose how NoFly should keep watch. Explain each option in one or two lines, say what it changes on disk, and run only the ones they pick. Use `npx -y @nofly/agent@0.3.62` in place of `nofly` when `nofly --version` fails. $ARGUMENTS

1. **Pre-commit gate**: `nofly install-precommit`. Adds `.git/hooks/pre-commit`, which runs `nofly check --staged` and refuses a commit that adds a blocked artifact. It never replaces an existing hook.
2. **Runtime firewall for this agent**: `nofly install-hook --agent claude`, or `--agent all` for every supported agent. Adds hooks to the agent's settings so NoFly screens tool calls before they run. `nofly selftest` then proves the hooks are really in the path.
3. **NoFly as an MCP server for other agents**: `nofly mcp install --agent cursor,gemini,windsurf`. This plugin already gives Claude Code the same tools.
4. **Machine posture**: `nofly doctor` reports what is installed and how exposed this machine's agent setup is. It is read-only.

After any change, run `nofly status` and show the result.
