import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { sourceFiles, inside } from '../project/applications.ts';

import type { LoadedApplication } from '../project/applications';
import type { UiSurfaceOverrideSlot } from '../contracts/ui-surface';
import { primaryNavigationId, overrideSlots } from './navigation';

const propertyName = (node: ts.NamedDeclaration) => node?.name && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name))
  ? node.name.text : undefined;
const unwrap = (node: ts.Expression): ts.Expression => ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)
  ? unwrap(node.expression) : node;
function loaderExpression(node: ts.Node, source: ts.SourceFile, file: string, app: LoadedApplication, outputDirectory: string, visited = new Set<string>()): string {
  if (ts.isIdentifier(node)) {
    const name = node.text;
    const key = file + ':' + name;
    if (visited.has(key)) throw new Error(app.name + ': cyclic component loader ' + name);
    visited.add(key);
    for (const statement of source.statements) {
      if (ts.isVariableStatement(statement)) {
        const declaration = statement.declarationList.declarations.find(d => ts.isIdentifier(d.name) && d.name.text === name);
        if (declaration?.initializer) return loaderExpression(declaration.initializer, source, file, app, outputDirectory, visited);
      }
      if (ts.isFunctionDeclaration(statement) && statement.name?.text === name) return loaderExpression(statement, source, file, app, outputDirectory, visited);
      if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
        const binding = statement.importClause?.namedBindings;
        if (!binding || !ts.isNamedImports(binding)) continue;
        const imported = binding.elements.find(item => item.name.text === name);
        if (!imported) continue;
        const specifier = statement.moduleSpecifier.text;
        if (!specifier.startsWith('./') && !specifier.startsWith('../')) throw new Error(app.name + ': component loader import must be relative.');
        const target = inside(app.directory, path.resolve(path.dirname(file), specifier));
        const importedFile = [target, target + '.ts', target + '.tsx', target.replace(/\.js$/, '.ts'), path.join(target, 'index.ts')].find(candidate => /\.tsx?$/.test(candidate) && existsSync(candidate));
        if (!importedFile) throw new Error(app.name + ': cannot resolve loader module ' + specifier);
        const importedSource = ts.createSourceFile(importedFile, readFileSync(importedFile, 'utf8'), ts.ScriptTarget.Latest, true);
        return loaderExpression(ts.factory.createIdentifier(imported.propertyName?.text ?? name), importedSource, importedFile, app, outputDirectory, visited);
      }
    }
    throw new Error(app.name + ': cannot resolve component loader ' + name);
  }
  // Extract static import targets instead of executing loaders. The generated
  // client registry must not pull application.ts and its server imports into the browser.
  if (ts.isExpression(node)) node = unwrap(node);
  const body = ts.isArrowFunction(node) || ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) ? node.body : undefined;
  const expression = body && ts.isBlock(body) && body.statements.length === 1 && ts.isReturnStatement(body.statements[0])
    ? body.statements[0].expression : body;
  if (!expression || !ts.isCallExpression(expression)) throw new Error(app.name + ': component loader must be () => import("./module").then(module => module.Export)');
  const thenCall = expression, method = thenCall.expression;
  if (!ts.isPropertyAccessExpression(method) || method.name.text !== 'then' || !ts.isCallExpression(method.expression)) throw new Error(app.name + ': invalid lazy component loader.');
  const dynamicImport = method.expression;
  if (dynamicImport.expression.kind !== ts.SyntaxKind.ImportKeyword ||
      dynamicImport.arguments.length !== 1 || !ts.isStringLiteral(dynamicImport.arguments[0])) throw new Error(app.name + ': component loader requires a static relative import.');
  const specifier = dynamicImport.arguments[0].text;
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) throw new Error(app.name + ': component loader import must be relative.');
  const callback = thenCall.arguments[0];
  if (!callback || !ts.isArrowFunction(callback) || callback.parameters.length !== 1 || !ts.isPropertyAccessExpression(callback.body)) throw new Error(app.name + ': component loader must select a named export.');
  const exported = callback.body.name.text;
  if (!ts.isIdentifier(callback.body.expression) || callback.body.expression.text !== callback.parameters[0].name.getText(source)) throw new Error(app.name + ': invalid component export selection.');
  const filePath = inside(app.directory, path.resolve(path.dirname(file), specifier));
  if (![filePath, filePath + '.ts', filePath + '.tsx', path.join(filePath, 'index.ts'), path.join(filePath, 'index.tsx')].some(existsSync)) throw new Error(app.name + ': missing component module ' + filePath);
  const relative = path.relative(outputDirectory, filePath).replaceAll('\\', '/').replace(/\.tsx?$/, '');
  const importPath = relative.startsWith('.') ? relative : './' + relative;
  return 'lazy(() => import(' + JSON.stringify(importPath) + ').then(module => ({ default: module[' + JSON.stringify(exported) + '] })))';
}
const value = (node: ts.ObjectLiteralElementLike) => ts.isPropertyAssignment(node) ? node.initializer : ts.isShorthandPropertyAssignment(node) ? node.name : undefined;
export function headerRegistry(apps: LoadedApplication[], outputDirectory: string) {
  const entries: string[] = [], keys: string[] = [];
  const overrides: Partial<Record<UiSurfaceOverrideSlot, string>> = {};
  for (const app of apps) {
    const surface = app.definition.uiSurface ?? {};
    const expectedHeaders = new Map<string, string>();
    for (const slot of ['topNav', 'developerNav'] as const) {
      surface.navigation?.[slot]?.forEach((entry, index) => {
        if (entry.leftNavHeader) expectedHeaders.set(entry.routeId, primaryNavigationId(app.name, slot, entry, index));
      });
    }
    const expectedOverrides = new Set(overrideSlots.filter(slot => surface.overrides?.[slot]));
    if (!expectedHeaders.size && !expectedOverrides.size) continue;
    for (const file of sourceFiles(app.directory)) {
      const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
      function visit(node: ts.Node) {
        if (ts.isObjectLiteralExpression(node)) {
          const header = node.properties.find(p => propertyName(p) === 'leftNavHeader');
          const route = node.properties.find(p => propertyName(p) === 'routeId');
          const routeValue = route && value(route);
          if (header && routeValue && ts.isStringLiteral(routeValue) && expectedHeaders.has(routeValue.text)) {
            const loader = value(header);
            const id = expectedHeaders.get(routeValue.text)!;
            if (!loader) throw new Error(app.name + ': missing header loader for ' + routeValue.text);
            if (keys.includes(id)) throw new Error(app.name + ': multiple header loaders for ' + routeValue.text);
            entries.push(JSON.stringify(id) + ': ' + loaderExpression(loader, source, file, app, outputDirectory));
            keys.push(id);
          }
        }
        if (ts.isPropertyAssignment(node) && propertyName(node) === 'overrides' && ts.isObjectLiteralExpression(unwrap(node.initializer))) {
          const object = unwrap(node.initializer) as ts.ObjectLiteralExpression;
          for (const property of object.properties) {
            const slot = propertyName(property) as UiSurfaceOverrideSlot;
            if (!expectedOverrides.has(slot)) continue;
            const loader = value(property);
            if (!loader) throw new Error(app.name + ': missing ' + slot + ' override loader.');
            if (overrides[slot]) throw new Error(app.name + ': multiple ' + slot + ' override loaders.');
            overrides[slot] = loaderExpression(loader, source, file, app, outputDirectory);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
    for (const [route, id] of expectedHeaders) if (!keys.includes(id)) throw new Error(app.name + ': missing authored header loader for ' + route);
    for (const slot of expectedOverrides) if (!overrides[slot]) throw new Error(app.name + ': cannot locate ' + slot + ' override loader.');
  }
  const components = [
    ['topNav', 'TopNav', '', ''],
    ['developerNav', 'DeveloperNav', '', ''],
    ['settings', 'Settings', '', ''],
    ['help', 'Help', 'UiSurfaceHelpProps', 'props'],
    ['user', 'User', 'UiSurfaceUserMenuProps', 'user'],
  ] as const;
  const source = `"use client";
import { lazy, Suspense, type ComponentType } from "react";
import type { UiSurfaceHeaderProps, UiSurfaceHelpProps, UiSurfaceUserMenuProps } from "@voyzu/runtime/contracts/ui-surface";
const headers: Record<string, ComponentType<UiSurfaceHeaderProps>> = {
${entries.join(',\n')}
};
export function ApplicationHeader({ areaId, presentation }: UiSurfaceHeaderProps & { areaId: string }) {
  const Header = headers[areaId];
  return Header ? <Suspense fallback={null}><Header presentation={presentation} /></Suspense> : null;
}
${components.map(([slot, name, type, props]) => {
    const component = name + 'Component';
    const declaration = overrides[slot] ? 'const ' + component + ': ComponentType' + (type ? '<' + type + '>' : '') + ' = ' + overrides[slot] + ';\n' : '';
    return declaration + 'export function Application' + name + '(' + (type ? props + ': ' + type : '') + ') {\n  ' +
      (overrides[slot] ? 'return <Suspense fallback={null}><' + component + (props ? ' {...' + props + '}' : '') + ' /></Suspense>;' : 'return null;') + '\n}';
  }).join('\n')}
`;
  return { keys, source };
}
