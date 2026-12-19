// "Request access": add the work email to HubSpot, move the deal to
// "Access requested" and create the client record in Airtable.
import {
  airtableEnabled,
  cleanAnswers,
  createAirtableClient,
  hubspotEnabled,
  hubspotRequestAccess,
  isEmail,
  json,
  readBody,
} from './_lib/leads.js'

export async function POST(request) {
  const body = await readBody(request)
  const lead = cleanAnswers(body?.answers)
  if (!lead) return json({ error: 'Invalid answers' }, 400)
  if (!isEmail(body.email)) return json({ error: 'Invalid email' }, 400)
  if (body.consent !== true) return json({ error: 'Consent required' }, 400)

  const email = body.email.trim()
  let ids = { contactId: body.contactId, dealId: body.dealId }
  let delivered = 0

  if (hubspotEnabled()) {
    try {
      ids = await hubspotRequestAccess(lead, email, ids)
      delivered += 1
    } catch (error) {
      console.error('Access request HubSpot failed:', error)
    }
  } else {
    console.warn('HubSpot is not configured; skipping.')
  }

  if (airtableEnabled()) {
    try {
      await createAirtableClient(lead, email, ids)
      delivered += 1
    } catch (error) {
      console.error('Access request Airtable failed:', error)
    }
  } else {
    console.warn('Airtable is not configured; skipping.')
  }

  if (!delivered) return json({ error: 'Access request could not be delivered' }, 502)
  return json({ ok: true })
}
