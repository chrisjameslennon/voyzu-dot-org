import { readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import type { LoadedApplication } from '../project/applications';

const specifier = (directory: string, file: string) => {
  const relative = path.relative(directory, file).replaceAll('\\', '/').replace(/\.tsx?$/, '');
  return relative.startsWith('.') ? relative : './' + relative;
};

// Resolve the imported authenticate function without importing the application's routes.
export function authenticationLoader(app: LoadedApplication, directory: string) {
  const source = ts.createSourceFile(app.entry, readFileSync(app.entry, 'utf8'), ts.ScriptTarget.Latest, true);
  const unwrap = (node: ts.Expression): ts.Expression => ts.isAsExpression(node) || ts.isSatisfiesExpression(node) || ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;
  const localValue = (node: ts.Expression | undefined): ts.Expression | undefined => {
    if (!node) return undefined;
    node = unwrap(node);
    if (!ts.isIdentifier(node)) return node;
    const name = node.text;
    const initializer = source.statements.filter(ts.isVariableStatement).flatMap(s => [...s.declarationList.declarations])
      .find(d => ts.isIdentifier(d.name) && d.name.text === name)?.initializer;
    return initializer ? unwrap(initializer) : node;
  };
  const propertyValue = (node: ts.Expression | undefined, key: string): ts.Expression | undefined => {
    if (!node || !ts.isObjectLiteralExpression(node) || node.properties.some(p => ts.isSpreadAssignment(p) || (p.name && ts.isComputedPropertyName(p.name)))) return undefined;
    const properties = node.properties.filter(p => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === key);
    if (properties.length !== 1) return undefined;
    const property = properties[0];
    return ts.isShorthandPropertyAssignment(property) ? property.name : ts.isPropertyAssignment(property) ? unwrap(property.initializer) : undefined;
  };
  const importedValue = (value: ts.Expression | undefined) => {
    if (!value || !ts.isIdentifier(value)) return undefined;
    for (const statement of source.statements.filter(ts.isImportDeclaration)) {
      const clause = statement.importClause;
      if (!clause || clause.isTypeOnly || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      let name: string | undefined;
      if (clause.name?.text === value.text) name = 'default';
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        const binding = clause.namedBindings.elements.find(e => !e.isTypeOnly && e.name.text === value.text);
        if (binding) name = binding.propertyName?.text ?? binding.name.text;
      }
      if (name !== undefined) {
        const module = statement.moduleSpecifier.text;
        const target = module.startsWith('.') ? specifier(directory, path.resolve(path.dirname(app.entry), module)) : module;
        return { target, name };
      }
    }
    return undefined;
  };
  const fallback = () => '() => import(' + JSON.stringify(specifier(directory, app.entry)) + ').then(module => module.default.authenticate!)';
  const definition = localValue(source.statements.find(ts.isExportAssignment)?.expression);
  const imported = importedValue(propertyValue(definition, 'authenticate'));
  // Inline functions may close over application-local state.
  if (!imported) return fallback();
  return '() => import(' + JSON.stringify(imported.target) + ').then(module => module[' + JSON.stringify(imported.name) + '])';
}

