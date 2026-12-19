// "Build my plan": send the answers and pipeline figures to HubSpot and enquiries@talvara.io.
import {
  cleanAnswers,
  emailEnabled,
  hubspotCreatePlan,
  hubspotEnabled,
  json,
  readBody,
  sendEnquiryEmail,
} from './_lib/leads.js'

export async function POST(request) {
  const body = await readBody(request)
  const lead = cleanAnswers(body?.answers)
  if (!lead) return json({ error: 'Invalid answers' }, 400)

  const tasks = []
  if (hubspotEnabled()) tasks.push(['hubspot', hubspotCreatePlan(lead)])
  else console.warn('HubSpot is not configured; skipping.')
  if (emailEnabled()) tasks.push(['email', sendEnquiryEmail(lead)])
  else console.warn('Email is not configured; skipping.')

  const results = await Promise.allSettled(tasks.map(([, task]) => task))
  const ids = {}
  let delivered = 0
  results.forEach((result, index) => {
    const [name] = tasks[index]
    if (result.status === 'fulfilled') {
      delivered += 1
      if (name === 'hubspot') Object.assign(ids, result.value)
    } else {
      console.error(`Revenue plan ${name} failed:`, result.reason)
    }
  })

  if (!delivered) return json({ error: 'Plan could not be delivered' }, 502)
  return json({ ok: true, ...ids, plan: lead.plan })
}
