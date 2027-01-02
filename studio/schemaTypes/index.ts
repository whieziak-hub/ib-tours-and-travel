import {defineArrayMember, defineField, defineType} from 'sanity'

const str = (name: string, title: string, required = false) =>
  defineField({name, title, type: 'string', validation: required ? (r) => r.required() : undefined})
const txt = (name: string, title: string, required = false) =>
  defineField({name, title, type: 'text', rows: 4, validation: required ? (r) => r.required() : undefined})
const img = (name: string, title: string) =>
  defineField({name, title, type: 'image', options: {hotspot: true}})

const settings = defineType({
  name: 'settings', title: 'Site Settings & About', type: 'document',
  fields: [
    str('business_name', 'Business Name', true),
    str('legal_name', 'Legal Name', true),
    str('tagline', 'Tagline'),
    str('seo_title', 'SEO Title'),
    txt('seo_description', 'SEO Description'),
    str('area', 'Area'),
    str('hours', 'Opening Hours'),
    str('phone', 'Phone'),
    str('phone2', 'Second Phone'),
    str('whatsapp', 'WhatsApp Number (international format)'),
    str('email', 'Email'),
    txt('address', 'Address'),
    defineField({
      name: 'about', title: 'About Us', type: 'object',
      fields: [
        img('image', 'Image'),
        str('image_alt', 'Image Alt Text'),
        str('title', 'Heading', true),
        txt('text', 'Description', true),
        defineField({
          name: 'stats', title: 'Statistics', type: 'array',
          of: [defineArrayMember({type: 'object', fields: [str('value', 'Value', true), str('label', 'Label', true)]})],
        }),
      ],
    }),
    txt('social_intro', 'Social Intro'),
    defineField({
      name: 'socials', title: 'Social Links', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'platform', title: 'Platform', type: 'string',
            options: {list: ['instagram', 'facebook', 'x', 'tiktok', 'youtube']}}),
          str('handle', 'Handle'),
          str('url', 'URL', true),
        ],
      })],
    }),
    txt('footer_text', 'Footer Text'),
  ],
})

const hero = defineType({
  name: 'hero', title: 'Homepage Hero Slides', type: 'document',
  fields: [
    str('button_label', 'Button Label', true),
    str('button_link', 'Button Link', true),
    str('trust_line', 'Trust Line'),
    defineField({
      name: 'slides', title: 'Slides', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [img('image', 'Background Image'), str('eyebrow', 'Eyebrow', true),
          str('heading', 'Heading', true), txt('text', 'Text', true)],
      })],
    }),
  ],
})

const packages = defineType({
  name: 'packages', title: 'Tour Packages', type: 'document',
  fields: [
    str('title', 'Section Title', true),
    txt('intro', 'Introduction', true),
    str('default_filter', 'Default Filter'),
    defineField({
      name: 'packages', title: 'Packages', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          str('name', 'Package Name', true),
          str('region', 'Region', true),
          img('image', 'Image'),
          str('emoji', 'Emoji'),
          defineField({name: 'sample', title: 'Sample Package', type: 'boolean', initialValue: false}),
          txt('summary', 'Summary', true),
          defineField({name: 'price', title: 'Adult Price (NGN)', type: 'number', validation: (r) => r.required().integer()}),
          defineField({name: 'child_price', title: 'Child Price (NGN)', type: 'number', validation: (r) => r.integer()}),
          str('duration', 'Duration', true),
          str('group', 'Group', true),
          str('meeting_point', 'Meeting Point', true),
          defineField({
            name: 'itinerary', title: 'Itinerary', type: 'array',
            of: [defineArrayMember({type: 'object', fields: [str('time', 'Time', true), txt('activity', 'Activity', true)]})],
          }),
          defineField({name: 'included', title: "What's Included", type: 'array', of: [defineArrayMember({type: 'string'})]}),
          defineField({name: 'excluded', title: "What's Excluded", type: 'array', of: [defineArrayMember({type: 'string'})]}),
        ],
      })],
    }),
  ],
})

const services = defineType({
  name: 'services', title: 'Services', type: 'document',
  fields: [
    str('title', 'Section Title', true),
    txt('intro', 'Introduction', true),
    defineField({
      name: 'items', title: 'Service Items', type: 'array',
      of: [defineArrayMember({type: 'object', fields: [str('title', 'Title', true), txt('text', 'Description', true), str('icon', 'Icon')]})],
    }),
  ],
})

const gallery = defineType({
  name: 'gallery', title: 'Photo & Video Gallery', type: 'document',
  fields: [
    str('title', 'Gallery Title', true),
    txt('intro', 'Introduction'),
    defineField({name: 'preview_count', title: 'Homepage Preview Count', type: 'number', initialValue: 4, validation: (r) => r.integer()}),
    defineField({
      name: 'items', title: 'Gallery Media', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'media_type', title: 'Media Type', type: 'string', initialValue: 'image',
            options: {list: [{title: 'Photo', value: 'image'}, {title: 'Video', value: 'video'}], layout: 'radio'}}),
          {...img('image', 'Upload Photo'), hidden: ({parent}) => parent?.media_type !== 'image'},
          defineField({name: 'video', title: 'Upload Video', type: 'file',
            options: {accept: 'video/*'}, hidden: ({parent}) => parent?.media_type !== 'video'}),
          img('poster', 'Video Thumbnail'),
          str('caption', 'Caption', true),
        ],
        preview: {select: {title: 'caption', subtitle: 'media_type', media: 'image'}},
      })],
    }),
  ],
})

const reviews = defineType({
  name: 'reviews', title: 'Traveller Reviews', type: 'document',
  fields: [
    str('title', 'Section Title', true),
    defineField({
      name: 'reviews', title: 'Reviews', type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          str('name', 'Name', true),
          defineField({name: 'rating', title: 'Rating', type: 'number', validation: (r) => r.required().integer().min(1).max(5)}),
          defineField({name: 'sample', title: 'Sample Review', type: 'boolean', initialValue: false}),
          txt('text', 'Review Text', true),
        ],
      })],
    }),
  ],
})

const blog = defineType({
  name: 'blog', title: 'Blog Article', type: 'document',
  fields: [
    str('title', 'Title', true),
    defineField({name: 'slug', title: 'URL Slug', type: 'slug',
      options: {source: 'title', maxLength: 96}, validation: (r) => r.required()}),
    defineField({name: 'date', title: 'Publication Date', type: 'datetime', validation: (r) => r.required()}),
    str('author', 'Author'),
    img('image', 'Featured Image'),
    txt('summary', 'Summary', true),
    defineField({name: 'draft', title: 'Draft', type: 'boolean', initialValue: false}),
    defineField({name: 'body', title: 'Article Body (Markdown)', type: 'text', rows: 20, validation: (r) => r.required()}),
  ],
  preview: {select: {title: 'title', subtitle: 'date', media: 'image'}},
})

export const schemaTypes = [settings, hero, packages, services, gallery, reviews, blog]
