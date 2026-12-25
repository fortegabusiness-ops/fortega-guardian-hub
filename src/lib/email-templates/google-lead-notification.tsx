import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  name?: string
  email?: string
  phone?: string
  city?: string
  isTest?: boolean
  campaignName?: string
  adGroupName?: string
  campaignId?: string
  adGroupId?: string
}

const GoogleLeadNotification = ({ name, email, phone, city, isTest, campaignName, adGroupName, campaignId, adGroupId }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New quote request from your Google ad{name ? ` — ${name}` : ''}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={heading}>{isTest ? 'TEST — ' : ''}New Quote Request from Google Ad</Heading>
        <Text style={note}>Sent through the "Request a Free Quote" form shown inside your Google Search ad.</Text>
        <Text style={row}><strong>Campaign:</strong> {campaignName || 'Not provided by Google'}</Text>
        <Text style={row}><strong>Ad group / service:</strong> {adGroupName || 'Not provided by Google'}</Text>
        <Text style={note}>Google campaign ID: {campaignId || '—'} · Ad group ID: {adGroupId || '—'}</Text>
        <Text style={row}><strong>Name:</strong> {name || '—'}</Text>
        <Text style={row}><strong>Email:</strong> {email || '—'}</Text>
        <Text style={row}><strong>Phone:</strong> {phone || '—'}</Text>
        <Text style={row}><strong>City:</strong> {city || '—'}</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: GoogleLeadNotification,
  subject: (data: Record<string, any>) =>
    `${data?.isTest ? 'TEST: ' : ''}New Google ad quote request — ${data?.adGroupName || data?.campaignName || 'Source not provided'} — ${data?.name || 'a searcher'}`,
  displayName: 'Google ad quote form notification',
  previewData: {
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '416-555-0100',
    city: 'Toronto',
    isTest: false,
    campaignName: 'Commercial Security Systems',
    adGroupName: 'Commercial CCTV',
    campaignId: '24609646760',
    adGroupId: '202390765829',
  },
  to: 'info@fortega.ca',
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Arial, sans-serif' }
const container = { padding: '20px 25px' }
const heading = { fontSize: '20px', margin: '0 0 12px' }
const note = { fontSize: '13px', lineHeight: '1.5', margin: '0 0 14px', color: '#555555' }
const row = { fontSize: '14px', lineHeight: '1.5', margin: '0 0 6px' }
