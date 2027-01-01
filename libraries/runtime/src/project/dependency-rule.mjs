export const dependencyUsage = {
  meta: {
    schema: [{
      type: 'object',
      properties: Object.fromEntries(['implicitDependencies', 'allowUnused', 'allowUndeclared'].map(key => [key, { type: 'array', items: { type: 'string' }, uniqueItems: true }])),
      additionalProperties: false,
    }],
    messages: { reference: '{{name}}' },
  },
  create(context) {
    function collect(node) {
      if (node && typeof node.value === 'string') context.report({ node, messageId: 'reference', data: { name: node.value } });
    }
    return {
      ImportDeclaration: node => collect(node.source),
      ExportNamedDeclaration: node => collect(node.source),
      ExportAllDeclaration: node => collect(node.source),
      ImportExpression: node => collect(node.source),
      TSImportType: node => collect(node.source ?? node.argument?.literal ?? node.argument),
      TSExternalModuleReference: node => collect(node.expression),
      CallExpression: node => {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require') collect(node.arguments[0]);
      },
    };
  },
};
