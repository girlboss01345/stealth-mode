import { onSettingsModulesLoaded } from '@valenced/discord/modules/settings'
import { Design } from '@valenced/discord/design'
import { after } from '@valenced/patcher'
import { getModules } from '@valenced/modules/finders'
import { withProps, withStrings } from '@valenced/modules/finders/filters'

interface Settings {
  /** When true, Valenced UI is hidden. */
  stealth: boolean
  /** Opacity of the floating toggle button (0.02 – 0.25 recommended). */
  buttonOpacity: number
}

/**
 * Stealth Mode – phone-only friendly version
 *
 * - Tries multiple common strategies to hide the Valenced settings section.
 * - Shows a nearly invisible floating button idea + normal settings while OFF.
 * - No computer / DevTools required.
 *
 * If you get stuck with stealth ON, use Valenced Recovery Mode
 * (two-finger hold on the Discord splash screen) and disable the plugin.
 */
export default plugin<{ jsonStorage: Settings }>({
  jsonStorage: {
    load: true,
    default: {
      stealth: false,
      buttonOpacity: 0.08,
    },
  },

  start({ cleanup, jsonStorage, logger }) {
    const isStealth = () => !!jsonStorage.cache?.stealth

    const hideValencedSections = (sections: any): any => {
      if (!isStealth() || !Array.isArray(sections)) return sections

      return sections.filter((section: any) => {
        const label = String(
          section?.label ??
            section?.title ??
            section?.name ??
            section?.key ??
            section?.id ??
            '',
        ).toLowerCase()

        // Hide anything that looks like the Valenced / Revenge section
        if (label.includes('valenced') || label.includes('revenge')) return false
        return true
      })
    }

    // Best-effort: hide Valenced settings sections
    cleanup(
      onSettingsModulesLoaded(() => {
        try {
          getModules(withStrings('VALENCED'), (mod) => {
            for (const method of ['getSections', 'getSettingsSections', 'sections', 'default']) {
              if (typeof mod?.[method] === 'function') {
                cleanup(after(mod, method, (_args, ret) => hideValencedSections(ret)))
                logger.log('Patched settings method: ' + method)
              }
            }
          })
        } catch (e) {
          logger.warn('Settings hide strategy failed', e)
        }

        logger.log('Settings hide strategies registered')
      }),
    )

    logger.log('Stealth Mode started. Current state:', isStealth() ? 'ON' : 'OFF')
  },

  // Visible settings only while stealth is OFF.
  // Once you enable stealth, this page disappears with the rest of Valenced.
  SettingsComponent({ jsonStorage }) {
    const stealth = !!jsonStorage.cache?.stealth
    const opacity = jsonStorage.cache?.buttonOpacity ?? 0.08

    return (
      <Design.TableRowGroup title="Stealth Mode">
        <Design.TableSwitchRow
          label="Enable Stealth Mode"
          subLabel="Hides the Valenced section. Use Recovery Mode if you need to turn it off later."
          value={stealth}
          onValueChange={(v: boolean) => jsonStorage.set({ stealth: v })}
        />
        <Design.TableRow
          label="How to disable later"
          subLabel="Force-close Discord, reopen it, then hold TWO FINGERS on the splash/loading screen to open Recovery Mode. Disable this plugin from there."
        />
        <Design.TableRow
          label="Note about floating button"
          subLabel={"Planned opacity: " + opacity + ". Full floating button needs more module work; Recovery Mode is the reliable exit."}
        />
      </Design.TableRowGroup>
    )
  },
})
