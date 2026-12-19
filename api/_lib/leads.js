// Server-side helpers for the revenue plan flow. Files under api/_lib are not
// deployed as functions.
//
// Environment variables (each integration is skipped when its variables are unset):
//   HUBSPOT_ACCESS_TOKEN            private app token (crm.objects.contacts/deals write)
//   HUBSPOT_PIPELINE_ID             deal pipeline id (defaults to "default")
//   HUBSPOT_STAGE_PLAN_GENERATED    deal stage id for "Plan generated"
//   HUBSPOT_STAGE_ACCESS_REQUESTED  deal stage id for "Access requested"
//   RESEND_API_KEY, PLAN_EMAIL_FROM email to enquiries@talvara.io via Resend
//   AIRTABLE_TOKEN, AIRTABLE_BASE_ID, AIRTABLE_TABLE (defaults to "Clients")

import {
  calculatePlan,
  contractValueOptions,
  goalOptions,
  regionOptions,
  sellerOptions,
  serviceOptions,
  signerOptions,
} from '../../src/lib/revenuePlan.js'

const ENQUIRIES_EMAIL = 'enquiries@talvara.io'
const HUBSPOT_API = 'https://api.hubapi.com'

const text = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const pick = (value, options) => (options.includes(value) ? value : '')
const pickMany = (value, options) =>
  Array.isArray(value) ? value.filter((item) => options.includes(item)) : []

export function json(body, status = 200) {
  return Response.json(body, { status })
}

export async function readBody(request) {
  try {
    return await request.json()
  } catch {
    return null
  }
}

// Only accept known fields and options; recompute the maths rather than trusting the client.
export function cleanAnswers(raw) {
  if (!raw || typeof raw !== 'object') return null
  const answers = {
    name: text(raw.name, 120),
    company: text(raw.company, 160),
    website: text(raw.website, 200),
    service: pick(raw.service, serviceOptions),
    signers: pickMany(raw.signers, signerOptions),
    regions: pickMany(raw.regions, regionOptions),
    contractValue: pick(raw.contractValue, contractValueOptions.map((option) => option.label)),
    goal: pick(raw.goal, goalOptions.map((option) => option.label)),
    seller: pick(raw.seller, sellerOptions),
  }
  if (!answers.name || !answers.company || !answers.service) return null
  const plan = calculatePlan(answers.contractValue, answers.goal)
  if (!plan) return null
  return { answers, plan }
}

export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) && value.length <= 254
}

export function summarise({ answers, plan }, email) {
  return [
    `Name: ${answers.name}`,
    `Company: ${answers.company}`,
    `Website: ${answers.website || '-'}`,
    email ? `Work email: ${email}` : null,
    `Provides: ${answers.service}`,
    `Who signs contracts: ${answers.signers.join(', ') || '-'}`,
    `Regions: ${answers.regions.join(', ') || '-'}`,
    `Average annual contract value: ${answers.contractValue}`,
    `New contract value to win (12 months): ${answers.goal}`,
    `Who sells today: ${answers.seller}`,
    `Contracts needed: ${plan.deals}`,
    `Meetings a month: ${plan.meetingsPerMonth}`,
    `Crews needed: ${plan.crews}`,
  ]
    .filter(Boolean)
    .join('\n')
}

