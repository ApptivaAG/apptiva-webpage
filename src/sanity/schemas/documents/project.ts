import { defineArrayMember, defineField, defineType } from 'sanity'
import { QuoteStyle } from '../../components/quote-style'

export default defineType({
  name: 'project',
  title: 'Projekt',
  type: 'document',
  fields: [
    defineField({
      name: 'projectName',
      title: 'Name',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'projectName',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'image',
      title: 'Bild Vorschau',
      type: 'imageWithAlt',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'imageHeader',
      title: 'Bild Header',
      type: 'imageWithAlt',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'order',
      title: 'Reihenfolge',
      type: 'number',
    }),
    defineField({
      name: 'description',
      title: 'Beschreibung',
      type: 'string',
    }),
    defineField({
      name: 'meta',
      title: 'SEO Metadata',
      type: 'meta',
      description:
        'Meta-Titel und -Beschreibung für Suchmaschinen. Falls leer, werden Name und Beschreibung verwendet.',
    }),
    defineField({
      name: 'link',
      title: 'Link zum Projekt',
      type: 'string',
    }),
    defineField({
      name: 'customer',
      title: 'Kunde',
      type: 'string',
    }),
    defineField({
      name: 'customerRef',
      title: 'Kunde',
      type: 'reference',
      // @ts-ignore
      to: { type: 'customer' },
    }),
    defineField({
      name: 'tasks',
      title: 'Aufgaben',
      type: 'string',
    }),
    defineField({
      name: 'technologies',
      title: 'Technologien',
      type: 'string',
    }),
    defineField({
      name: 'time',
      title: 'Zeitraum',
      type: 'string',
    }),
    defineField({
      name: 'content',
      title: 'Inhalt',
      type: 'array',
      // @ts-ignore
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'H1', value: 'h1' },
            { title: 'H2', value: 'h2' },
            { title: 'H3', value: 'h3' },
            { title: 'H4', value: 'h4' },
            { title: 'H5', value: 'h5' },
            { title: 'H6', value: 'h6' },
            { title: 'Quote', value: 'blockquote', component: QuoteStyle },
          ],
        }),
        defineArrayMember({
          type: 'image',
        }),
      ],
    }),
    defineField({
      name: 'contactPerson',
      title: 'Kontaktperson',
      type: 'reference',
      // @ts-ignore
      to: [defineArrayMember({ type: 'person' })],
    }),
    defineField({
      name: 'callToAction',
      title: 'Call To Action',
      type: 'array',
      // @ts-ignore
      of: [
        defineArrayMember({
          type: 'block',
        }),
      ],
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      // @ts-ignore
      of: [
        {
          type: 'reference',
          to: [{ type: 'tag' }],
        },
      ],
    }),
  ],
  orderings: [
    {
      title: 'Project Name',
      name: 'projectName',
      by: [
        {
          field: 'projectName',
          direction: 'asc',
        },
      ],
    },
  ],
})
