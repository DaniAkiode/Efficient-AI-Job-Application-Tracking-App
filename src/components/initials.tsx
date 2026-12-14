import styles from "./initials.module.css";

/** The first letters of someone's first and last names. */
export function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)!] : words;
  return letters.map((word) => [...word][0]?.toUpperCase() ?? "").join("");
}

/** A small tile beside someone's name in a list. */
export function Initials({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={styles.tile}>
      {getInitials(name)}
    </span>
  );
}
