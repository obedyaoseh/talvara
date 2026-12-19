// Shared by the revenue plan flow (browser) and the /api handlers, so the
// options, prices and pipeline maths only live in one place.

// Change prices here. They are only ever shown on the plan screen.
export const planPricing = {
  pilotTotal: 5907,
  pilotMonthly: 1969,
  ongoingMonthlyPerCrew: 2657,
  inHouseAnnual: '£52k–£68k',
  inHouseRamp: '8–12 weeks',
  included: [
    'Playbook',
    'Managed SDR',
    'AI agents',
    'Client portal',
    'Weekly reports',
    'Free replacement guarantee',
  ],
}

export const serviceOptions = [
  'Security',
  'Facilities management',
  'Commercial cleaning',
  'Maintenance and building services',
  'Other',
]

export const signerOptions = [
  'Facilities managers',
  'Property and estates managers',
  'Office and operations managers',
  'Procurement',
  'Business owners',
]

export const regionOptions = [
  'London',
  'South East',
  'Midlands',
  'North',
  'Scotland',
  'Wales',
  'UK-wide',
]

// value = band midpoint used in the pipeline maths
export const contractValueOptions = [
  { label: 'Under £10k', value: 5000 },
  { label: '£10k–£50k', value: 30000 },
  { label: '£50k–£150k', value: 100000 },
  { label: '£150k+', value: 200000 },
]

export const goalOptions = [
  { label: '£100k', value: 100000 },
  { label: '£250k', value: 250000 },
  { label: '£500k', value: 500000 },
  { label: '£1M+', value: 1000000 },
]

export const sellerOptions = [
  'Owner or MD sells',
  'We have a bid or sales manager',
  'We rely on referrals and tenders',
]

export const defaultContractValue = '£10k–£50k'
export const defaultGoal = '£250k'

// Buyers shown on the plan are the same for everyone.
export const planTargets = [
  'Facilities managers',
  'Property and estates managers',
  'Procurement leads',
]

export const MEETINGS_PER_DEAL = 8
export const MEETINGS_PER_CREW = 12

export function calculatePlan(contractValueLabel, goalLabel) {
  const contract = contractValueOptions.find((option) => option.label === contractValueLabel)
  const goal = goalOptions.find((option) => option.label === goalLabel)
  if (!contract || !goal) return null

  const deals = Math.ceil(goal.value / contract.value)
  const meetingsPerMonth = Math.ceil((deals * MEETINGS_PER_DEAL) / 12)
  const crews = Math.max(1, Math.ceil(meetingsPerMonth / MEETINGS_PER_CREW))

  return { deals, meetingsPerMonth, crews }
}

export function formatGBP(value) {
  return `£${value.toLocaleString('en-GB')}`
}
