import { onSettingsModulesLoaded } from '@valenced/discord/modules/settings'
import { Design } from '@valenced/discord/design'
import { after } from '@valenced/patcher'
import { getModules } from '@valenced/modules/finders'
import { withProps, withName } from '@valenced/modules/finders/filters'
// Note: Exact filters may need adjustment after inspecting modules with DevTools.

interface Settings {
  /** When true, Valenced UI is hidden and the secret toggle is active. */
  stealth: boolean
}

/**
 * Stealth Mode for Valenced
 *
 * Goals:
 * 1. Hide the Valenced settings section / plugin browser while plugins stay running.
 * 2. Provide a secret hyperlink at the bottom of the Accessibility settings page
 *    that toggles stealth mode.
 * 3. (Icon change) – launcher icon change is not reliably possible from a pure JS
 *    plugin. Prefer the Xposed/root injection install method for a stock Discord icon.
 *
 * IMPORTANT:
 * - You MUST discover the real module names / component keys with Valenced DevTools.
 * - The placeholders below are structured correctly but will need the real targets.
 * - Always keep a way back into settings (Recovery Mode / the secret link).
 */
export default plugin<{ jsonStorage: Settings }>({
  jsonStorage: {
    load: true,
    default: { stealth: false },
  },

  start({ cleanup, jsonStorage, logger }) {
    const isStealth = () => jsonStorage.cache?.stealth === true

    const toggleStealth = async () => {
      const next = !isStealth()
      await jsonStorage.set({ stealth: next })
      logger.log(`Stealth mode ${next ? 'ENABLED' : 'DISABLED'}`)
      // Optional: force a soft reload of settings if the list does not update live
      // BundleUpdaterManager.reload() // only if you accept a full client reload
    }

    // ------------------------------------------------------------------
    // 1. Hide Valenced settings when stealth is active
    // ------------------------------------------------------------------
    // Strategy options (pick what works after inspection):
    // A) Patch the settings section registry / list renderer to filter out
    //    anything whose key/label contains "Valenced" / "VALENCED".
    // B) Use pluginSettings.claimPlugins(...) if you depend on valenced.settings.plugins
    //    to hide plugins from the browser (does not hide the section itself).
    //
    // Placeholder – replace the filter and the property you patch once you
    // find the real settings list / section module with DevTools.

    cleanup(
      onSettingsModulesLoaded(() => {
        // Example pattern – you will replace the target:
        // getModules(withProps('settingsSections') or withName('SettingsList'), (mod) => {
        //   cleanup(
        //     after(mod, 'getSections' /* or render */, (args, ret) => {
        //       if (!isStealth()) return ret
        //       // Filter out Valenced section(s)
        //       return Array.isArray(ret)
        //         ? ret.filter((s: any) => !String(s?.label ?? s?.key ?? '').toLowerCase().includes('valenced'))
        //         : ret
        //     })
        //   )
        // })

        logger.log('Settings modules loaded – stealth filter ready (configure target modules)')
      }),
    )

    // ------------------------------------------------------------------
    // 2. Secret hyperlink on the Accessibility settings page
    // ------------------------------------------------------------------
    // Find the Accessibility screen component (search for "Accessibility",
    // route names, or the screen that contains the accessibility toggles).
    // Then inject a nearly invisible Text at the bottom that calls toggleStealth.

    cleanup(
      getModules(
        // TODO: replace with a real filter discovered via DevTools, e.g.
        // withProps('Accessibility') or withName('AccessibilitySettings')
        withProps('Accessibility'),
        (AccessibilityScreen) => {
          // Common patterns: the default export is the component, or it has a render method.
          // Adjust after you inspect the module.
          const target =
            typeof AccessibilityScreen === 'function'
              ? AccessibilityScreen
              : AccessibilityScreen.default ?? AccessibilityScreen

          if (!target) {
            logger.warn('Could not locate Accessibility screen component')
            return
          }

          cleanup(
            after(target, 'type' in target ? 'type' : 'default', (args, ret) => {
              // If the return value is a React element tree, we can try to append a child.
              // Exact injection depends on the component shape – you may need insteadJSX
              // or a more targeted patch once you see the fiber.
              //
              // For a first working version, many plugins simply replace the whole
              // render and re-create the original + extra footer.
              //
              // Placeholder return – keep original for now so the client does not break.
              return ret
            }),
          )

          logger.log('Accessibility screen patch registered (refine with real structure)')
        },
      ),
    )

    // Fallback / alternative: also listen for any settings screen that contains
    // the string "Accessibility" and inject there if the primary patch misses.

    logger.log('Stealth Mode started. Current state:', isStealth() ? 'ON' : 'OFF')
  },

  // No public SettingsComponent – the whole point is to stay hidden.
  // Users toggle only via the secret Accessibility link.
})
