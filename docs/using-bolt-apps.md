# Using Boltex Apps inside Boltex

This guide explains how to install, approve, launch, navigate, and manage Boltex Apps (`.boltpack` packages) inside the Boltex by Sparcle desktop app (formerly Bolt). If you are building or packing an app, start at [kit/examples/QUICKSTART.md](../kit/examples/QUICKSTART.md) or [AGENTS.md](../AGENTS.md).

## 1. Installing a Boltpack (`.boltpack`)

A `.boltpack` is the main way to install a Boltex App:

1. **Drop it on the launcher or chat window**: drag a `.boltpack` file onto the Boltex launcher or into Boltex chat. (In `0.1.185+` and `1.0+`, you can also open **Settings -> Boltex Apps** and drop it there.)
   - **Never drop a `.boltpack` into Admin settings -> Utilities -> Bundles**: that slot accepts organization-signed enterprise bundles only and replies `"Bundle rejected"`.
2. **Read the review card**: Boltex shows the app's name, declared permissions, safety tier, and signer before installing anything. Personal packs signed by you (`pack --personal`) show that they are self-signed.
3. **Confirm and approve**: click **Install** on Boltex's confirmation dialog, then open **Settings -> Boltex Apps -> Apps on this device** (older `0.1.x` builds: **Settings -> Desktop App -> User Apps**), expand the app row, and click **Review and accept**.
   - Every time you rebuild and reship a pack, Boltex asks you to approve the new files again.
   - `0.1.185+` and `1.0+` enforce `min_bolt_version` at install time so packs using newer features (`tabs`, `graph`, `runtime: live`) clearly report the required version.

For your own simple single-file YAML transforms without scripts, you can also open **Settings -> Boltex Apps** (older builds: **Settings -> Desktop App -> User Apps**, switch Settings to Advanced if hidden), open the User Apps folder, save `<id>.yaml` there, and reload.

## 2. Launching and navigating apps inside Boltex

| App kind | How to launch | What happens |
|---|---|---|
| Dashboard or User App | Type `=<chip>` (example: `=obs`, `=inventory`) | Opens list rows on the left and the dashboard or preview pane on the right |
| Live chat agent (`0.1.186` preview) | Type `/<chip>` (example: `/hermes-live`, `/acp-agent-live`) | Connects chat directly to the configured SSE or ACP stream with no local script |
| Text snippet | Type `;<key>` | Expands saved template text and fills prompt placeholders or clipboard tokens |
| Search prefix | Type `<prefix> query` | Opens the configured search URL |

### Keyboard workflow

- **Filter rows**: keep typing after launching `=<chip>` to narrow visible rows by title and subtitle, or type `<view> <word>` in views-mode apps.
- **Drill down and go back**: press `Enter` or `Right` on a row with navigation to drill into child rows; press `Esc` or `Left` to step back.
- **Move focus between list and right pane**: press `F6` to focus the right pane (tabs, interactive tables, clickable cards, and footer actions), `Shift+F6` to return to the list, and `Esc` to step back (`0.1.185` and newer).
- **Invoke actions**: use footer buttons (such as **Open**, **Copy**, or app-specific actions) with mouse clicks or keyboard selection.
- **Visual capabilities by version**: `heatmap` and `gauge` panes need Bolt `0.1.182` or newer; `graph`, `stack`, and table bars need `0.1.184` or newer; `tabs` and per-row `stack`/`tabs` detail panes need `0.1.185` or newer; `runtime: live` needs `0.1.186` preview dev builds. See [Widgets Reference](widgets.md).

## 3. Credentials and safety boundaries

- **`runtime: live` apps (`0.1.186+`):** remote API tokens stay in **Boltex Vault** via `vault_item_hint` under app-bound grants. They do not run local shell commands or scripts and refuse static `Authorization`, `Cookie`, and `Host` headers. See [Live Apps and Agents](live-apps-and-agents.md).
- **Personal script apps (`--personal`, tier 3):** read API keys from the OS keychain (`bolt-app-<app-id>`) or `~/.config/<app-id>/.env` (owner-readable only). In **Boltex 1.0.0**, `runtime: bridge` apps are confined inside OS sandboxes (macOS Seatbelt, Linux Landlock/seccomp/rlimits, Windows AppContainer/Job Object limits) matching their declared manifest permissions; earlier `0.1.x` builds had no sandbox for personal scripts, so always inspect code before installing.

## 4. Try the 0.1.186 live starters locally in 30 seconds

Start the built-in local demo servers from a clone of `bolt-apps`, pack any starter with `--personal`, drop the `.boltpack` into a `0.1.186` dev build, and launch its chip:

```bash
node demo-servers/start-all.mjs
# in another terminal:
./bolt-apps pack kit/examples/live-pulse-ws --personal
./bolt-apps pack kit/examples/hermes-live --personal
./bolt-apps pack kit/examples/acp-agent-live --personal
```

See [demo-servers/README.md](../demo-servers/README.md) for endpoints and ports.

## 5. Updating and removing apps

- **Updating**: run `./bolt-apps ship <app-folder>` to bump the bundle version automatically (Boltex refuses to replace a pack unless the incoming version is newer) and drop the new `.boltpack` onto Boltex.
- **Removing**: open **Settings -> Boltex Apps -> Apps on this device** (older builds: **Settings -> Desktop App -> User Apps**), use the **Remove** control (on the app's row in 181 and in the expanded panel on newer builds; see the Remove row in [QUICKSTART.md](../kit/examples/QUICKSTART.md#5-troubleshooting)). Never delete installed script files by hand, or stale install records can trigger `owned_by_other` on reinstall.
