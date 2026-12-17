import React from 'react'
import { Body, Container, Head, Heading, Html, Link, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  outcome?: 'published' | 'held' | 'failed'
  title?: string
  articleUrl?: string
  portalUrl?: string
  reasons?: string[]
}

const HEADINGS = {
  published: 'A new article was published',
  held: 'A new article is waiting for your review',
  failed: 'The article automation stopped',
}

const ArticlePipelineNotice = ({ outcome = 'held', title, articleUrl, portalUrl, reasons = [] }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{HEADINGS[outcome]}{title ? `: ${title}` : ''}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>{HEADINGS[outcome]}</Heading>
        {title ? <Text style={row}><strong>{title}</strong></Text> : null}
        {outcome === 'published' && articleUrl ? (
          <Text style={row}>It passed every automatic check and is live at <Link href={articleUrl}>{articleUrl}</Link>. Google and Bing were notified.</Text>
        ) : null}
        {outcome === 'held' ? <Text style={row}>It was not published. Reason:</Text> : null}
        {reasons.map((reason) => <Text key={reason} style={row}>• {reason}</Text>)}
        {portalUrl ? <Text style={row}>Open it in your portal: <Link href={portalUrl}>{portalUrl}</Link></Text> : null}
        <Text style={small}>You can unpublish any article from the portal at any time.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ArticlePipelineNotice,
  subject: (data: Record<string, any>) => `${HEADINGS[(data?.outcome as keyof typeof HEADINGS) ?? 'held'] ?? HEADINGS.held}${data?.title ? `: ${data.title}` : ''}`,
  displayName: 'Article automation notice',
  previewData: { outcome: 'held', title: 'Sample article title', portalUrl: 'https://fortega.ca/portal/automation', reasons: ['Search title fits (61 characters)'] },
  to: 'info@fortega.ca',
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px' }
const heading = { fontSize: '20px', margin: '0 0 12px' }
const row = { fontSize: '14px', lineHeight: '1.6', margin: '0 0 8px' }
const small = { fontSize: '12px', lineHeight: '1.5', color: '#666666', margin: '16px 0 0' }
