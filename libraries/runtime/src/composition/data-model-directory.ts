import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

type ApplicationSource = { name: string; entry: string; directory: string };

function literalError(app: ApplicationSource): Error {
  return new Error(app.name + ': dataModelsDirectory must be declared as a string literal on the application default export.');
}

/** Read the declaration without loading application code that may import generated schemas. */
export function declaredDataModelsDirectory(app: ApplicationSource): string | undefined {
  const source = ts.createSourceFile(app.entry, readFileSync(app.entry, 'utf8'), ts.ScriptTarget.Latest, true);
  const constants = new Map<string, ts.Expression>();
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement) || !(statement.declarationList.flags & ts.NodeFlags.Const)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.initializer) constants.set(declaration.name.text, declaration.initializer);
    }
  }
  const exported = source.statements.find((statement): statement is ts.ExportAssignment =>
    ts.isExportAssignment(statement) && !statement.isExportEquals);
  // Also accept a local const exported using `export { definition as default }`.
  const alias = source.statements.flatMap(statement => ts.isExportDeclaration(statement) &&
    !statement.moduleSpecifier && statement.exportClause && ts.isNamedExports(statement.exportClause)
      ? statement.exportClause.elements : []).find(specifier => specifier.name.text === 'default');
  let expression = exported?.expression ?? (alias && constants.get((alias.propertyName ?? alias.name).text));
  if (!expression) return undefined;
  const visited = new Set<string>();
  for (;;) {
    if (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) ||
        ts.isSatisfiesExpression(expression) || ts.isTypeAssertionExpression(expression) || ts.isNonNullExpression(expression)) {
      expression = expression.expression;
      continue;
    }
    if (ts.isIdentifier(expression) && constants.has(expression.text) && !visited.has(expression.text)) {
      visited.add(expression.text);
      expression = constants.get(expression.text)!;
      continue;
    }
    break;
  }
  if (!ts.isObjectLiteralExpression(expression)) return undefined;
  const declarations = expression.properties.filter(property => {
    const name = property.name;
    if (!name) return false;
    if (ts.isIdentifier(name) || ts.isStringLiteral(name)) return name.text === 'dataModelsDirectory';
    return ts.isComputedPropertyName(name) && ts.isStringLiteral(name.expression) && name.expression.text === 'dataModelsDirectory';
  });
  if (!declarations.length) return undefined;
  const declaration = declarations[0];
  if (declarations.length !== 1 || !ts.isPropertyAssignment(declaration) || !ts.isStringLiteral(declaration.initializer)) {
    throw literalError(app);
  }
  return declaration.initializer.text;
}

/** Ensure the imported definition agrees with the statically discoverable declaration. */
export function validateDataModelsDeclaration(app: ApplicationSource, value: unknown): void {
  if (declaredDataModelsDirectory(app) !== value) throw literalError(app);
}

/** The model folder must be a real, application-relative directory, not a symlink. */
export function resolveDataModelsDirectory(app: Pick<ApplicationSource, 'name' | 'directory'>, value: unknown): string {
  const invalid = () => new Error(app.name + ': dataModelsDirectory must be an application-relative folder starting with ./ and staying inside the application.');
  if (typeof value !== 'string' || !value.startsWith('./') || /[\\<>:"|?*\x00-\x1f]/.test(value)) throw invalid();
  const segments = value.slice(2).replace(/\/$/, '').split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) throw invalid();
  const root = realpathSync(app.directory);
  let directory = root;
  for (const segment of segments) {
    directory = path.join(directory, segment);
    const stat = lstatSync(directory, { throwIfNoEntry: false });
    if (!stat?.isDirectory() || stat.isSymbolicLink()) {
      throw new Error(app.name + ': dataModelsDirectory must refer to an existing non-symlink directory: ' + value);
    }
  }
  const resolved = realpathSync(directory);
  const relative = path.relative(root, resolved);
  if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) throw invalid();
  return resolved;
}
