import { dirname, relative, resolve, sep } from 'node:path'

const sourceRoot = resolve(import.meta.dirname, '../src')
const publicModuleParts = new Set(['api', 'hooks', 'model', 'types', 'index'])

function sourcePath(absolute) {
  return relative(sourceRoot, absolute).split(sep).join('/').toLowerCase()
}

function localTarget(filename, specifier) {
  const clean = specifier.replace(/[?#].*$/, '').replaceAll('\\', '/')
  if (clean.startsWith('@/')) return sourcePath(resolve(sourceRoot, clean.slice(2)))
  if (clean.startsWith('.')) return sourcePath(resolve(dirname(filename), clean))
  if (clean.startsWith('/src/')) return sourcePath(resolve(sourceRoot, clean.slice(5)))
  return null
}

function withoutExtension(part) {
  return part?.replace(/\.[cm]?[jt]sx?$/, '')
}

function publicEntry(parts) {
  return !parts.length || (parts.length === 1 && withoutExtension(parts[0]) === 'index')
}

function compositionImport(from, target) {
  // Эти два компонента собирают приложение и маршруты, но не переиспользуют частный UI.
  const normalized = target.replace(/\.[cm]?[jt]sx?$/, '')
  if (from === 'app/app.tsx') {
    return ['modules/auth/components/authscreen', 'modules/shell/components/appshell'].includes(
      normalized,
    )
  }
  if (from === 'main.tsx') return normalized === 'modules/shell/components/serverstatusbanner'
  return (
    from === 'modules/shell/components/appshell.tsx' &&
    /^modules\/[^/]+\/components\/[^/]+page$/.test(normalized)
  )
}

function boundaryViolation(from, target) {
  const [layer, owner, section, feature] = from.split('/')
  const [toLayer, toOwner, toSection, toFeature, ...insideFeature] = target.split('/')
  const isTest = from.includes('/__tests__/') || from.startsWith('test/')

  if (target.startsWith('../')) return 'Исходники CRM не импортируют файлы за пределами src.'
  if (!isTest && target.includes('/__tests__/')) return 'Тестовые файлы недоступны из production.'
  if (toLayer === 'mocks' && layer !== 'mocks' && !isTest && from !== 'main.tsx') {
    return 'Демо-данные подключаются в main.tsx, а не из слоёв приложения.'
  }
  if (
    ['lib', 'ui', 'modules'].includes(layer) &&
    (toLayer === 'app' ||
      (['lib', 'ui'].includes(layer) && toLayer === 'modules') ||
      (layer === 'lib' && toLayer === 'ui'))
  ) {
    return 'Нарушено направление зависимостей: app → modules → ui → lib.'
  }
  if (toLayer !== 'modules') return null

  const sameModule = layer === 'modules' && owner === toOwner
  if (toSection === 'features') {
    if (!sameModule) return 'Вложенная фича доступна только своему модулю.'
    const sameFeature = section === 'features' && feature === toFeature
    if (!sameFeature && (!toFeature || !publicEntry(insideFeature))) {
      return 'Используй публичный index.ts фичи, а не её внутренние файлы.'
    }
  }
  if (sameModule && section === 'features') {
    const [part, ...rest] = target.split('/').slice(2)
    if (publicEntry(part ? [part, ...rest] : []) || withoutExtension(part)?.endsWith('page')) {
      return 'Вложенная фича не импортирует страницу или корневой index.ts своего модуля.'
    }
  }
  if (!sameModule && !compositionImport(from, target)) {
    const part = withoutExtension(toSection)
    if (part && !publicModuleParts.has(part)) {
      return 'Другому модулю доступны только публичные точки входа, api, hooks, model и types.'
    }
  }
  if (
    layer === 'modules' &&
    (from.includes('/components/') || from.endsWith('page.tsx')) &&
    toSection === 'api'
  ) {
    return 'Компонент работает с API через хук.'
  }
  return null
}

export const importBoundaries = {
  meta: {
    type: 'problem',
    schema: [],
    messages: { forbidden: '{{reason}} Импорт: {{specifier}}' },
  },

  create(context) {
    const filename = context.physicalFilename
    const from = sourcePath(filename)

    function check(node) {
      const specifier =
        node?.type === 'TemplateLiteral' && node.expressions.length === 0
          ? node.quasis[0].value.cooked
          : node?.value
      if (typeof specifier !== 'string') return

      let reason
      if (/^@mui(?:\/|$)/.test(specifier) && !from.startsWith('ui/')) {
        reason = 'Импорт MUI разрешён только в src/ui; используй обёртку из @/ui.'
      } else if (/^axios(?:\/|$)/.test(specifier) && !from.startsWith('lib/api/')) {
        reason = 'Axios разрешён только в src/lib/api.'
      } else {
        const target = localTarget(filename, specifier)
        if (target) reason = boundaryViolation(from, target)
      }
      if (reason) context.report({ node, messageId: 'forbidden', data: { reason, specifier } })
    }

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.source ?? node.argument?.literal ?? node.argument),
      TSExternalModuleReference: (node) => check(node.expression),
      CallExpression: (node) => {
        if (node.callee.type === 'Identifier' && node.callee.name === 'require') {
          check(node.arguments[0])
        }
      },
    }
  },
}