async function hubspot(path, method, body) {
  const response = await fetch(`${HUBSPOT_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(`HubSpot ${method} ${path} failed: ${response.status} ${data.message || ''}`)
    error.status = response.status
    throw error
  }
  return data
}

function splitName(name) {
  const [firstname, ...rest] = name.split(/\s+/)
  return { firstname, lastname: rest.join(' ') }
}

function contactProperties(answers) {
  return {
    ...splitName(answers.name),
    company: answers.company,
    ...(answers.website ? { website: answers.website } : {}),
  }
}

function dealProperties(lead, stage, email) {
  const goal = goalOptions.find((option) => option.label === lead.answers.goal)
  return {
    dealname: `${lead.answers.company} - revenue plan`,
    pipeline: process.env.HUBSPOT_PIPELINE_ID || 'default',
    dealstage: stage,
    amount: String(goal.value),
    description: summarise(lead, email),
  }
}

export const hubspotEnabled = () =>
  Boolean(process.env.HUBSPOT_ACCESS_TOKEN && process.env.HUBSPOT_STAGE_PLAN_GENERATED)

// "Build my plan": new contact and deal at "Plan generated".
export async function hubspotCreatePlan(lead) {
  const contact = await hubspot('/crm/v3/objects/contacts', 'POST', {
    properties: contactProperties(lead.answers),
  })
  const deal = await hubspot('/crm/v3/objects/deals', 'POST', {
    properties: dealProperties(lead, process.env.HUBSPOT_STAGE_PLAN_GENERATED),
    associations: [
      {
        to: { id: contact.id },
        // 3 = deal to contact
        types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 3 }],
      },
    ],
  })
  return { contactId: contact.id, dealId: deal.id }
}

async function findContactByEmail(email) {
  const result = await hubspot('/crm/v3/objects/contacts/search', 'POST', {
    filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
    limit: 1,
  })
  return result.results?.[0]?.id
}

// "Request access": add the email to the contact and move the deal on.
export async function hubspotRequestAccess(lead, email, ids = {}) {
  const stage = process.env.HUBSPOT_STAGE_ACCESS_REQUESTED || process.env.HUBSPOT_STAGE_PLAN_GENERATED
  const validId = (id) => (typeof id === 'string' && /^\d+$/.test(id) ? id : null)
  let contactId = validId(ids.contactId)
  let dealId = validId(ids.dealId)

  if (!contactId || !dealId) {
    // The plan step didn't reach HubSpot, so create everything now.
    const created = await hubspotCreatePlan(lead)
    contactId = created.contactId
    dealId = created.dealId
  }

  try {
    await hubspot(`/crm/v3/objects/contacts/${contactId}`, 'PATCH', { properties: { email } })
  } catch (error) {
    if (error.status !== 409) throw error
    // The email already belongs to another contact: link the deal to that one too.
    const existingId = await findContactByEmail(email)
    if (existingId) {
      await hubspot(
        `/crm/v4/objects/deals/${dealId}/associations/default/contacts/${existingId}`,
        'PUT',
      )
    }
  }

  await hubspot(`/crm/v3/objects/deals/${dealId}`, 'PATCH', {
    properties: { dealstage: stage, description: summarise(lead, email) },
  })
  return { contactId, dealId }
}

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.PLAN_EMAIL_FROM)

export async function sendEnquiryEmail(lead) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.PLAN_EMAIL_FROM,
      to: [ENQUIRIES_EMAIL],
      subject: `Revenue plan: ${lead.answers.company} (${lead.answers.name})`,
      text: `A visitor built a revenue plan on talvara.io.\n\n${summarise(lead)}`,
    }),
  })
  if (!response.ok) throw new Error(`Resend failed: ${response.status} ${await response.text()}`)
}

export const airtableEnabled = () => Boolean(process.env.AIRTABLE_TOKEN && process.env.AIRTABLE_BASE_ID)

export async function createAirtableClient(lead, email, ids = {}) {
  const table = encodeURIComponent(process.env.AIRTABLE_TABLE || 'Clients')
  const { answers, plan } = lead
  const response = await fetch(`https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}/${table}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.AIRTABLE_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      typecast: true,
      records: [
        {
          fields: {
            Name: answers.name,
            Company: answers.company,
            Website: answers.website,
            'Work email': email,
            'What they provide': answers.service,
            'Who signs contracts': answers.signers.join(', '),
            Regions: answers.regions.join(', '),
            'Average contract value': answers.contractValue,
            'Contract goal': answers.goal,
            'Who sells today': answers.seller,
            'Contracts needed': plan.deals,
            'Meetings a month': plan.meetingsPerMonth,
            'Crews needed': plan.crews,
            'HubSpot contact ID': ids.contactId || '',
            'HubSpot deal ID': ids.dealId || '',
            Status: 'Access requested',
          },
        },
      ],
    }),
  })
  if (!response.ok) throw new Error(`Airtable failed: ${response.status} ${await response.text()}`)
}
