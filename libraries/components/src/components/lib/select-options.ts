export interface SelectOption {
  value: string;
  label: string;
  code?: string;
}

export type DropdownWidth = "auto" | "trigger" | number;
export type DropdownAlign = "left" | "right";

export interface DropdownPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

export function filterSelectOptions<T extends SelectOption>(options: readonly T[], search: string): T[] {
  const query = search.toLowerCase();
  return options.filter(option =>
    option.label.toLowerCase().includes(query)
    || option.value.toLowerCase().includes(query)
    || (option.code?.toLowerCase().includes(query) ?? false)
  );
}

export function getDropdownPosition(
  rect: Pick<DOMRect, "top" | "bottom" | "left" | "right" | "width">,
  viewportWidth: number,
  viewportHeight: number,
  dropdownWidth: DropdownWidth,
  dropdownAlign: DropdownAlign,
): DropdownPosition {
  const availableBelow = viewportHeight - rect.bottom - 12;
  const availableAbove = rect.top - 12;
  const openAbove = availableBelow < 200 && availableAbove > availableBelow;
  const maxHeight = Math.max(0, Math.min(325, openAbove ? availableAbove : availableBelow));
  const requestedWidth = typeof dropdownWidth === "number"
    ? dropdownWidth
    : dropdownWidth === "trigger" ? rect.width : rect.width * 1.5;
  const width = Math.max(0, Math.min(requestedWidth, viewportWidth - 16));
  const requestedLeft = dropdownAlign === "right" ? rect.right - width : rect.left;
  const left = Math.max(8, Math.min(requestedLeft, viewportWidth - width - 8));
  return openAbove
    ? { bottom: viewportHeight - rect.top + 4, left, width, maxHeight }
    : { top: rect.bottom + 4, left, width, maxHeight };
}
