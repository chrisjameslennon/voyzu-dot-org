import type { SelectOption } from "./select-options";
import styles from "./select-dropdown.module.css";

export function SelectOptionContent({ option, selected, showCode, codeBadge }: {
  option: SelectOption;
  selected: boolean;
  showCode: boolean;
  codeBadge: boolean;
}) {
  return (
    <>
      <span>{option.label}</span>
      <span className={styles.optionRight}>
        {option.code && showCode && <span className={codeBadge ? styles.optionCodeBadge : styles.optionCode}>{option.code}</span>}
        <span className={styles.checkSlot}>
          {selected && <span className={`material-symbols-outlined ${styles.checkmark}`} aria-hidden="true">check</span>}
        </span>
      </span>
    </>
  );
}
