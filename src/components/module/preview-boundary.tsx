'use client'

import { ErrorBoundary } from 'react-error-boundary'
import type { ModuleData } from '@/sanity/lib/queries'
import { cleanStega } from '@/utils/clean-stega'

export default function ModulePreviewBoundary({
  module,
  children,
}: {
  module: ModuleData
  children: React.ReactNode
}) {
  return (
    <ErrorBoundary
      resetKeys={[module]}
      fallbackRender={({ error, resetErrorBoundary }) => (
        <aside
          role="alert"
          className="content my-4 space-y-2 rounded-lg border-2 border-primary bg-base-white p-4 text-base-black"
        >
          <p className="font-semibold">
            Fehler im Modul "{cleanStega(module.title)}"
          </p>
          <p>
            Dieses Modul kann nicht angezeigt werden. Prüfe die Inhalte und
            Verweise dieses Moduls im CMS. Falls die Daten korrekt sind, gib
            diese Angaben an die Entwicklung weiter.
          </p>
          <p>
            Modultyp: <code>{module.type ?? 'Nicht gewählt'}</code>
            <br />
            Modulschlüssel: <code>{module._key}</code>
          </p>
          <p className="break-words text-sm">
            Fehlermeldung:{' '}
            {error instanceof Error ? error.message : 'Unbekannter Fehler'}
          </p>
          <button
            type="button"
            className="font-semibold text-primary underline"
            onClick={resetErrorBoundary}
          >
            Nochmals versuchen
          </button>
          <p className="text-sm">
            Dieser Hinweis erscheint nur in der Vorschau.
          </p>
        </aside>
      )}
    >
      {children}
    </ErrorBoundary>
  )
}
