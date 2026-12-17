import type { BlockStyleProps } from 'sanity'

export function QuoteStyle({ children }: BlockStyleProps) {
  return (
    <blockquote
      style={{
        margin: 0,
        paddingLeft: '1em',
        borderLeft: '3px solid currentColor',
        fontStyle: 'italic',
      }}
    >
      {children}
    </blockquote>
  )
}
