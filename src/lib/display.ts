/**
 * How HireFlow looks and moves, which each visitor can change. Choices are kept
 * in their browser and set as data attributes on the page, such as
 * data-theme="dark", for the stylesheets to use.
 */
export const displayOptions = {
  theme: { system: "Match my device", light: "Light", dark: "Dark" },
  motion: { system: "Match my device", on: "On", off: "Off" },
  lines: { on: "On", off: "Off" },
  sway: { on: "On", off: "Off" },
  tilt: { on: "On", off: "Off" },
  speed: { slow: "Slow", normal: "Normal", fast: "Fast" },
  glow: { off: "Off", soft: "Soft", strong: "Strong" },
};

export type DisplaySetting = keyof typeof displayOptions;
export type Display = Record<DisplaySetting, string>;

export const storageKey = "hireflow-display";

const allowed = Object.fromEntries(
  Object.entries(displayOptions).map(([name, options]) => [
    name,
    Object.keys(options),
  ]),
) as Record<DisplaySetting, string[]>;

export const defaultDisplay: Display = {
  theme: "system",
  motion: "system",
  lines: "on",
  sway: "on",
  tilt: "on",
  speed: "normal",
  glow: "soft",
};

/** Reads saved choices, ignoring anything that isn't an option. */
export function parseDisplay(saved: string | null): Display {
  let choices: Record<string, unknown> = {};
  try {
    choices = JSON.parse(saved ?? "{}") ?? {};
  } catch {
    // Unreadable, so use the defaults.
  }

  const display = { ...defaultDisplay };
  for (const name of Object.keys(allowed) as DisplaySetting[]) {
    const choice = choices[name];
    if (typeof choice === "string" && allowed[name].includes(choice)) {
      display[name] = choice;
    }
  }
  return display;
}

/**
 * Runs in the browser before the page first appears, so it never flashes the
 * wrong colours. It's text because it has to run before any other script.
 */
export const displayScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})||"{}"),a=${JSON.stringify(allowed)};for(var n in a)if(a[n].includes(s[n]))document.documentElement.dataset[n]=s[n]}catch(e){}})()`;
