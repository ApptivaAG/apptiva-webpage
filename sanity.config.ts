/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `/app/studio/[[...index]]/page.tsx` route
 */

import { StreamLanguage } from '@codemirror/language'
import { codeInput } from '@sanity/code-input'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'
import { visionTool } from '@sanity/vision'
import { FaAddressCard, FaHome, FaNewspaper } from 'react-icons/fa'
import { defineConfig } from 'sanity'
import { presentationTool } from 'sanity/presentation'
import { structureTool } from 'sanity/structure'
import { media } from 'sanity-plugin-media'
import { apiVersion, dataset, projectId } from './src/sanity/env'
import { schema } from './src/sanity/schema'
import { blogStatsTool } from './src/sanity/tools/blog-stats'

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schema' folder
  schema,
  plugins: [
    structureTool({
      structure: (S, context) =>
        S.list()
          .title('Content')
          .items([
            S.listItem()
              .title('Startseite')
              .child(
                S.editor()
                  .schemaType('homepage')
                  .documentId('homepage')
                  .title('Startseite')
              )
              .icon(FaHome),
            S.listItem()
              .title('Über Apptiva Seite')
              .child(
                S.editor()
                  .schemaType('about-page')
                  .documentId('about-page')
                  .title('Über Apptiva Seite')
              )
              .icon(FaAddressCard),
            S.listItem()
              .title('Media Page')
              .child(
                S.editor()
                  .schemaType('media-page')
                  .documentId('media-page')
                  .title('Media Page')
              )
              .icon(FaNewspaper),

            orderableDocumentListDeskItem({
              type: 'person',
              id: 'team-order',
              title: 'Team',
              createIntent: true,
              S,
              // Always include both copies so dragging also updates existing drafts.
              context: Object.assign({}, context, {
                perspectiveStack: ['drafts'],
              }),
            }),

            // Exclude singleton types and people, which use the sortable list above.
            ...S.documentTypeListItems().filter(
              (listItem) =>
                !['homepage', 'about-page', 'media-page', 'person'].includes(
                  String(listItem.getId())
                )
            ),
          ]),
    }),
    // Vision is a tool that lets you query your content with GROQ in the studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({ defaultApiVersion: apiVersion }),
    media(),
    presentationTool({
      previewUrl: {
        draftMode: {
          enable: '/api/draft-mode/enable',
        },
      },
    }),
    codeInput({
      codeModes: [
        {
          name: 'rust',
          // dynamic import so the language is only be loaded on demand
          loader: () =>
            import('@codemirror/legacy-modes/mode/rust').then(({ rust }) =>
              StreamLanguage.define(rust)
            ),
        },
      ],
    }),
  ],
  tools: [blogStatsTool()],
})
