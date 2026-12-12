---
name: check-agent-changes
description: Run NoFly on changed AI agent files before a commit or pull request, then fix what it flags. Covers MCP configs, skills, slash commands, subagents, hooks, and rules files such as CLAUDE.md, AGENTS.md, .cursor/rules and copilot-instructions.md. Use when the user is about to commit or open a PR and the diff touches agent configuration, or asks whether the repo's agent setup is safe.
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly check:*), Bash(npx -y @nofly/agent@0.3.62 check:*), Bash(git status:*), Bash(git diff:*), Bash(npm view:*), Bash(pip index versions:*)
---

# Check agent changes

Call NoFly as `nofly` when `nofly --version` works. Otherwise use `npx -y @nofly/agent@0.3.62` in its place.

## Run it

Pick the scope that matches the request:

- `nofly check --staged`: only staged files. Use it right before a commit.
- `nofly check --changed`: everything changed against HEAD.
- `nofly check`: every agent file in the repo.

Add `--json` when you need to read the results field by field. Each entry in `results` has `path`, `decision` (ALLOW, FLAG or BLOCK) and `findings`. Each finding has `severity`, `title`, `line` and `remediationText`. Exit code 0 means clean and 1 means something is blocked.

## Fix what it flags

Show the user the BLOCK and FLAG findings first, grouped by file. Propose the fix, and make the edit once they agree.

- **Unpinned package in an MCP server.** Pin it to an exact version. Get the current version with `npm view <package> version` or `pip index versions <package>`, then run the check again to confirm that version has no advisory.
- **Known-malicious package.** Remove the server. Tell the user to check every machine that started it: rotate the credentials it could reach and look for persistence.
- **Package that shipped malicious releases.** Pin to a version released before or after the bad window, and confirm with the check.
- **Deprecated server.** Switch to the maintained replacement named in the deprecation notice.
- **Pipe-to-shell installer** (a downloaded script piped into a shell). Replace it with a package-manager install at a pinned version, or a download that verifies a published checksum.
- **Secret in a config or rules file.** Replace it with an environment-variable reference. Tell the user to rotate the key: removing it from the file does not remove it from git history.
- **Over-broad tool grant** (`Bash` with no pattern, or a wildcard interpreter). Narrow it to the commands the task needs. The `harden-agent-permissions` skill covers this.

Run the check again after the edits. Stop when it is clean, or when every remaining flag has a stated reason the user accepts.

## Keep it on

If the user wants this on every commit, offer `nofly install-precommit`. It adds a git pre-commit hook that runs `nofly check --staged` and never replaces an existing hook. Ask before running it, because it writes to `.git/hooks`.
