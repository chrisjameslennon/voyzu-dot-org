import { CodeViewer } from "@voyzu/components/code-viewer";
import { TypeaheadPreview } from "./typeahead-previews";
import pageStyles from "../../page.module.css";

const PROPS = [
  ["value", "string", "✓", "The current text. It need not match a supplied option."],
  ["onChange", "(value: string) => void", "✓", "Called immediately when text changes or an option is selected."],
  ["options", "{ value: string; label: string; code?: string }[]", "✓", "Suggestions. The list shows labels; selecting an option places its value in the input."],
  ["placeholder", "string", "", "Text shown when empty."],
  ["clearable", "boolean", "", "Show a clear button that sets the value to an empty string."],
  ["hasError", "boolean", "", "Apply validation error styling."],
  ["disabled", "boolean", "", "Disable editing and suggestions."],
  ["codeBadge", "boolean", "", "Show option codes as badges (default: true)."],
  ["showCode", "boolean", "", "Display option codes (default: true)."],
  ["dropdownWidth", '"auto" | "trigger" | number', "", "Width of the suggestions panel (default: trigger)."],
  ["dropdownAlign", '"left" | "right"', "", "Alignment of the suggestions panel (default: left)."],
  ["gridStyling", "boolean", "", "Use inherited typography and square borders for grid cells."],
  ["className", "string", "", "Additional input CSS class."],
  ["id", "string", "", "Input ID for an external label."],
  ["ariaLabel", "string", "", "Accessible name when there is no external label."],
  ["ariaLabelledBy", "string", "", "ID of an element that labels the input."],
];

export default function Page() {
  return (
    <article className={pageStyles.page}>
      <div className={pageStyles.header}>
        <p className={pageStyles.eyebrow}>Components</p>
        <h1 className={pageStyles.title}>Typeahead</h1>
        <p className={pageStyles.description}>
          An editable text field with a dropdown of suggestions. Unlike Searchable Select, it accepts any text.
          Use it when suggestions are helpful but should not restrict the value.
        </p>
        <CodeViewer code={'import { Typeahead } from "@voyzu/components"'} />
      </div>
      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Basic usage</h2>
        <p className={pageStyles.description}>
          Open the dropdown to browse suggestions, or type to filter by label, value or code.
          Select a suggestion with the mouse or arrow keys and Enter. Typed text is retained on blur;
          no suggestion is selected automatically.
        </p>
        <TypeaheadPreview />
        <div className={pageStyles.story}>
          <CodeViewer code={`const [city, setCity] = useState("");

const cities = ["Auckland", "Wellington", "Christchurch"]
  .map(city => ({ value: city, label: city }));

<Typeahead
  value={city}
  onChange={setCity}
  options={cities}
  placeholder="Select or enter a city…"
  ariaLabel="City"
  clearable
/>`} />
        </div>
      </section>
      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Custom value</h2>
        <p className={pageStyles.description}>
          A value not present in the options is displayed and editable. Providing a custom value does not add it to the suggestions.
        </p>
        <TypeaheadPreview initialValue="Rotorua" />
      </section>
      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Validation and disabled state</h2>
        <p className={pageStyles.description}>
          Use hasError for application validation. The component does not require a matching option.
        </p>
        <TypeaheadPreview hasError />
        <div style={{ marginTop: "1rem" }}>
          <TypeaheadPreview initialValue="Wellington" disabled />
        </div>
      </section>
      <section className={pageStyles.section}>
        <h2 className={pageStyles.sectionTitle}>Props</h2>
        <div className={pageStyles.tableWrap}>
          <table className={pageStyles.propsTable}>
            <thead><tr><th>Prop</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
            <tbody>
              {PROPS.map(([name, type, required, description]) => (
                <tr key={name}>
                  <td><code className={pageStyles.propName}>{name}</code></td>
                  <td><code className={pageStyles.propType}>{type}</code></td>
                  <td className={pageStyles.propRequired}>{required}</td>
                  <td>{description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
