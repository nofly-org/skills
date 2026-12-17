# NoFly skills for coding agents

Skills, slash commands and an MCP server that bring the open-source [NoFly CLI](https://github.com/nofly-org/agent) into Claude Code, Gemini CLI, Codex, GitHub Copilot and other agents.

They help your agent do four things:

- **Vet before installing.** Check an MCP server, skill, plugin, marketplace or Hugging Face model before it is added, enabled or loaded.
- **Check agent changes.** Run NoFly on changed MCP configs, skills, commands, subagents, hooks and rules files before a commit or pull request, and fix what it flags.
- **Tighten permissions.** Find rules such as `Bash(python3:*)` that let an agent run any code without asking, and replace them with narrow ones.
- **Pin MCP servers.** Replace `npx -y some-server` with an exact version that NoFly has checked.

All checks run on your machine. You don't need an account or an API key.

## Install

**Claude Code**

```
/plugin marketplace add nofly-org/skills
/plugin install nofly@nofly
```

**Gemini CLI**

```
gemini extensions install https://github.com/nofly-org/skills
```

**Cursor**

The repo is also a Cursor plugin, with the skills and the MCP server. To load it before it is listed in the Cursor Marketplace, clone it into Cursor's local plugins folder and restart Cursor:

```
git clone https://github.com/nofly-org/skills ~/.cursor/plugins/local/nofly
```

The slash commands are not part of the Cursor plugin yet, because they use Claude Code's argument and tool syntax. Ask the agent to use a skill instead, for example "vet this MCP server with NoFly".

**Codex, GitHub Copilot and other agents that read Agent Skills**

```
npx skills add nofly-org/skills
```

This installs into the current project. Add `-g` to install for every project. You can also copy the folders under [`skills/`](skills) into the folder your agent reads skills from, such as `~/.codex/skills/` or `.github/skills/`.

Requires Node.js 18 or newer. The skills use `nofly` if it is installed (`npm i -g @nofly/agent`), and `npx -y @nofly/agent@0.3.62` if it is not.

## What's inside

### Skills

| Skill | Your agent uses it when |
| --- | --- |
| [vet-before-install](skills/vet-before-install/SKILL.md) | You ask to add an MCP server, skill, plugin, marketplace or model, or ask whether one is safe |
| [check-agent-changes](skills/check-agent-changes/SKILL.md) | A commit or pull request touches agent files, or you ask whether the repo's agent setup is safe |
| [harden-agent-permissions](skills/harden-agent-permissions/SKILL.md) | You ask to review what agents may do without asking, or a rule is broader than the task needs |
| [pin-mcp-servers](skills/pin-mcp-servers/SKILL.md) | MCP servers start through npx, uvx, bunx or pnpm dlx without an exact version |

### Commands

These work in Claude Code and Gemini CLI.

| Command | What it does |
| --- | --- |
| `/nofly:check [--changed \| --staged \| path]` | Checks the repo's agent files and fixes what NoFly flags |
| `/nofly:vet <thing>` | Vets an MCP server command, a skill folder or repo, a plugin or marketplace repo, or a Hugging Face model id |
| `/nofly:permissions` | Audits Claude Code, Codex, Gemini CLI, Cursor, VS Code and opencode permission settings, and proposes narrow rules |
| `/nofly:pin` | Pins MCP servers to exact, checked versions |
| `/nofly:secrets` | Finds API keys and tokens in the repo and its git history, and plans the rotation |
| `/nofly:protect` | Sets up NoFly to keep checking agent files and agent actions on this machine |

### MCP server

The Claude Code plugin, the Cursor plugin and the Gemini extension also start `nofly mcp serve`, so the agent can call NoFly in the middle of a task:

| Tool | What it does |
| --- | --- |
| `nofly_review_change` | Reviews file content before the agent writes it, and returns ALLOW, FLAG or BLOCK with line numbers |
| `nofly_check` | Checks every agent file under a path |
| `nofly_rules` | Lists what NoFly will refuse in this workspace |
| `nofly_review_plan` | Looks for attack paths in a plan before the agent builds it |
| `nofly_scan_models` | Finds the models the code loads. Looking them up in the NoFly Model Index needs a NoFly key |
| `nofly_fix`, `nofly_explain` | AI fixes and explanations. These need a NoFly key |

The tools that need a NoFly key work once you connect a [NoFly org](https://www.nofly.ai/?utm_source=github&utm_medium=readme&utm_campaign=skills&utm_content=key) with `nofly init`.

## What leaves your machine

- Package lookups go to the npm registry, PyPI and [OSV](https://osv.dev), to catch known-malicious, deprecated and vulnerable packages.
- `/nofly:vet` clones a skill or plugin repo from GitHub with `git clone --depth 1` so it can be checked.
- Nothing goes to NoFly unless you set a NoFly key.

The skills and commands pre-approve only commands that read and report: NoFly checks, read-only `git` commands, `git clone --depth 1` for `/nofly:vet`, and registry lookups. File edits and anything that changes your agent config, such as `nofly add mcp`, go through your agent's normal approval prompt.

## NoFly List

Before you vet something by hand, look it up on the [NoFly List](https://app.nofly.ai/noflylist?utm_source=github&utm_medium=readme&utm_campaign=skills&utm_content=noflylist). It has security results for popular MCP servers, models and skills:

- MCP servers: `https://app.nofly.ai/noflylist?kind=mcp&q=<name>`
- Models: `https://app.nofly.ai/noflylist?kind=model&q=<owner/name>`
- Skills: `https://app.nofly.ai/noflylist?kind=skill&q=<name>`

## Why these four

We searched public GitHub for MCP configs and found servers that run packages which shipped malware, servers that start whatever version npm serves that day, and API keys committed next to them. The write-up, data and scripts are in [nofly-org/mcp-config-study](https://github.com/nofly-org/mcp-config-study). A second study, [nofly-org/agent-config-study](https://github.com/nofly-org/agent-config-study), found that nearly half of the personal Claude Code approval lists people commit let the agent run any code, and that 45.9% of skills that pre-approve tools pre-approve the whole shell. These skills turn the fixes from both studies into steps your agent can follow.

## Versions

Every skill, command and the MCP launcher pin the same NoFly release, so the plugin behaves the same on every machine. When npm serves a newer `@nofly/agent`, a weekly workflow pushes a branch with the new pin and opens an issue that links to it. To move the pin by hand:

```
node scripts/set-version.mjs 0.3.53
node scripts/build.mjs
```

`set-version.mjs` also raises the plugin's patch version in every manifest, so installed copies update. `build.mjs` regenerates the Gemini commands from the Claude commands and skills. `node scripts/build.mjs --check` fails if the pins, manifests or generated files disagree. CI runs it on every pull request.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository layout, version updates and local testing. Please run `node scripts/build.mjs --check` and `npx -y @nofly/agent@0.3.62 check .` before you open one.

Report security issues privately through [GitHub security advisories](https://github.com/nofly-org/skills/security/advisories/new) or to hello@nofly.ai.

## License

[Apache-2.0](LICENSE)
