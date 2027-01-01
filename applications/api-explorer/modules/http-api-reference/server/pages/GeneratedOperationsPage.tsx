import * as fs from "node:fs";
import * as path from "node:path";
import { notFound } from "next/navigation";

import { OperationDoc } from "../../client/components";
import type { DtoDoc, OperationDoc as OperationDocData } from "../../types";

import { generatedFilesRoot } from "../generated-docs";
import styles from "./companies.module.css";

interface GeneratedOperationsPageProps {
  packageFolder: string;
  rootFolder: string;
  emptyMessage?: string;
}

interface RootDoc {
  packageName: string;
  rootPath: string;
  path: string;
  description?: string;
  operations: { id: string; file: string }[];
}

function readRootDoc(packageFolder: string, rootFolder: string) {
  // Only generated, path-safe folder names are accepted.
  if (!/^(?:@[a-z0-9._-]+~)?[a-z0-9_-][a-z0-9._-]*$/.test(packageFolder) || !/^root-(?:[0-9a-f]{2})+$/.test(rootFolder)) notFound();
  const docsDir = path.join(generatedFilesRoot(), packageFolder, rootFolder);
  const metadataFile = path.join(docsDir, "root-doc.json");
  if (!fs.existsSync(metadataFile)) notFound();
  const root = JSON.parse(fs.readFileSync(metadataFile, "utf8")) as RootDoc;
  const operations = root.operations.map(({ file }) =>
    JSON.parse(fs.readFileSync(path.join(docsDir, file), "utf8")) as OperationDocData);
  return { root, operations };
}

function readDtoDocs(packageFolder: string): Record<string, DtoDoc> {
  const docsDir = path.join(generatedFilesRoot(), packageFolder, "types");
  if (!fs.existsSync(docsDir)) return {};

  return Object.fromEntries(
    fs
      .readdirSync(docsDir)
      .filter((fileName) => fileName.endsWith(".dto-doc.json"))
      .sort()
      .map((fileName) => {
        const filePath = path.join(docsDir, fileName);
        const doc = JSON.parse(fs.readFileSync(filePath, "utf-8")) as DtoDoc;
        return [doc.name, doc];
      }),
  );
}

export async function GeneratedOperationsPage({
  packageFolder,
  rootFolder,
  emptyMessage = "No generated HTTP API operation docs were found.",
}: GeneratedOperationsPageProps) {
  const { root, operations: operationDocs } = readRootDoc(packageFolder, rootFolder);
  const dtoDocs = readDtoDocs(packageFolder);
  if (operationDocs.length === 0) {
    throw new Error(emptyMessage);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>{root.packageName}</p>
        <h1>{root.path}</h1>
        {root.description && <p className={styles.description}>{root.description}</p>}
      </header>

      <article className={styles.content}>
        {operationDocs.map((doc) => (
          <OperationDoc key={doc.operationId} doc={doc} dtoDocs={dtoDocs} />
        ))}
      </article>
    </main>
  );
}
