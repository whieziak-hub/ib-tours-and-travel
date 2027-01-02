import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

const singletons = ['settings', 'hero', 'packages', 'services', 'gallery', 'reviews']

export default defineConfig({
  name: 'default',
  title: 'IB Tours and Travel',
  projectId: 'xtq9gri5',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Website Content')
          .items([
            ...singletons.map((id) =>
              S.listItem()
                .title(id[0].toUpperCase() + id.slice(1))
                .id(id)
                .child(S.document().schemaType(id).documentId(id)),
            ),
            S.divider(),
            S.documentTypeListItem('blog').title('Blog Articles'),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({schemaType}) => !singletons.includes(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletons.includes(context.schemaType)
        ? input.filter(({action}) => action !== 'duplicate' && action !== 'delete')
        : input,
  },
})
