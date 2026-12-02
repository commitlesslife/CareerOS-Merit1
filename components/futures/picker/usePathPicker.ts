"use client";

import { useState } from "react";
import { MAX_PATHS } from "@/lib/features/futures/schemas";

/** Case-insensitive membership test for path names. */
export function hasPath(paths: string[], path: string): boolean {
  return paths.some((s) => s.toLowerCase() === path.toLowerCase());
}

/** Adds the path, or removes it if already present; never grows past MAX_PATHS. */
export function togglePath(paths: string[], path: string): string[] {
  if (hasPath(paths, path)) return paths.filter((s) => s.toLowerCase() !== path.toLowerCase());
  if (paths.length >= MAX_PATHS) return paths;
  return [...paths, path];
}

/** Selection and "add your own" state for the path picker. */
export function usePathPicker(selected: string[], onChange: (paths: string[]) => void) {
  const [custom, setCustom] = useState("");
  const full = selected.length >= MAX_PATHS;
  const isSelected = (path: string) => hasPath(selected, path);

  const toggle = (path: string) => {
    if (isSelected(path) || !full) onChange(togglePath(selected, path));
  };

  const addCustom = () => {
    const value = custom.trim().slice(0, 120);
    if (value.length < 2 || isSelected(value) || full) return;
    onChange([...selected, value]);
    setCustom("");
  };

  return { custom, setCustom, full, isSelected, toggle, addCustom };
}
