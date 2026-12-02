import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { ModuleData } from '@/sanity/lib/queries'
import ModulePreviewBoundary from './preview-boundary'

const module = {
  _key: 'contact-module-key',
  title: 'Kontakt aufnehmen',
  type: 'contact',
} as ModuleData

function BrokenModule(): React.ReactNode {
  throw new TypeError("Cannot read properties of null (reading '_ref')")
}

describe('ModulePreviewBoundary', () => {
  it('identifies the failed module without hiding adjacent content', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      render(
        <>
          <ModulePreviewBoundary module={module}>
            <BrokenModule />
          </ModulePreviewBoundary>
          <p>Other module</p>
        </>
      )

      const warning = screen.getByRole('alert')
      expect(warning).toHaveTextContent('Fehler im Modul "Kontakt aufnehmen"')
      expect(warning).toHaveTextContent('Modultyp: contact')
      expect(warning).toHaveTextContent('Modulschlüssel: contact-module-key')
      expect(warning).toHaveTextContent("reading '_ref'")
      expect(screen.getByText('Other module')).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Nochmals versuchen' })
      ).toBeInTheDocument()
    } finally {
      consoleError.mockRestore()
    }
  })

  it('retries rendering when updated CMS data arrives', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const { rerender } = render(
        <ModulePreviewBoundary module={module}>
          <BrokenModule />
        </ModulePreviewBoundary>
      )
      expect(screen.getByRole('alert')).toBeInTheDocument()

      rerender(
        <ModulePreviewBoundary module={{ ...module }}>
          <p>Fixed module</p>
        </ModulePreviewBoundary>
      )

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByText('Fixed module')).toBeInTheDocument()
    } finally {
      consoleError.mockRestore()
    }
  })
})
