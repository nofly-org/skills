---
description: Pin this repo's MCP servers to exact versions that NoFly has checked
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(nofly mcps:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(npx -y @nofly/agent@0.3.62 mcps:*), Bash(npm view:*), Bash(pip index versions:*)
---

Follow the pin-mcp-servers skill for every MCP config in this repo. $ARGUMENTS

Show the planned version for each server and NoFly's verdict on it before you edit anything. After the edits, run `nofly check` on each changed config and show the diff.
