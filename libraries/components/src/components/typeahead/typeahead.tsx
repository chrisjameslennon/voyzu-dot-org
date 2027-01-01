"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SelectOptionContent } from "../lib/select-option-content";
import { filterSelectOptions, getDropdownPosition, type DropdownPosition, type DropdownWidth, type DropdownAlign, type SelectOption } from "../lib/select-options";
import selectStyles from "../lib/select-dropdown.module.css";
import styles from "./typeahead.module.css";

export type TypeaheadOption = SelectOption;

export interface TypeaheadProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly TypeaheadOption[];
  placeholder?: string;
  hasError?: boolean;
  codeBadge?: boolean;
  showCode?: boolean;
  clearable?: boolean;
  dropdownWidth?: DropdownWidth;
  dropdownAlign?: DropdownAlign;
  disabled?: boolean;
  gridStyling?: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

export function Typeahead({
  value,
  onChange,
  options,
  placeholder = "Select or enter a value…",
  hasError = false,
  codeBadge = true,
  showCode = true,
  clearable = false,
  dropdownWidth = "trigger",
  dropdownAlign = "left",
  disabled = false,
  gridStyling = false,
  className,
  id: providedId,
  ariaLabel,
  ariaLabelledBy,
}: TypeaheadProps) {
  const generatedId = useId();
  const id = providedId ?? `typeahead-${generatedId}`;
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [panelPos, setPanelPos] = useState<DropdownPosition | null>(null);
  const [filtering, setFiltering] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const isOpen = panelPos !== null && !disabled;
  const filtered = filtering ? filterSelectOptions(options, value) : options;
  const showCustom = filtering && value.trim() !== "" && !options.some(option => option.value === value);
  const count = filtered.length + Number(showCustom);
  const active = activeIndex >= 0 && activeIndex < count ? activeIndex : -1;
  const optionId = (index: number) => `${listId}-option-${index}`;

  const close = useCallback(() => {
    setPanelPos(null);
    setActiveIndex(-1);
    setFiltering(false);
  }, []);

  const position = useCallback(() => {
    if (!rootRef.current) return;
    setPanelPos(getDropdownPosition(rootRef.current.getBoundingClientRect(), window.innerWidth, window.innerHeight, dropdownWidth, dropdownAlign));
  }, [dropdownWidth, dropdownAlign]);

  const open = (filter: boolean) => {
    if (disabled) return;
    setFiltering(filter);
    setActiveIndex(-1);
    position();
  };

  useEffect(() => {
    if (disabled) close();
  }, [disabled, close]);

  useEffect(() => {
    if (!isOpen) return;
    function outside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close();
    }
    function reposition(event: Event) {
      if (event.type === "scroll" && event.target instanceof Node && listRef.current?.contains(event.target)) return;
      position();
    }
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [isOpen, close, position]);

  useEffect(() => {
    if (isOpen && active >= 0) {
      listRef.current?.querySelectorAll('[role="option"]')[active]?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen, active]);

  function choose(next: string) {
    onChange(next);
    inputRef.current?.focus();
    close();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const down = event.key === "ArrowDown";
      if (!isOpen) {
        open(false);
        setActiveIndex(down ? 0 : options.length - 1);
      } else if (count > 0) {
        setActiveIndex(active < 0 ? (down ? 0 : count - 1) : (active + (down ? 1 : count - 1)) % count);
      }
    } else if (event.key === "Enter" && isOpen) {
      event.preventDefault();
      // Only an explicitly highlighted suggestion replaces the typed text.
      if (active >= 0 && active < filtered.length) choose(filtered[active]!.value);
      else close();
    }
  }

  const canClear = clearable && value !== "" && !disabled;

  return (
    <div
      ref={rootRef}
      className={`${selectStyles.root} ${gridStyling ? selectStyles.gridRoot : ""}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
      }}
    >
      <input
        id={id}
        ref={inputRef}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen && active >= 0 ? optionId(active) : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={hasError || undefined}
        autoComplete="off"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        className={`${selectStyles.trigger} ${styles.input} ${gridStyling ? selectStyles.gridTrigger : ""} ${isOpen ? selectStyles.triggerOpen : ""} ${hasError ? selectStyles.inputError : ""} ${disabled ? selectStyles.triggerDisabled : ""} ${canClear ? selectStyles.triggerClearable : ""} ${className ?? ""}`}
        onFocus={() => open(false)}
        onClick={() => { if (!isOpen) open(false); }}
        onChange={event => {
          onChange(event.target.value);
          open(true);
        }}
        onKeyDown={handleKeyDown}
      />
      {canClear && (
        <button
          type="button"
          aria-label="Clear value"
          className={selectStyles.clearBtn}
          onMouseDown={event => event.preventDefault()}
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
            open(false);
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: "12.6px" }} aria-hidden="true">close</span>
        </button>
      )}
      <button
        type="button"
        tabIndex={-1}
        aria-label={isOpen ? "Hide suggestions" : "Show suggestions"}
        disabled={disabled}
        className={styles.dropdownButton}
        onMouseDown={event => event.preventDefault()}
        onClick={() => {
          inputRef.current?.focus();
          if (isOpen) close();
          else open(false);
        }}
      >
        <span className="material-symbols-outlined" aria-hidden="true">expand_more</span>
      </button>
      {isOpen && panelPos && (
        <div
          className={`${selectStyles.panel} ${gridStyling ? selectStyles.gridPanel : ""}`}
          style={panelPos}
        >
          <div id={listId} ref={listRef} role="listbox" aria-label="Suggestions" className={selectStyles.list}>
            {filtered.map((option, index) => (
              <button
                type="button"
                tabIndex={-1}
                key={option.value}
                id={optionId(index)}
                role="option"
                aria-selected={option.value === value}
                className={`${selectStyles.option} ${option.value === value ? selectStyles.optionSelected : ""} ${active === index ? selectStyles.optionActive : ""}`}
                onMouseDown={event => event.preventDefault()}
                onClick={() => choose(option.value)}
              >
                <SelectOptionContent option={option} selected={option.value === value} showCode={showCode} codeBadge={codeBadge} />
              </button>
            ))}
            {showCustom && (
              <button
                type="button"
                tabIndex={-1}
                id={optionId(filtered.length)}
                role="option"
                aria-selected={false}
                className={`${selectStyles.option} ${styles.customOption} ${active === filtered.length ? selectStyles.optionActive : ""}`}
                onMouseDown={event => event.preventDefault()}
                onClick={() => choose(value)}
              >
                Use “{value}”
              </button>
            )}
          </div>
          {!count && <div className={selectStyles.empty} role="status">No suggestions</div>}
        </div>
      )}
    </div>
  );
}
