# Stealth Mode (Valenced)

Hides evidence that Discord is running under Valenced while keeping all plugins active.

- Hides the **Valenced** settings section / plugin browser when stealth is enabled.
- Keeps plugins running in the background.
- Toggle is a **secret hyperlink** placed at the bottom of the **Accessibility** settings page.
- Launcher icon change is **not** reliably possible from a pure JavaScript plugin (see below).

> **Warning**  
> Client modifications violate Discord’s Terms of Service. Use at your own risk.  
> Always keep a recovery path (Valenced Recovery Mode or the secret toggle).

## Requirements

- Valenced installed on Android ([installation guide](https://valenced.app/docs/installation))
- For the cleanest “stock” look: prefer the **rooted / Xposed** install method so the launcher icon is already the official Discord icon.

## Installation

1. Build the plugin (see Development below) or download a release ZIP.
2. In Discord → **Settings → Valenced → Plugins** → gear icon → **Install from file**.
3. Enable the plugin.
4. Open **Settings → Accessibility**. The secret link lives at the very bottom (initially may be subtle / near-invisible until you style it).

Once stealth is on, the Valenced section should disappear. Use the same secret link to turn it off again.

## Development

This repository follows the Valenced single-plugin layout. You can also drop the `plugins/stealth-mode` folder into the official [plugin template](https://github.com/Valenced/valenced-plugin-template) monorepo.

```bash
# Clone
git clone https://github.com/girlboss01345/stealth-mode.git
cd stealth-mode

# If you are using the official template tooling:
# (recommended) copy plugins/stealth-mode into a valenced-plugin-template clone
# and run the template’s build commands.

# Or use the Valenced plugin CLI once installed
```

### Finding the real modules (required)

The current source contains **placeholders**. You must use **Valenced DevTools** to locate the exact modules:

1. Enable Developer Mode in Valenced.
2. Connect DevTools.
3. Search for modules related to:
   - Settings sections / list renderer (`VALENCED`, `settingsSections`, etc.)
   - Accessibility settings screen
4. Update the filters and patch targets in `plugins/stealth-mode/js/index.tsx`.

Until those targets are correct, the hide-settings and secret-link features will not fully activate (the plugin will still load safely).

## Launcher icon

Changing the home-screen icon to the official blue Discord icon requires `activity-alias` entries in the APK’s AndroidManifest. A pure JS plugin cannot add those. Options:

- Use the **Xposed / root injection** method (icon stays stock).
- Wait for / request Valenced Manager support for custom icons.
- Accept the separate-app icon when using the non-root install.

## Safety

- Test on a secondary account first.
- Know how to enter **Recovery Mode** (two-finger hold on startup or the Valenced error dialog).
- Do not ship plugins that automate user actions or scrape messages.

## License

MIT (or whatever you prefer — update this file).
