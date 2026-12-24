# @ng-elemental/mcp

MCP server for [NgElemental](https://ng-elemental.co.in), Angular components you copy into your project as source. It lets coding agents search, inspect and install the real components and icons through `@ng-elemental/cli`, instead of writing their own markup.

[Docs](https://ng-elemental.co.in/docs) · [Repo](https://github.com/AtulFalle/ng-elemental) · [Glama listing](https://glama.ai/mcp/servers/AtulFalle/ng-elemental)

## Configure

```sh
npx @ng-elemental/mcp init --client cursor
```

Supported clients: `cursor`, `claude`, `vscode`, `codex`.

Or add this to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ng-elemental": {
      "command": "npx",
      "args": ["-y", "@ng-elemental/mcp"]
    }
  }
}
```

This sits beside Angular CLI MCP (`npx @angular/cli mcp`). Use Angular MCP for workspace and builds; use NgElemental MCP for El* widgets.

## Tools

- `get_guidelines` — design rules and page-integration playbook
- `search_components` — find widgets by name or intent
- `list_components` — catalog dump
- `get_component` — metadata, usage, and wire-in checklist
- `install_components` — get CLI commands for the user to run (does NOT copy files automatically)
- `get_component_source` — full source code (TS, HTML, SCSS) to understand the component API
- `get_component_examples` — Storybook stories showing real usage patterns
- `search_icons` — find icons by name or meaning ("bin" finds trash), with the const to import
- `init_project` — create `elemental.json` and theme tokens

Also exposes resource `ng-elemental://guidelines`.

## Hosted endpoint

The HTTP endpoint at `https://ng-elemental.co.in/mcp` is deployed with the website on every `master` commit. Pull requests get a preview of the same `/mcp` route.

Configure clients with the HTTP URL instead of the local `npx` command:

```sh
npx @ng-elemental/mcp init --client cursor --url https://ng-elemental.co.in/mcp
```

Or add manually to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "ng-elemental": {
      "url": "https://ng-elemental.co.in/mcp"
    }
  }
}
```

The hosted catalog follows `master`, so it can list components the published CLI does not have yet. Every catalog answer (`search_components`, `list_components`, `get_component`, `install_components`) ends with the catalog version. The hosted server compares it with the `latest` `@ng-elemental/cli` on npm, checked once an hour. Components the published CLI does not have get `"published": false`, and the answer warns that `npx @ng-elemental/cli add <name>` fails for them until the next release. The npm package (`npx @ng-elemental/mcp`) does not go online for this. It answers with its own version.

## License

[MIT](https://github.com/AtulFalle/ng-elemental/blob/master/LICENSE)
