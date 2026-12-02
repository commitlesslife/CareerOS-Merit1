"use client";

import { CustomPathInput, SelectedPaths, SuggestedPaths } from "./picker/PathPickerParts";
import { usePathPicker } from "./picker/usePathPicker";

export interface PathPickerProps {
  suggestions: string[];
  selected: string[];
  onChange: (paths: string[]) => void;
  disabled: boolean;
}

/** Lets the student pick 2–3 career paths from suggestions or type their own. */
export function PathPicker({ suggestions, selected, onChange, disabled }: PathPickerProps) {
  const picker = usePathPicker(selected, onChange);

  return (
    <div className="space-y-4">
      <SuggestedPaths
        suggestions={suggestions}
        isSelected={picker.isSelected}
        full={picker.full}
        disabled={disabled}
        onToggle={picker.toggle}
      />
      <CustomPathInput
        value={picker.custom}
        onValueChange={picker.setCustom}
        onAdd={picker.addCustom}
        full={picker.full}
        disabled={disabled}
      />
      <SelectedPaths selected={selected} disabled={disabled} onRemove={picker.toggle} />
    </div>
  );
}
