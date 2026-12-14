"use client";

import { useId, useSyncExternalStore } from "react";
import {
  defaultDisplay,
  displayOptions,
  parseDisplay,
  storageKey,
  type Display,
  type DisplaySetting,
} from "@/lib/display";
import button from "./button.module.css";
import styles from "./display-settings.module.css";

const listeners = new Set<() => void>();

/** Used when the browser won't store anything, so choices last until the tab closes. */
let unsaved: string | null = null;

function read() {
  try {
    return localStorage.getItem(storageKey) ?? unsaved;
  } catch {
    return unsaved;
  }
}

function apply() {
  Object.assign(document.documentElement.dataset, parseDisplay(read()));
  for (const listener of listeners) listener();
}

function save(display: Display) {
  unsaved = JSON.stringify(display);
  try {
    localStorage.setItem(storageKey, unsaved);
  } catch {
    // Storage is full or turned off.
  }
  apply();
}

/** Keeps other open tabs up to date too. */
function onStorage(event: StorageEvent) {
  if (event.key === storageKey) apply();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** A button that opens the settings for colours, movement and glow. */
export function DisplaySettings({ className }: { className?: string }) {
  const id = useId();
  const display = parseDisplay(
    useSyncExternalStore(subscribe, read, () => null),
  );
  const still = display.motion === "off";

  const set = (name: DisplaySetting, value: string) =>
    save({ ...display, [name]: value });

  function choice(name: DisplaySetting, label: string, disabled = false) {
    return (
      <fieldset className={styles.choice} disabled={disabled}>
        <legend>{label}</legend>
        <div className={styles.options}>
          {Object.entries(displayOptions[name]).map(([value, text]) => (
            <label key={value}>
              <input
                type="radio"
                name={`${id}-${name}`}
                checked={display[name] === value}
                onChange={() => set(name, value)}
              />
              <span>{text}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  function toggle(name: DisplaySetting, label: string) {
    return (
      <label className={styles.toggle}>
        {label}
        <input
          type="checkbox"
          role="switch"
          checked={display[name] === "on"}
          disabled={still}
          onChange={(event) => set(name, event.target.checked ? "on" : "off")}
        />
      </label>
    );
  }

  return (
    <>
      <button type="button" popoverTarget={id} className={className}>
        Display
      </button>
      <div
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-title`}
        className={styles.panel}
      >
        <h2 id={`${id}-title`}>Display settings</h2>
        {choice("theme", "Colours")}
        {choice("motion", "Movement")}
        <p className={styles.reduced}>
          Your device asks for less movement. Choose On to see it anyway.
        </p>
        <div className={styles.toggles}>
          {toggle("lines", "Flowing lines")}
          {toggle("sway", "Swaying passes")}
          {toggle("tilt", "Tilt towards the mouse")}
        </div>
        {choice("speed", "Speed", still)}
        {choice("glow", "Glow")}
        <div className={button.group}>
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            className={button.primary}
          >
            Done
          </button>
          <button
            type="button"
            className={button.secondary}
            onClick={() => save(defaultDisplay)}
          >
            Reset
          </button>
        </div>
      </div>
    </>
  );
}
