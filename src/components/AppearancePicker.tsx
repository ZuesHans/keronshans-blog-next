"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Palette as PaletteIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { getPalette, setPalette, type Palette } from "@/themes/palette";
import styles from "./appearance-picker.module.css";

const appearances = [
  { value: "dark", label: "深色" },
  { value: "light", label: "浅色" },
  { value: "system", label: "跟随系统" },
];

const palettes = [
  { value: "graphite", label: "石墨", swatch: styles.graphite },
  { value: "ember", label: "暖阳", swatch: styles.ember },
] satisfies { value: Palette; label: string; swatch: string }[];

export default function AppearancePicker({ onOpen }: { onOpen: () => void }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [palette, setSelectedPalette] = useState<Palette>("graphite");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [open]);

  return (
    <div
      ref={root}
      className={styles.root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={`site-icon-button ${styles.trigger}`}
        aria-label="外观设置"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        title="外观设置"
        onClick={() => {
          if (!open) {
            setSelectedPalette(getPalette());
            onOpen();
          }
          setOpen(!open);
        }}
      >
        <PaletteIcon size={18} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className={styles.panel}>
          <fieldset className={styles.group}>
            <legend>明暗</legend>
            {appearances.map((option) => (
              <label key={option.value} className={styles.option}>
                <input type="radio" name={`${id}-appearance`} checked={(theme ?? "dark") === option.value} onChange={() => setTheme(option.value)} />
                {option.label}
              </label>
            ))}
          </fieldset>
          <fieldset className={styles.group}>
            <legend>配色</legend>
            {palettes.map((option) => (
              <label key={option.value} className={styles.option}>
                <input
                  type="radio"
                  name={`${id}-palette`}
                  checked={palette === option.value}
                  onChange={() => {
                    setPalette(option.value);
                    setSelectedPalette(option.value);
                  }}
                />
                {option.label}
                <span className={`${styles.swatch} ${option.swatch}`} aria-hidden="true" />
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
}
