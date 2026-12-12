---
description: Vet an MCP server, skill, plugin or model with NoFly before installing it
argument-hint: "<mcp command | skill path or repo URL | plugin or marketplace repo | owner/model>"
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly add skill:*), Bash(nofly gate:*), Bash(nofly check:*), Bash(npx -y @nofly/agent@0.3.62 add skill:*), Bash(npx -y @nofly/agent@0.3.62 gate:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(git clone --depth 1:*)
---

Vet this before anything from it is installed or run: $ARGUMENTS

Work out what it is: an MCP server command or URL, a skill, a Claude Code plugin or marketplace, or a Hugging Face model. Then follow the vet-before-install skill for that kind. Clone remote repos into a temporary folder with `git clone --depth 1`, and never run anything from them.

Answer with a one-line verdict (install, install with changes, or don't install), then the findings, then the exact command or config to use. Do not add or install it yourself unless the user asks you to after seeing the verdict.
