"use client";

import type { CSSProperties, ReactNode } from "react";
import { formatSchemaType, formatSchemaValue, presentSchema, type JsonSchemaValue, type SchemaField, type SchemaPresentation } from "./schema-presentation";
import styles from "./properties-panel.module.css";

export type { JsonSchema, JsonSchemaType, JsonSchemaValue } from "./schema-presentation";
export type PropertiesPanelMode = "open" | "card";

export interface PropertiesPanelProps {
  mode?: PropertiesPanelMode;
  heading?: ReactNode;
  schema?: JsonSchemaValue;
  message?: ReactNode;
}

function SchemaDetails({ schema }: { schema: SchemaPresentation }) {
  return <>
    {schema.description && <div className={styles.description}>{schema.description}</div>}
    {schema.values?.length ? (
      <div className={styles.enumValues}>{schema.values.map(formatSchemaValue).join(" | ")}</div>
    ) : null}
  </>;
}

function renderProperties(fields: SchemaField[], depth = 0): ReactNode {
  return fields.map(({ name, required, schema }, index) => (
    <div
      key={`${depth}-${name}-${index}`}
      className={styles.property}
      style={{ "--property-depth": depth } as CSSProperties}
    >
      <div className={styles.propertyHeader}>
        <span className={styles.propertyName}>{name}</span>
        <span className={styles.propertyType}>{formatSchemaType(schema)}</span>
        {required && <span className={styles.required}>required</span>}
      </div>
      <SchemaDetails schema={schema} />
      {schema.fields.length > 0 && (
        <div className={styles.nestedProperties}>
          {renderProperties(schema.fields, depth + 1)}
        </div>
      )}
    </div>
  ));
}

export function PropertiesPanel({
  mode = "open",
  heading,
  schema,
  message,
}: PropertiesPanelProps) {
  const presentation = schema === undefined ? undefined : presentSchema(schema);
  // Plain object panels already describe their type through their property rows.
  const showRootType = presentation && (presentation.types.length !== 1 || presentation.types[0] !== "object" || !presentation.fields.length);

  return (
    <section className={`${styles.panel} ${mode === "card" ? styles.card : styles.open}`}>
      {heading && (
        <div className={styles.heading}>
          {heading}
          {showRootType && <span className={styles.headingType}>{formatSchemaType(presentation)}</span>}
        </div>
      )}
      {message ? (
        <div className={styles.message}>{message}</div>
      ) : presentation ? (
        <div className={styles.properties}>
          {!heading && showRootType && <div className={styles.propertyType}>{formatSchemaType(presentation)}</div>}
          <SchemaDetails schema={presentation} />
          {renderProperties(presentation.fields)}
        </div>
      ) : null}
    </section>
  );
}
