---
name: pin-mcp-servers
description: Pin every MCP server that an agent config starts through npx, uvx, bunx or pnpm dlx to an exact version that NoFly has checked. Use when the user asks to pin or lock MCP servers or make the agent setup reproducible, or when NoFly reports a server that auto-installs an unpinned package.
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(nofly mcps:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(npx -y @nofly/agent@0.3.62 mcps:*), Bash(npm view:*), Bash(pip index versions:*)
---

# Pin MCP servers

Call NoFly as `nofly` when `nofly --version` works. Otherwise use `npx -y @nofly/agent@0.3.62` in its place.

An unpinned `npx -y some-server` installs whatever the registry serves each time the agent starts. That is how a hijacked release reaches every machine within hours. Pinning stops that, but it also stops automatic fixes, so pin, then update on purpose.

## Steps

1. Find the configs:
   - Claude Code: `.mcp.json`
   - Cursor: `.cursor/mcp.json`
   - VS Code: `.vscode/mcp.json`, which lists servers under `servers`
   - Gemini CLI: `.gemini/settings.json`
   - Codex: `.codex/config.toml`, under `[mcp_servers.*]`

   `nofly mcps . --no-machine` lists every server it finds in the repo.
2. For each server started through a package runner with no exact version, get the current version:
   - npm: `npm view <package> version`
   - PyPI: `pip index versions <package>`
3. Rewrite the argument to the exact version:
   - npx, bunx and pnpm dlx: `<package>@<version>`
   - uvx: `<package>@<version>`, or `--from <package>==<version> <command>` when the command name differs from the package name
   - Leave `-y` and the server's own arguments as they are.
4. Run `nofly check <config file>`. If the version you picked has an advisory or a malicious-release record, pick the newest version without one and check again.
5. Show the user the diff. Tell them to update these versions on purpose from now on, because Dependabot and Renovate do not read MCP configs.

## Don't

- Don't use version ranges (`^1.2.0`, `~1.2`) or tags such as `latest`. A range still pulls new releases.
- Don't change a server's package name while pinning. If NoFly says the name itself is wrong, for example an npm look-alike of a Python server, tell the user and fix that separately.
