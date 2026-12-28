import {defineArrayMember, defineField, defineType} from 'sanity'
import {guideCategories} from '@/lib/guide-categories'

export const guideType = defineType({
  name: 'guide',
  title: 'Guide',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Title', type: 'string', validation: (rule) => rule.required().max(100)}),
    defineField({
      name: 'slug', title: 'URL slug', type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category', title: 'Category', type: 'string',
      options: {list: [...guideCategories]},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'excerpt', title: 'Short introduction', type: 'text', rows: 3,
      validation: (rule) => rule.required().max(240),
    }),
    defineField({
      name: 'coverImage', title: 'Cover image', type: 'image', options: {hotspot: true},
      description: 'Use your own, licensed, or permission-cleared imagery.',
      fields: [
        defineField({name: 'alt', title: 'Alt text', type: 'string', validation: (rule) => rule.required()}),
        defineField({name: 'credit', title: 'Photo credit', type: 'string'}),
        defineField({name: 'sourceUrl', title: 'Photo source', type: 'url', validation: (rule) => rule.uri({scheme: ['https', 'http']})}),
      ],
    }),
    defineField({name: 'authorName', title: 'Author', type: 'string', initialValue: 'Toronto Discounts', validation: (rule) => rule.required()}),
    defineField({name: 'publishedAt', title: 'Publish date', type: 'datetime', initialValue: () => new Date().toISOString(), validation: (rule) => rule.required()}),
    defineField({name: 'reviewedAt', title: 'Last reviewed', type: 'datetime', description: 'Update this only when the article has genuinely been reviewed.'}),
    defineField({
      name: 'body', title: 'Article', type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}, {title: 'Heading 2', value: 'h2'}, {title: 'Heading 3', value: 'h3'}, {title: 'Quote', value: 'blockquote'}],
          lists: [{title: 'Bullet', value: 'bullet'}, {title: 'Numbered', value: 'number'}],
          marks: {
            decorators: [{title: 'Bold', value: 'strong'}, {title: 'Italic', value: 'em'}],
            annotations: [
              defineArrayMember({
                name: 'link', title: 'Link', type: 'object',
                fields: [defineField({name: 'href', title: 'URL', type: 'url', validation: (rule) => rule.required().uri({scheme: ['https', 'http'], allowRelative: true})})],
              }),
            ],
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'relatedMode', title: 'Related Finds', type: 'string', initialValue: 'manual',
      description: 'Use automatic mode for evergreen guides. For a roundup tied to specific dates, choose handpicked Finds.',
      options: {list: [
        {title: 'Handpicked Finds', value: 'manual'},
        {title: 'Next seven days', value: 'this-week'},
        {title: 'This weekend', value: 'this-weekend'},
        {title: 'Current freebies & free events', value: 'freebies'},
        {title: 'Current deals', value: 'deals'},
        {title: 'Current pop-ups', value: 'pop-ups'},
        {title: 'None', value: 'none'},
      ]},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'relatedFinds', title: 'Handpicked Finds', type: 'array',
      of: [defineArrayMember({type: 'reference', to: [{type: 'find'}], weak: true})],
      hidden: ({document}) => document?.relatedMode !== 'manual',
      validation: (rule) => rule.max(12).unique(),
    }),
    defineField({name: 'seoTitle', title: 'SEO title (optional)', type: 'string', validation: (rule) => rule.max(70)}),
    defineField({name: 'seoDescription', title: 'SEO description (optional)', type: 'text', rows: 2, validation: (rule) => rule.max(160)}),
  ],
  orderings: [{title: 'Newest first', name: 'newest', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'category', media: 'coverImage'}},
})
