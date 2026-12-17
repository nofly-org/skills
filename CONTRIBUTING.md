# Contributing to NoFly skills

Issues and focused pull requests are welcome. Fork the repository, create a topic branch, and use Node.js 18 or newer (CI uses Node.js 22).

## Repository layout

- `skills/<name>/SKILL.md`: reusable agent instructions. The frontmatter name must match the directory; include a concise description.
- `commands/*.md`: source slash commands for Claude Code, with a description in frontmatter.
- `commands/nofly/*.toml`: generated Gemini CLI commands. Edit the Markdown commands or skills instead of editing these files directly.
- `.claude-plugin/`, `.cursor-plugin/` and `gemini-extension.json`: plugin and extension manifests. The Cursor plugin starts its MCP server from `mcp.json`.
- `scripts/nofly-mcp.mjs`: shared MCP launcher and canonical NoFly version pin.

## Generate and check

After changing a skill or command, regenerate the Gemini commands and check the result:

```sh
node scripts/build.mjs
node scripts/build.mjs --check
```

The check verifies that package pins agree with the launcher, that JSON is valid, and that the Claude plugin, marketplace entry, Cursor plugin and Gemini extension versions agree. It checks skill names and descriptions and command descriptions, and compares generated TOML files with their Markdown and skill sources. It also rejects generated commands without a source. Check mode reports differences without writing files.

## Move the NoFly pin

Run `node scripts/set-version.mjs` with the desired published version in x.y.z format. The script updates the launcher constant and versioned package references throughout the supported text files. Then run the build and check commands above, and review the diff. When the pin changes, the script also raises the patch version of the Claude plugin, the marketplace entry, the Cursor plugin and the Gemini extension, so installed copies pick up the update.

## Try the local plugin

Use a disposable test workspace without private files or credentials. Review the changed instructions and manifests before loading the plugin, and keep the clients' normal permission prompts enabled.

For Claude Code, run the following from the checkout:

```sh
claude --plugin-dir .
```

Confirm the NoFly commands appear in the session and check the test workspace with `/nofly:check`. Restart the session after editing the plugin. See the [Claude Code plugin documentation](https://code.claude.com/docs/en/plugins/create) for local loading.

For Gemini CLI, run these commands from the checkout after regenerating TOML:

```sh
gemini extensions link .
gemini extensions list
```

Start a new Gemini session in the test workspace and try the same read-only check. Confirm the extension is loaded and the command produces a report. Remove the local test extension with `gemini extensions uninstall nofly` when finished; see the [Gemini extension reference](https://geminicli.com/docs/extensions/reference/).

For Cursor, link the checkout into Cursor's local plugins folder and restart Cursor:

```sh
ln -s "$PWD" ~/.cursor/plugins/local/nofly
```

Confirm the NoFly skills and the `nofly` MCP server appear, then ask the agent to check the test workspace with NoFly. Remove the link when finished. Cursor's plugin manifest schema is in [cursor/plugins](https://github.com/cursor/plugins/blob/main/schemas/plugin.schema.json).

## Before opening a pull request

Run the consistency check and the repository's own NoFly check (use the pinned package version listed in the README). These are the two checks in [CI](.github/workflows/ci.yml). Review all generated files, keep the change focused, and describe what you tested in both clients, including any checks you could not run.

Report security issues privately as described in the README.
