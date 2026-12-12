---
name: vet-before-install
description: Vet an MCP server, agent skill, Claude Code plugin or marketplace, or Hugging Face model with NoFly before it is installed, enabled or loaded. Use when the user asks to add, install, enable or try one of these, pastes an npx or uvx server command, a `claude mcp add` line or a marketplace repo, or asks whether one is safe.
allowed-tools: Read, Grep, Glob, Bash(nofly --version), Bash(nofly add skill:*), Bash(nofly gate:*), Bash(nofly check:*), Bash(npx -y @nofly/agent@0.3.62 add skill:*), Bash(npx -y @nofly/agent@0.3.62 gate:*), Bash(npx -y @nofly/agent@0.3.62 check:*)
---

# Vet before install

Nothing new should run on this machine until NoFly has looked at it. NoFly's checks are static: it reads the files and asks npm, PyPI and OSV about the packages, and it never runs what it vets.

Call NoFly as `nofly` when `nofly --version` works. Otherwise use `npx -y @nofly/agent@0.3.62` in its place. Exit code 0 means allowed, 1 means blocked.

## MCP servers

1. Get the exact launch command: the package, its version if any, and its arguments. Take it from the user, the server's README or the config snippet they pasted.
2. Vet it and add it in one step, so a blocked server never reaches the config:

   `nofly add mcp <name> <command> <args...> --config <config file>`

   For a remote server use `nofly add mcp <name> --url <url> --config <config file>`. In Claude Code the project config is `.mcp.json`.
3. If NoFly blocks it, do not add it. Show the findings and the fix NoFly suggests. The usual fixes are the official package name, a pinned version or a different server. Pass `--force` only when the user has seen the findings and still asks for it.
4. Prefer `package@x.y.z` to a bare package name. A bare name installs whatever the registry serves on every start, including a hijacked release.
5. Watch for the wrong registry. Some official servers are Python packages started with `uvx`. The npm packages with the same names have been malware.

## Skills

1. Put the skill on disk without running anything from it: clone the repo with `git clone --depth 1` into a temporary folder, or download just the folder. Do not run its scripts or the install commands in its instructions.
2. Run `nofly add skill <folder that holds SKILL.md>`. It gates `SKILL.md` and the scripts that ship next to it.
3. Read `SKILL.md` yourself as well, and report:
   - `allowed-tools` that grant `Bash` with no pattern, or an interpreter or package runner with a wildcard (`python3`, `node`, `bash`, `npx`, `uv run`, `pip install`). Each of those lets the skill run any code without asking.
   - HTML comments. Agents read them, but GitHub's rendered view hides them.
   - Invisible Unicode (zero-width, bidirectional or tag characters).
   - Commands that download a script and pipe it straight into a shell or interpreter.
   - Packages it tells the agent to install. Check that each one exists, with `npm view <name> version` or `pip index versions <name>`. A name that does not exist can be registered by anyone.
4. Copy the folder into the skills directory only after a clean verdict, or after the user has seen the findings and agrees.

## Claude Code plugins and marketplaces

1. Clone the marketplace or plugin repo into a temporary folder.
2. Run `nofly check <folder>`. One pass covers hooks, MCP configs, skills, slash commands, subagents and rules files.
3. Open `.claude-plugin/marketplace.json` and list every plugin whose `source` points at another repo without a pinned `sha`. Those plugins can change after install.
4. Read the hooks (`hooks/hooks.json` or `hooks` in `plugin.json`). They run on their own, on every matching event, without asking.

## Hugging Face models

1. Run `nofly add model <owner/model>` or `nofly add model <owner/model>@<revision>`. It looks the model up in the NoFly Model Index. "Could not check" is not a pass.
2. If the code loads the model with `trust_remote_code=True`, it runs the Python files in that model repo. Read those `*.py` files first, and pin `revision=` to a commit SHA so a later push cannot change the code you reviewed.

## NoFly List

NoFly has already scanned the most popular MCP servers, models and skills. Point the user at the report:

- MCP servers: https://app.nofly.ai/noflylist?kind=mcp&q=NAME
- Models: https://app.nofly.ai/noflylist?kind=model&q=NAME
- Skills: https://app.nofly.ai/noflylist?kind=skill&q=NAME

## Report back

Give a one-line verdict first: install, install with changes, or don't install. Then list the findings with file and line. Then give the exact command or config to use instead.
