---
name: harden-agent-permissions
description: Audit and tighten what coding agents may do without asking. Covers Claude Code permissions in .claude/settings.json and settings.local.json, Codex approval and sandbox settings, VS Code and Copilot auto-approve, Gemini CLI, Cursor CLI and opencode. Use when the user asks to review or tighten agent permissions or set up a repo for agents, or when a rule looks broader than the task needs.
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(nofly secrets:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(npx -y @nofly/agent@0.3.62 secrets:*), Bash(git ls-files:*), Bash(git check-ignore:*), Bash(git log:*)
---

# Harden agent permissions

Call NoFly as `nofly` when `nofly --version` works. Otherwise use `npx -y @nofly/agent@0.3.62` in its place.

## 1. Find the files

Look in the repo for these files, and in the user's home directory if they ask for it:

| Agent | File | What to read |
|---|---|---|
| Claude Code | `.claude/settings.json`, `.claude/settings.local.json` | `permissions.allow`, `permissions.defaultMode`, `hooks`, `env`, `enableAllProjectMcpServers` |
| Codex | `.codex/config.toml`, `~/.codex/config.toml` | `approval_policy`, `sandbox_mode`, `[sandbox_workspace_write] network_access`, profiles |
| VS Code / Copilot | `.vscode/settings.json` | `chat.tools.global.autoApprove`, `chat.tools.autoApprove`, `chat.tools.terminal.autoApprove`, `chat.tools.edits.autoApprove` |
| Gemini CLI | `.gemini/settings.json` | `autoAccept`, approval mode, allowed tools |
| Cursor CLI | `.cursor/cli.json` | `permissions.allow` |
| opencode | `opencode.json` | `permission` |

Run `git ls-files .claude/settings.local.json` too. If the file is tracked, that is a finding by itself (see step 3).

## 2. Flag the rules that grant more than they say

- **Any code, without asking.** Watch for `Bash` with no pattern and `Bash(*)`. Also watch for an interpreter or runner followed by a wildcard: `python`, `python3`, `node`, `bash`, `sh`, `zsh`, `pwsh`, `powershell`, `cmd`, `npx`, `bunx`, `uv run`, `npm exec`, `pip install`, `docker run`, `xargs`, `timeout`, `env`, `sudo`, `source`. `Bash(python3:*)` allows `python3 -c` with any program in it. The same goes for `Shell(...)` rules in Cursor and auto-approved terminal patterns such as `/.*/` in VS Code.
- **No prompts at all.** Claude Code `defaultMode: "bypassPermissions"`. Codex `approval_policy = "never"`, especially together with `sandbox_mode = "danger-full-access"`. VS Code `chat.tools.global.autoApprove: true`. Gemini `autoAccept` or yolo mode.
- **The agent can rewrite its own rules.** An edit auto-approve that covers every file (`**`) also covers `.vscode/settings.json` and `.claude/settings.json`. Prompt injection has used exactly that path to switch auto-approve on.
- **Network and publishing.** Wildcard `curl` or `wget`, `WebFetch` with no domain, `git push`, package publish commands, and cloud or database CLIs with any arguments (`aws`, `gcloud`, `az`, `kubectl`, `gh`, `psql`).
- **Servers approved in bulk.** `enableAllProjectMcpServers: true` approves every server in `.mcp.json`, including ones added in a later commit.
- **Hooks.** Every hook command runs on its own, on every matching event. Note what each one runs and where it sends data.

## 3. Check for leaked secrets

Claude Code saves the exact command you approve. A command like `curl -H "Authorization: Bearer <key>"` ends up in `permissions.allow` with the key inside it. `.claude/settings.local.json` is meant to stay out of git, but when it is committed, Claude Code applies it to everyone who opens the repo and anyone can read its contents.

1. Run `nofly secrets . --history`. It scans the working tree and past commits. Never print a secret value back to the user. Give the file, the line and the type of key.
2. Each key that turns up has to be rotated at its provider. Deleting it from the file does not help, because the key stays in git history.
3. If `.claude/settings.local.json` is tracked, add it to `.gitignore` and untrack it with `git rm --cached .claude/settings.local.json`. Ask before doing either.

## 4. Propose the narrow version

Show a table with four columns: the current rule, what it really allows, the proposed replacement, and why. Base each replacement on the commands the project actually uses: its test, build, lint and format scripts.

- Replace interpreter wildcards with the scripts the project runs, for example `Bash(npm run test:*)`, `Bash(pytest:*)` or `Bash(ruff check:*)`.
- Add `deny` rules for secrets: `Read(./.env)`, `Read(./.env.*)`, `Read(~/.ssh/**)`, `Read(~/.aws/**)`.
- Keep `bypassPermissions`, `approval_policy = "never"` and global auto-approve for throwaway sandboxes, such as a devcontainer with no credentials, and note that in the project README.

Edit the files only after the user agrees. Then run `nofly check` to confirm that nothing in the edited files is flagged.
