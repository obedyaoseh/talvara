import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Card } from './components/ui/card'
import { Input } from './components/ui/input'
import { Select } from './components/ui/select'
import { Textarea } from './components/ui/textarea'
import {
  calculatePlan,
  contractValueOptions,
  defaultContractValue,
  defaultGoal,
  formatGBP,
  goalOptions,
  planPricing,
  planTargets,
  regionOptions,
  sellerOptions,
  serviceOptions,
  signerOptions,
} from './lib/revenuePlan'
import { getPageMeta, normalisePath, pageMeta, SITE_URL } from './pageMeta'
import './App.css'

const CALENDLY_URL = 'https://calendly.com/talvara'
const PLAN_URL = '/revenue-plan'
const PLAN_CTA = 'Get my revenue plan'
const CONTACT_EMAIL = 'enquiries@talvara.io'
const CURRENT_YEAR = new Date().getFullYear()
const GOOGLE_FORM_ACTION =
  'https://docs.google.com/forms/d/e/1FAIpQLSe7cvAf0WTxd3IXPTxhc9Cui0Yb3Uj4162IUIqER49F9uFqfw/formResponse'
const googleFormFields = {
  firstName: 'entry.1902457185',
  lastName: 'entry.1853011576',
  email: 'entry.124667748',
  company: 'entry.1238528478',
  role: 'entry.1096991086',
  stage: 'entry.541976643',
  situation: 'entry.1895594218',
  message: 'entry.1259541258',
}

const companyStageOptions = [
  ['Pre-Seed/Idea Stage', 'Pre-Seed'],
  ['Seed/Early Revenue', 'Seed'],
  ['Series A/Growth Stage', 'Series A'],
  ['Series B+/Scaling Stage', 'Series B'],
  ['Established/Mature Business', 'Other'],
]

const outboundSituationOptions = [
  ['Just starting (no process yet)', 'No SDR yet'],
  ['Inconsistent/Experimental process', 'Have SDR not working'],
  ['Established, but underperforming', 'Scaling team'],
  ['High-performing and looking to optimize', 'Other'],
]

const navLinks = [
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'The Platform', href: '/how-it-works' },
  { label: 'Pricing', href: PLAN_URL },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

const stats = [
  ['7 days', 'Contract to SDR deployed'],
  ['Day 12', 'Outbound live'],
  ['RRS 7.0+', 'Minimum before deployment'],
  ['Playbook first', 'Built and signed off before the first call'],
]

const crewAgents = ['Research', 'Enrich', 'Sequence', 'Signals']

const howSteps = [
  ['Revenue plan', 'Tell us who you sell to and your goals. We map your market and the contracts worth chasing.'],
  ['Playbook', "Before any outreach, we build your playbook: target accounts, buyer personas, messaging, objection handling and call scripts. It's yours to keep."],
  ['Crew', 'We match an SDR to your market using our Revenue Readiness Score, then set up the AI agents they run for research, enrichment, sequencing and buying signals.'],
  ['Launch', 'Outbound goes live by day 12 across calls, email and LinkedIn, with KPIs agreed upfront.'],
  ['Report', 'Weekly Monday reports and a live client portal from day one.'],
]

const logos = [
  {
    name: 'Self-Leadership Training with Lauren Cartigny',
    src: '/logos/self-science-lab.png',
    invert: true,
  },
  {
    name: 'Shift Left Jamaica',
    src: '/logos/shift-left-jamaica.png',
  },
  {
    name: 'TalentMatched',
    src: '/logos/talentmatched.svg',
    invert: true,
  },
  {
    name: 'Crucible International Inc.',
    src: '/logos/crucible-international.png',
  },
  {
    name: 'United Nations ITC',
    src: '/logos/international-trade-centre.svg',
  },
  {
    name: 'Battleground',
    src: '/logos/battleground.png',
  },
]

const testimonials = [
  {
    quote:
      'A tailored sales programme that helped organisations rethink their approach, restructure their commercial teams, and build the foundations for sustained revenue growth.',
    name: 'Milou Van Bruggen',
    title: 'Associate Programme Officer, Tech Sector Development',
    company: 'International Trade Centre (UN ITC)',
    logo: 'ITC',
    image: '/testimonials/milou-van-bruggen.webp',
  },
  {
    quote:
      'Practical, curated sessions on selling into the UK market - with the strategic clarity and market entry frameworks our teams had been missing.',
    name: 'Haifa Ben Salem',
    title: 'Portfolio Manager',
    company: 'United Nations ITC',
    logo: 'UN ITC',
    image: '/testimonials/haifa-ben-salem.webp',
  },
  {
    quote:
      'Brought structure and clarity to our GTM and translated a complex proposition into a scalable, executable plan.',
    name: 'Eli Goldberg',
    title: 'Head of Battleground',
    company: 'UK & EMEA',
    logo: 'BG',
    image: '/testimonials/eli-goldberg.webp',
  },
  {
    quote:
      "In a market where most business is won through referrals, having a structured methodology and process to generate repeatable revenue alongside that is something I genuinely valued. Great team, great approach - I'd have no hesitation recommending them.",
    name: 'Tom Wood',
    title: 'CEO',
    company: 'TalentMatched',
    logo: 'TM',
    image: '/testimonials/tom-wood.webp',
  },
  {
    quote:
      'Michael provided practical, strategic guidance that helped us sharpen our commercial positioning and approach to the UK market. His insights around value-led messaging, pipeline discipline, and structuring our sales playbook were particularly valuable. The sessions were focused, actionable, and immediately applicable. I would highly recommend working with him for organisations looking to strengthen their revenue strategy and execution.',
    name: 'Ryan Simons',
    title: 'CEO / Founder',
    company: 'DenArthur Analytics',
    logo: 'DA',
    image: '/testimonials/ryan-simons.webp',
  },
]

const rrsAreas = [
  ['Prospecting', '25%'],
  ['Communication', '20%'],
  ['Objection Handling', '20%'],
  ['Sales Thinking', '20%'],
  ['Coachability', '15%'],
]

const cohort = [
  ['Sekinat S.', '7.3'],
  ['Alice O.', '7.0'],
  ['Mark Q.', '7.5'],
  ['Faustina A.', '7.0'],
  ['Kwesi D.', '7.5'],
  ['Cyril M.', '7.0'],
  ['Tariq N.', '7.0'],
  ['Joy E.', '7.5'],
  ['Eva D.', '7.0'],
  ['Kennedy K.', '7.5'],
  ['Forster E.', '7.5'],
  ['Priscilla N.', '7.0'],
  ['Rebecca E.', '7.0'],
  ['Maclean S.', '7.0'],
  ['Priscilla K.', '7.5'],
  ['Godfred A.', '7.0'],
  ['Ruby B.', '7.0'],
  ['Esther S.', '7.2'],
  ['Michaela', '7.4'],
]

const sdrHeadshots = {
  'Sekinat S.': '/sdr-headshots/sekinat-s.webp',
  'Alice O.': '/sdr-headshots/alice-o.webp',
  'Mark Q.': '/sdr-headshots/mark-q.webp',
  'Faustina A.': '/sdr-headshots/faustina-a.webp',
  'Kwesi D.': '/sdr-headshots/kwesi-d.webp',
  'Cyril M.': '/sdr-headshots/cyril-m.webp',
  'Tariq N.': '/sdr-headshots/tariq-n.webp',
  'Joy E.': '/sdr-headshots/joy-e.webp',
  'Eva D.': '/sdr-headshots/eva-d.webp',
  'Kennedy K.': '/sdr-headshots/kennedy-k.webp',
  'Forster E.': '/sdr-headshots/forster-e.webp',
  'Priscilla N.': '/sdr-headshots/priscilla-n.webp',
  'Rebecca E.': '/sdr-headshots/rebecca-e.webp',
  'Maclean S.': '/sdr-headshots/maclean-s.webp',
  'Priscilla K.': '/sdr-headshots/priscilla-k.webp',
  'Godfred A.': '/sdr-headshots/godfred-a.webp',
  'Ruby B.': '/sdr-headshots/ruby-b.webp',
  'Esther S.': '/sdr-headshots/esther-s.webp',
  'Michaela': '/sdr-headshots/michaela.webp',
}

const sdrHeadshotPositions = {
  'Alice O.': '50% 18%',
  'Cyril M.': '50% 18%',
  'Eva D.': '50% 16%',
  'Faustina A.': '50% 22%',
  'Forster E.': '50% 18%',
  'Joy E.': '50% 18%',
  'Kennedy K.': '50% 14%',
  'Kwesi D.': '50% 20%',
  'Maclean S.': '50% 12%',
  'Mark Q.': '50% 14%',
  'Priscilla K.': '50% 18%',
  'Priscilla N.': '50% 14%',
  'Rebecca E.': '50% 16%',
  'Sekinat S.': '48% 18%',
  'Tariq N.': '50% 16%',
  'Godfred A.': '50% 18%',
  'Ruby B.': '50% 20%',
  'Esther S.': '50% 18%',
  'Michaela': '50% 18%',
}

const portalFeatures = [
  'Live SDR performance cards',
  'Calls made - meetings booked - RR Score per SDR',
  'Real-time pipeline value tracking',
  'AI-generated insights per SDR',
  'Status indicators - On Track / Watch',
  'Day 90 conversion alert',
  'Weekly pipeline summary',
  'Meeting calendar integration',
  'ICP optimisation suggestions',
  'Request additional SDRs',
]

const dashboardFeatures = [
  'Daily task checklist',
  'Weekly KPI summary - calls, emails, meetings booked',
  'Progress bars toward weekly targets',
  'Activity log prompt',
  'Live RR Score with full category breakdown',
  'AI-prioritised prospect queue with status tags',
  'Pipeline attribution tracking',
  'Coaching sprint alerts',
  'Weekly check-in reminders',
  'Career progression tracker',
]

const partners = [
  ['Self-Leadership Training with Lauren Cartigny', 'Self-leadership and commercial confidence training.', '/logos/self-science-lab.png'],
  ['Shift Left Jamaica', 'Nearshore software development, QA testing, and IT solutions.', '/logos/shift-left-jamaica.png'],
  ['TalentMatched', 'AI hiring infrastructure and talent qualification partner.', '/logos/talentmatched.svg'],
  ['Crucible International Inc.', 'Outsourcing, operational transformation, and delivery partner.', '/logos/crucible-international.png'],
  ['United Nations ITC', 'Trade development and market-entry programme experience.', '/logos/international-trade-centre.svg'],
  ['Battleground', 'Risk, resilience, and business continuity software and consulting.', '/logos/battleground.png'],
]

const whyBuilt = [
  [
    "Africa's talent surge is real",
    '304 million young Africans aged 21-30 are in the workforce today. Sub-Saharan GDP is growing at 4.3% in 2026 - faster than every other major region. The commercial talent pool is enormous, but understructured. We built our own training curriculum to give that talent a structured pathway to global commercial roles. Applications are open across Africa. Location is not a barrier to entry.',
  ],
  [
    'AI proved humans irreplaceable',
    "The most-funded autonomous AI SDR raised $74 million. It couldn't retain its own customers and reverted to a hybrid model by 2026. AI can surface and rank talent, prioritise prospect queues, and generate performance insights. It cannot replace the human judgment layer - objection handling, trust, contextual reading, and relationship building. That layer is Talvara's product.",
  ],
  [
    'Nobody built the commercial layer',
    'Andela proved African talent can be placed with Western enterprise at scale, then moved upmarket to senior engineering and left the commercial layer unaddressed. No funded competitor owns the space. We built the training curriculum, assessment IP, Client Portal, and SDR Dashboard to own that space.',
  ],
]

const values = [
  [
    'AI where it belongs. Humans where it matters.',
    'We use AI to match, score, rank, and generate insights. We use humans to review every result, make every critical decision, and own every outcome. The two work together. Neither replaces the other.',
  ],
  [
    'Built end to end - not bolted together.',
    'The training curriculum, the RRS, the Client Portal, and the SDR Dashboard are all built and owned by Talvara. This is not a patchwork of third-party tools. It is an integrated platform - and that integration is the moat.',
  ],
  [
    'Assessed before arrival.',
    "No SDR reaches a client without clearing the Revenue Readiness Score. Every candidate is scored across five weighted competency categories. We don't ship potential. We ship readiness.",
  ],
  [
    'Accountability is shared.',
    'Weekly reporting, data-triggered coaching sprints, a live Client Portal, and a replacement guarantee mean we stay accountable for what happens after deployment - alongside you, every week.',
  ],
  [
    'The playbook is yours.',
    'ICP definition, messaging, objection scripts, and sequence architecture are built during the engagement and delivered to you on exit. The institutional knowledge stays inside your business permanently.',
  ],
]

const founders = [
  {
    name: 'Michael K. Adonteng',
    title: 'Co-Founder',
    initials: 'MA',
    image: '/team/michael-adonteng.webp',
    bio: [
      'Michael brings 18 years of B2B sales and leadership experience to Talvara. He has spent his career helping founders and revenue teams design go-to-market strategy, build outbound playbooks, sharpen sales EQ, and embed operating cadence that compounds over time.',
      'As an advisor to startup executives across diverse regions and verticals, Michael specialises in scaling revenue and building high-performing teams - with a track record that includes $32M+ in influenced revenue, reduced SDR ramp times, stronger pipeline quality, and predictable forecasting. At Talvara, he leads client strategy and deployment - ensuring every engagement is accountable to outcomes, not just activity.',
    ],
    linkedin: 'https://www.linkedin.com/in/michaeladonteng',
  },
  {
    name: 'Erica Franklin',
    title: 'Co-Founder',
    initials: 'EF',
    image: '/team/erica-franklin.webp',
    imageFit: 'contain',
    bio: [
      "Erica brings over 15 years of experience across sales leadership, commercial education, and relationship-driven growth. She leads the design and delivery of the six-week structured commercial programme that every Talvara SDR completes before assessment.",
      'Alongside this, Erica is the Founder of EVF Consulting and serves as Director of Sales at Sistas in Sales, a global community of over 10,000 women of colour focused on career growth and upskilling. Named one of the 100 Powerful Women in Sales 2023 by TalentMatched and Women in Sales, Erica leads talent, training, and partnerships at Talvara - ensuring the platform delivers not just revenue, but lasting commercial capability that clients keep.',
    ],
    linkedin: 'https://www.linkedin.com/in/erica-franklin',
  },
  {
    name: 'René Carayol MBE',
    title: 'Strategic Advisor — Leadership & Culture',
    initials: 'RC',
    image: '/team/rene-carayol.webp',
    imageFit: 'cover',
    bio: [
      '30+ years coaching FTSE 100 / Fortune 500 CEOs. Board: PepsiCo · IPC Media · Marks & Spencer. His networks and counsel accelerate Talvara into institutional rooms.',
    ],
    linkedin: 'https://www.linkedin.com/in/renecarayol',
  },
]

const legalUpdated = 'December 19, 2026'

const legalPages = {
  privacy: {
    title: 'Privacy Policy',
    subtitle:
      'How Talvara collects, uses, shares, and protects personal information from website visitors, prospects, clients, and business contacts.',
    notice:
      'This policy explains how Talvara handles personal information when you visit the website, contact us, book a call, or engage with our services.',
    sections: [
      {
        heading: '1. Who We Are',
        body: [
          'Talvara provides managed outbound for UK security, facilities and building services companies: a dedicated SDR, running AI prospecting agents, who books meetings with the buyers who sign your contracts.',
          `For privacy questions, contact us at ${CONTACT_EMAIL}.`,
        ],
      },
      {
        heading: '2. Information We Collect',
        body: [
          'Information you provide directly: first name, last name, email address, company, website, role or title, company stage, current outbound situation, message content, and any other information you choose to send through our forms or by email.',
          'Revenue plan information: if you build a revenue plan, we receive your name, company, website, the services you provide, who signs your contracts, the regions you cover, your average contract value, your contract goal, who sells today, the pipeline figures worked out from those answers and, if you request access, your work email.',
          'Booking information: if you book a discovery call through Calendly, Calendly may collect scheduling details such as your name, email address, meeting time, timezone, and any information you add to the booking form.',
          'Business relationship information: notes from calls, proposal details, client requirements, ICP information, operational preferences, and communications related to Talvara services.',
          'Technical information: IP address, browser type, device information, pages visited, referring pages, approximate location, timestamps, and similar usage data collected through hosting, security, analytics, or cookie technologies if enabled.',
        ],
      },
      {
        heading: '3. How We Use Information',
        body: [
          'To respond to enquiries and evaluate whether Talvara is a fit for your outbound needs.',
          'To schedule and run discovery calls, onboarding discussions, pilot planning, and client communications.',
          'To prepare proposals, service scopes, SDR matching inputs, reporting structures, and operational recommendations.',
          'To operate, secure, maintain, and improve the website and Talvara services.',
          'To send relevant business communications where permitted, including follow-ups about Talvara, pilots, pricing, or resources. You can ask us to stop sending non-essential communications at any time.',
          'To comply with legal, tax, accounting, security, fraud prevention, and contractual obligations.',
        ],
      },
      {
        heading: '4. Legal Bases Where Applicable',
        body: [
          'Where UK GDPR, EU GDPR, or similar laws apply, we rely on one or more legal bases depending on context: consent, legitimate interests, performance of a contract or steps before entering a contract, compliance with legal obligations, and protection of our services and users.',
          'Our legitimate interests include responding to B2B enquiries, developing client relationships, operating the website, improving services, and protecting Talvara from misuse, provided those interests are not overridden by your rights.',
        ],
      },
      {
        heading: '5. Cookies and Analytics',
        body: [
          'The current website is designed as a marketing and enquiry site. If analytics, pixels, embedded media, or similar technologies are added, they may use cookies or comparable identifiers.',
          'Strictly necessary cookies may be used to operate the website. Non-essential analytics or marketing cookies are used only in line with applicable consent requirements.',
        ],
      },
      {
        heading: '6. How We Share Information',
        body: [
          'We may share information with service providers that help us operate the website and business, including hosting providers, form providers such as Google Forms, email providers, CRM and database tools such as HubSpot and Airtable, scheduling tools such as Calendly, CRM or pipeline tools, analytics providers if enabled, legal and accounting advisers, and security vendors.',
          'We may share information with Talvara personnel, contractors, or delivery partners where needed to evaluate, plan, provide, or manage services.',
          'We may disclose information if required by law, regulation, legal process, government request, or to protect the rights, safety, property, and security of Talvara, clients, candidates, or others.',
          'We do not sell personal information in the ordinary sense. If future marketing tools create a regulated "sale" or "sharing" under a specific privacy law, Talvara should update this policy and provide required choices before using those tools.',
        ],
      },
      {
        heading: '7. International Transfers',
        body: [
          'Talvara may work with clients, candidates, service providers, and infrastructure in different countries. Your information may be processed outside your country of residence.',
          'Where required, we will use appropriate safeguards for international transfers, such as contractual protections or other lawful transfer mechanisms.',
        ],
      },
      {
        heading: '8. Retention',
        body: [
          'We keep personal information only for as long as reasonably necessary for the purposes described in this policy, including responding to enquiries, managing business relationships, keeping business records, complying with legal obligations, resolving disputes, and enforcing agreements.',
          'If an enquiry does not become an active client relationship, we will normally keep enquiry and communication records for a reasonable business period unless a longer period is required or permitted by law.',
        ],
      },
      {
        heading: '9. Security',
        body: [
          'We use reasonable administrative, technical, and organisational measures designed to protect personal information. No website, email system, or internet transmission is completely secure, so we cannot guarantee absolute security.',
        ],
      },
      {
        heading: '10. Your Rights and Choices',
        body: [
          'Depending on where you live, you may have rights to access, correct, delete, restrict, object to, or receive a copy of your personal information. You may also have the right to withdraw consent where processing is based on consent.',
          `To exercise a privacy right, contact ${CONTACT_EMAIL}. We may need to verify your identity before responding.`,
          'You may unsubscribe from non-essential business communications by using the unsubscribe instructions where provided or by contacting us.',
        ],
      },
      {
        heading: '11. Third-Party Links',
        body: [
          'The website may link to or submit information through third-party websites or tools, including Google Forms, HubSpot, Airtable, Calendly, and LinkedIn. Their privacy practices are governed by their own policies, not this policy.',
        ],
      },
      {
        heading: '12. Children',
        body: [
          'Talvara is a B2B website and is not directed to children. We do not knowingly collect personal information from children.',
        ],
      },
      {
        heading: '13. Changes to This Policy',
        body: [
          'We may update this policy from time to time. The updated version will be posted on this page with a new "Last updated" date.',
        ],
      },
      {
        heading: '14. Contact',
        body: [
          `Questions about this policy or Talvara privacy practices can be sent to ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle:
      'The terms that govern use of the Talvara website and pre-contract interactions with Talvara.',
    notice:
      'These terms cover the website and early business interactions. Talvara pilots, managed SDR deployments, pricing, service levels, data processing, confidentiality, and commercial obligations are governed by a separate signed agreement or order form.',
    sections: [
      {
        heading: '1. Acceptance of These Terms',
        body: [
          'These Terms of Service apply to your access to and use of talvara.io and any related Talvara website pages, content, forms, and calls to action.',
          'By using the website, submitting an enquiry, or booking a call, you agree to these terms. If you do not agree, do not use the website.',
        ],
      },
      {
        heading: '2. About Talvara',
        body: [
          'Talvara provides managed outbound for UK security, facilities and building services companies: a dedicated SDR, running AI prospecting agents, who books meetings with the buyers who sign your contracts.',
          'The website describes Talvara capabilities, process, pricing information, pilots, and related business materials. It is provided for general business information and lead enquiry purposes.',
        ],
      },
      {
        heading: '3. Website Use',
        body: [
          'You may use the website only for lawful business purposes and in accordance with these terms.',
          'You must not misuse the website, attempt unauthorised access, interfere with security features, scrape content at scale, upload malicious code, impersonate another person, or use the website in a way that could damage Talvara, users, candidates, clients, or service providers.',
        ],
      },
      {
        heading: '4. Enquiries and Discovery Calls',
        body: [
          'Submitting a form or booking a discovery call does not create a client relationship, employment relationship, agency relationship, partnership, or obligation for Talvara to provide services.',
          'Talvara may decline, pause, or stop discussions where we believe there is no appropriate fit, incomplete information, misuse, conflict, or operational concern.',
        ],
      },
      {
        heading: '5. Services and Separate Agreements',
        body: [
          'Any Talvara 90-day pilot, managed SDR deployment, candidate matching, reporting, coaching, portal access, pricing, replacement commitment, or related commercial service must be confirmed in a separate written agreement, order form, statement of work, or signed proposal.',
          'If there is a conflict between these website terms and a signed client agreement, the signed client agreement controls for the services it covers.',
        ],
      },
      {
        heading: '6. Pricing and Website Information',
        body: [
          'Website pricing, timelines, case studies, testimonials, statistics, and service descriptions are provided for general information and may change before a contract is signed.',
          'Talvara aims to keep website information accurate, but we do not guarantee that all content is complete, current, or error-free.',
        ],
      },
      {
        heading: '7. No Guaranteed Outcomes from Website Use',
        body: [
          'The website may describe intended process, pilot structure, outbound timing, and revenue readiness standards. These descriptions do not guarantee any specific revenue, pipeline, meeting, hiring, conversion, or commercial outcome.',
          'Any performance commitments must be stated in a signed Talvara agreement.',
        ],
      },
      {
        heading: '8. Intellectual Property',
        body: [
          'The website and its content, including copy, design, graphics, structure, brand assets, logos, trade names, methodology descriptions, and the Revenue Readiness Score concept, are owned by Talvara or its licensors unless otherwise stated.',
          'You may view the website for your internal business evaluation. You may not copy, reproduce, modify, distribute, resell, or create derivative works from Talvara content without written permission.',
        ],
      },
      {
        heading: '9. Third-Party Services and Links',
        body: [
          'The website may link to or embed third-party services, including Calendly, LinkedIn, form providers, analytics tools, or other external websites.',
          'Talvara is not responsible for third-party websites, policies, availability, content, or practices. Your use of third-party services is governed by their terms and policies.',
        ],
      },
      {
        heading: '10. Confidentiality of Information You Submit',
        body: [
          'Please do not submit highly confidential, sensitive, regulated, or proprietary information through the website form unless Talvara has agreed appropriate terms with you.',
          'Information submitted through forms or email will be handled in line with our Privacy Policy, but website submissions alone do not create a mutual non-disclosure agreement.',
        ],
      },
      {
        heading: '11. Disclaimers',
        body: [
          'The website is provided on an "as is" and "as available" basis. To the fullest extent permitted by law, Talvara disclaims warranties of merchantability, fitness for a particular purpose, non-infringement, availability, and accuracy.',
          'Nothing in these terms excludes or limits liability that cannot be excluded or limited under applicable law.',
        ],
      },
      {
        heading: '12. Limitation of Liability',
        body: [
          'To the fullest extent permitted by law, Talvara will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for lost profits, lost revenue, lost data, business interruption, or loss of goodwill arising from use of the website.',
          'To the fullest extent permitted by law, Talvara total liability arising from website use will not exceed £100 or the minimum amount permitted by applicable law, whichever is greater.',
        ],
      },
      {
        heading: '13. Indemnity',
        body: [
          'You agree to indemnify and hold Talvara harmless from claims, losses, liabilities, damages, costs, and expenses arising from your misuse of the website, violation of these terms, infringement of rights, or unlawful conduct.',
        ],
      },
      {
        heading: '14. Changes to the Website and Terms',
        body: [
          'Talvara may update, suspend, or discontinue any part of the website at any time.',
          'We may update these terms from time to time. The updated version will be posted on this page with a new "Last updated" date.',
        ],
      },
      {
        heading: '15. Governing Law',
        body: [
          'Unless a signed client agreement says otherwise, these website terms are governed by the laws of England and Wales, and the courts of England and Wales will have jurisdiction, subject to any mandatory rights that apply in your location.',
        ],
      },
      {
        heading: '16. Contact',
        body: [
          `Questions about these terms can be sent to ${CONTACT_EMAIL}.`,
        ],
      },
    ],
  },
}

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .replace('.', '')
    .slice(0, 2)
    .toUpperCase()
}

function isInternalHref(href) {
  return href.startsWith('/')
}

function goTo(href) {
  const [path, hash] = href.split('#')
  window.history.pushState({}, '', href)
  window.dispatchEvent(new PopStateEvent('popstate'))
  if (hash) {
    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
    })
  } else if (path) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function animateCount(el, duration = 1200) {
  if (el.dataset.countAnimated === 'true') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const target = Number(el.dataset.countTarget)
  if (Number.isNaN(target)) return

  el.dataset.countAnimated = 'true'
  const prefix = el.dataset.countPrefix || ''
  const suffix = el.dataset.countSuffix || ''
  const start = performance.now()

  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1)
    const eased = 1 - (1 - progress) ** 4
    const value = Math.floor(eased * target)

    el.textContent = `${prefix}${value.toLocaleString()}${suffix}`

    if (progress < 1) requestAnimationFrame(update)
  }

  requestAnimationFrame(update)
}

function prepareWordReveal(el) {
  if (el.dataset.wordRevealReady === 'true') return

  const text = el.textContent?.replace(/\s+/g, ' ').trim()
  if (!text) return

  el.textContent = ''
  text.split(' ').forEach((word, index) => {
    const wrap = document.createElement('span')
    const inner = document.createElement('span')

    wrap.className = 'word-wrap'
    inner.className = 'word'
    inner.textContent = word
    inner.style.transitionDelay = `${Math.min(index, 12) * 50}ms`

    wrap.appendChild(inner)
    el.appendChild(wrap)

    if (index < text.split(' ').length - 1) {
      el.appendChild(document.createTextNode(' '))
    }
  })

  el.dataset.wordRevealReady = 'true'
}

function updateHeadTags(path) {
  const meta = getPageMeta(path)
  const url = `${SITE_URL}${path === '/' ? '/' : path}`

  document.title = meta.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', meta.description)
}

function App({ initialPath }) {
  const [path, setPath] = useState(() =>
    normalisePath(initialPath ?? window.location.pathname),
  )
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onPop = () => setPath(normalisePath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    updateHeadTags(path)
  }, [path])

  useEffect(() => {
    document.documentElement.classList.add('animations-ready')
    const onScroll = () => setIsScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.documentElement.classList.remove('animations-ready')
    }
  }, [])

  useEffect(() => {
    document.querySelectorAll('[data-word-reveal]').forEach((el) => prepareWordReveal(el))

    const items = document.querySelectorAll('[data-reveal]')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            entry.target
              .querySelectorAll('[data-word-reveal]')
              .forEach((el) => el.classList.add('words-visible'))
            entry.target
              .querySelectorAll('[data-count-target]')
              .forEach((el) => animateCount(el))
          }
        })
      },
      { threshold: 0.12 },
    )
    items.forEach((item) => {
      const siblings = Array.from(item.parentElement?.children || []).filter((child) =>
        child.matches?.('[data-reveal]'),
      )
      const index = Math.max(siblings.indexOf(item), 0)
      item.style.setProperty('--reveal-delay', `${Math.min(index, 8) * 70}ms`)
      observer.observe(item)
    })
    return () => observer.disconnect()
  }, [path])

  useEffect(() => {
    const supportsFinePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!supportsFinePointer || prefersReducedMotion) return undefined

    const cards = Array.from(document.querySelectorAll('.magnetic-card'))
    const cleanups = cards.map((card) => {
      const onMove = (event) => {
        const rect = card.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        card.style.transform = `perspective(720px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`
      }
      const onLeave = () => {
        card.style.transform = ''
      }

      card.addEventListener('mousemove', onMove)
      card.addEventListener('mouseleave', onLeave)

      return () => {
        card.removeEventListener('mousemove', onMove)
        card.removeEventListener('mouseleave', onLeave)
      }
    })

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [path])

  const page = useMemo(() => {
    switch (path) {
      case '/how-it-works':
        return <HowItWorks />
      case '/pricing':
      case PLAN_URL:
        return <RevenuePlan />
      case '/about':
        return <About />
      case '/contact':
        return <Contact />
      case '/privacy-policy':
        return <Legal type="privacy" />
      case '/terms-of-service':
        return <Legal type="terms" />
      case '/':
        return <Home />
      default:
        return <NotFound />
    }
  }, [path])

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Header
        path={path}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        isScrolled={isScrolled}
      />
      <main id="main-content" tabIndex={-1}>{page}</main>
      <Footer />
      {!['/contact', '/pricing', PLAN_URL].includes(path) && pageMeta[path] && (
        <div className="mobile-sticky-cta">
          <CTAButton />
        </div>
      )}
    </div>
  )
}

function Link({ href, children, className = '', onClick, ...props }) {
  const handleClick = (event) => {
    if (isInternalHref(href)) {
      event.preventDefault()
      goTo(href)
    }
    onClick?.(event)
  }

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      {...(!isInternalHref(href) ? { target: '_blank', rel: 'noreferrer' } : {})}
      {...props}
    >
      {children}
    </a>
  )
}

function Header({ path, menuOpen, setMenuOpen, isScrolled }) {
  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <nav className="nav-wrap" aria-label="Primary navigation">
        <Link
          href="/"
          className="brand"
          aria-label="Talvara home"
          onClick={() => setMenuOpen(false)}
        >
          <img className="brand-logo" src="/talvara-logo.svg" alt="" aria-hidden="true" />
        </Link>
        <button
          className="menu-button"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            className="menu-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M5 8h14M5 16h14" />
          </svg>
        </button>
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={
                path === link.href || (link.href === PLAN_URL && path === '/pricing') ? 'active' : ''
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <Button as={Link} href={PLAN_URL} className="nav-cta" onClick={() => setMenuOpen(false)}>
          {PLAN_CTA}
        </Button>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <Link href="/" className="footer-brand" aria-label="Talvara home">
            <img className="brand-logo footer-logo" src="/talvara-logo.svg" alt="" aria-hidden="true" />
          </Link>
          <p className="footer-tagline">Talent sourced across Africa. Active cohorts: Nigeria & Ghana.</p>
        </div>
        <div className="footer-links">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
        <div className="footer-links">
          <a href="https://www.linkedin.com/company/talvara" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <Link href="/privacy-policy">Privacy Policy</Link>
          <Link href="/terms-of-service">Terms of Service</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {CURRENT_YEAR} Talvara. All rights reserved.</span>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </div>
    </footer>
  )
}

function Eyebrow({ children, dark = false }) {
  const label = typeof children === 'string' ? children.replaceAll(' - ', ' · ') : children

  return <p className={`eyebrow ${dark ? 'on-dark' : ''}`}>{label}</p>
}

function ButtonRow({ children }) {
  return <div className="button-row">{children}</div>
}

function CTAButton({ href = PLAN_URL, children = PLAN_CTA, variant = 'primary' }) {
  return (
    <Button as={Link} href={href} className={`button ${variant}`}>
      {children}
    </Button>
  )
}

function SectionIntro({ eyebrow, title, children, align = 'left', dark = false }) {
  return (
    <div className={`section-intro ${align} ${dark ? 'dark' : ''}`} data-reveal>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2 data-word-reveal>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  )
}

function RRSBadge({ score }) {
  return (
    <Badge className="rrs-badge" variant={score ? 'gold' : 'muted'}>
      {score ? `RRS ${score}` : 'Score pending'}
    </Badge>
  )
}

function Avatar({ name, custom, src, fit, style, alt }) {
  if (src) {
    return (
      <img
        className={`avatar avatar-image ${fit === 'contain' ? 'avatar-image-contain' : ''}`}
        src={src}
        alt={alt ?? `${name} profile`}
        width="160"
        height="160"
        loading="lazy"
        decoding="async"
        style={style}
      />
    )
  }

  return <div className="avatar">{custom || initials(name)}</div>
}

function Home() {
  return (
    <>
      <section className="hero-section dark-section">
        <div className="hero-grid">
          <div className="hero-copy" data-reveal>
            <Eyebrow dark>For UK security, facilities and building services companies</Eyebrow>
            <h1>
              <span className="hero-main-line" data-word-reveal>
                More contracts. <br className="mobile-only" />No sales hire.
              </span>
            </h1>
            <p>
              A dedicated SDR, running AI prospecting agents, books meetings with
              the facilities and property managers who sign your contracts. Fully
              managed, at 30–40% less than the fully loaded cost of an in-house
              SDR hire.
            </p>
          </div>
          <ButtonRow>
            <CTAButton />
            <CTAButton href="/how-it-works" variant="outline-dark">
              See how it works
            </CTAButton>
          </ButtonRow>
          <CrewVisual />
        </div>
      </section>
      <StatBar />
      <LogoBar />
      <ProblemSection />
      <OwnershipSection />
      <RRSSection />
      <HowPreview />
      <PortalShowcase />
      <SDRDashboardShowcase />
      <Testimonials />
      <PartnersSection />
      <AIHumanSection />
      <PilotCTA />
    </>
  )
}

function StatBar() {
  return (
    <section className="stat-bar" aria-label="Talvara platform stats">
      {stats.map(([value, label]) => (
        <div className="stat-card metric-card motion-card" key={value} data-reveal>
          <strong>{value}</strong>
          <span>{label}</span>
          <em aria-hidden="true" />
        </div>
      ))}
    </section>
  )
}

function LogoBar() {
  return (
    <section className="logo-section">
      <div className="logo-section-copy">
        <Eyebrow>Our partners</Eyebrow>
      </div>
      <div className="logo-track" aria-label="Partner logos">
        {logos.map((logo) => (
          <span className={`wordmark logo-card ${logo.invert ? 'logo-invert' : ''}`} key={logo.name}>
            <img src={logo.src} alt={logo.name} loading="lazy" />
          </span>
        ))}
      </div>
    </section>
  )
}

function ProblemSection() {
  return (
    <section className="section cream problem-section">
      <div className="problem-layout">
        <div>
          <SectionIntro
            eyebrow="The Real Cost of In-House Hiring"
            title="Most founders realise too late what an SDR actually costs."
          >
            You post the role. You interview. You negotiate. You onboard. You wait
            through ramp. By the time your SDR makes their first outbound call,
            you're 12 weeks in, out of pocket, and still without a booked meeting.
          </SectionIntro>
          <div className="copy-stack">
            <p>
              A fully loaded UK SDR costs £52,000–£68,000 a year - before tools,
              employer NI, recruitment fees, and the management hours nobody budgets
              for. The headline salary is never the real number.
            </p>
            <p>
              Most founders try Upwork or LinkedIn first. They spend weeks on it, get
              inconsistent results, and burn time they don't have. That's usually what
              brings them to Talvara.
            </p>
          </div>
          <p className="operator-note">
            We remove the cost, the ramp, and the risk - and replace it with a
            managed, assessed, accountable SDR who is outbound live by day 12.
          </p>
          <div className="change-row" aria-label="What Talvara changes">
            <span>No hiring process</span>
            <span>No SDR management</span>
            <span>Outbound live by day 12</span>
          </div>
        </div>
        <div className="comparison-box feature-card motion-card" data-reveal>
          <div className="comparison-heading">
            <strong>In-house cost comparison</strong>
            <span>Route, cost, and time-to-outbound</span>
          </div>
          {[
            ['In-house', 'UK SDR, fully loaded per year', '£52k–£68k'],
            ['In-house', 'In-house time to first outbound', '8–12 weeks'],
          ].map(([group, label, value]) => (
            <div key={label}>
              <em>{group}</em>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
          <div className="talvara-row talvara-summary-row">
            <em>Talvara</em>
            <span>Outbound live by day 12, at a fraction of the cost.</span>
          </div>
          <div className="comparison-action">
            <CTAButton />
          </div>
        </div>
      </div>
    </section>
  )
}

function OwnershipSection() {
  const chain = ['Recruited', 'Trained', 'Assessed', 'Deployed', 'Managed']

  return (
    <section className="section platform-section">
      <div className="split-layout">
        <SectionIntro title="We own the whole chain. You see the results.">
          Every Talvara SDR is recruited, trained on our own curriculum and
          assessed before they reach you. We deploy them, manage them day to day
          and stay accountable for the pipeline. One partner, from first call to
          booked meeting.
        </SectionIntro>
        <ol className="chain-rail feature-card motion-card" data-reveal aria-label="What Talvara owns">
          {chain.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <strong>{item}</strong>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function RRSSection({
  eyebrow = 'The Revenue Readiness Score - Talvara Core IP',
  title = 'No SDR reaches a client without clearing the bar.',
  platform = false,
}) {
  return (
    <section className="section dark-section rrs-section" id="rrs">
      <div className="split-layout align-start">
        <SectionIntro
          dark
          eyebrow={eyebrow}
          title={title}
        >
          {platform
            ? "Every SDR who completes our training sits the Revenue Readiness Score - Talvara's proprietary assessment framework. Five weighted commercial competency categories, scored independently by our AI engine and reviewed by our team before any result is acted on. The score is shared with you at shortlist delivery alongside intro videos and sample outreach sequences. AI ranks. Humans decide."
            : "The Revenue Readiness Score is Talvara's proprietary assessment framework - five weighted commercial competency categories that every trained SDR must pass before entering the Talvara SDR pool. The score is shared with you at shortlist delivery alongside intro videos and sample outreach sequences, so your decision is grounded in evidence, not CV polish."}
        </SectionIntro>
        <div className="rrs-panel feature-card motion-card" data-reveal>
          <div className="rrs-summary">
            <span>Minimum deployment threshold</span>
            <strong>RRS 7.0+</strong>
            <p>
              Overall &gt;= 7.0. No individual category below 6.0. No exceptions.
              Candidates who don't clear the threshold don't enter the pool -
              regardless of how well they performed in training.
            </p>
          </div>
          {rrsAreas.map(([area, weight]) => (
            <div className="rrs-bar" key={area}>
              <div>
                <span>{area}</span>
                <strong>{weight}</strong>
              </div>
              <div className="bar-track">
                <span style={{ width: weight }} />
              </div>
            </div>
          ))}
          <div className="threshold">
            Overall &gt;= 7.0 - No individual category below 6.0 - No exceptions. This bar does not move.
          </div>
        </div>
      </div>
    </section>
  )
}

function HowPreview() {
  return (
    <section className="section cream">
      <SectionIntro
        align="center"
        eyebrow="How It Works - 5 Steps"
        title="From revenue plan to live pipeline. Every step owned by Talvara."
      />
      <HowSteps />
      <div className="center-action">
        <CTAButton href="/how-it-works" variant="dark">
          See the Full Process
        </CTAButton>
      </div>
    </section>
  )
}

function HowSteps() {
  return (
    <div className="step-grid compact">
      {howSteps.map(([title, body], index) => (
        <Card as="article" className="step-card compact-list-card motion-card" key={title} data-reveal>
          <span className="card-thumb">{String(index + 1).padStart(2, '0')}</span>
          <div className="card-copy">
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </Card>
      ))}
    </div>
  )
}

function PortalShowcase({ platform = false }) {
  return (
    <section className="section">
      <div className="split-layout">
        <div>
          <SectionIntro
            eyebrow={platform ? 'The Client Portal - Your Pipeline Intelligence View' : 'The Client Portal - Pipeline Intelligence'}
            title={platform ? 'Real-time visibility. AI-generated insights. No chasing.' : 'Your pipeline. Live. Every day.'}
          >
            You don't wait until Monday to know what's happening. The Talvara Client
            Portal gives you real-time visibility into your SDR's performance -
            calls made, meetings booked, pipeline value attributed, and RR Score -
            from the moment outbound starts.
          </SectionIntro>
          <div className="copy-stack portal-copy" data-reveal>
            <p>
              You can see whether an SDR is on track, watch emerging performance
              signals, request additional SDRs, and monitor the route to Day 90
              conversion.
            </p>
            <p>
              The portal also surfaces AI-generated insights - which ICPs are
              responding, where conversations stall, where messaging is improving,
              and when coaching is needed.
            </p>
            <p>See which buildings, sites and buyers are responding.</p>
          </div>
        </div>
        <div className="portal-mock feature-card motion-card magnetic-card" data-reveal>
          <div className="mock-header">
            <span>Talvara / Pipeline</span>
            <strong>Week 04</strong>
          </div>
          <p className="mock-disclaimer">Illustrative data</p>
          <div className="mock-kpis">
            <div><span>Calls</span><strong>312</strong></div>
            <div><span>Meetings</span><strong>18</strong></div>
            <div><span>RR Score</span><strong>8.2</strong></div>
          </div>
          <div className="mock-table">
            {['Amaka Okafor', 'Joy Essien', 'Ruby Boateng'].map((name, i) => (
              <div key={name}>
                <span>{name}</span>
                <em>{i === 1 ? 'Watch' : 'On Track'}</em>
              </div>
            ))}
          </div>
          <ul className="feature-list compact-feature-list">
            {portalFeatures.slice(0, 6).map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function SDRDashboardShowcase() {
  return (
    <section className="section cream dashboard-section">
      <div className="split-layout reverse">
        <div className="dashboard-panel feature-card motion-card" data-reveal>
          <div className="mock-header">
            <span>SDR Dashboard</span>
            <strong>Today</strong>
          </div>
          <p className="mock-disclaimer">Illustrative data</p>
          <div className="dashboard-score">
            <span>RR Score</span>
            <strong>7.5</strong>
            <em>On Track</em>
          </div>
          <ul className="feature-list">
            {dashboardFeatures.slice(0, 7).map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
        <div>
          <SectionIntro
            eyebrow="The SDR Dashboard - Their Daily Command Centre"
            title="Your SDR knows exactly what to do. Every single day."
          >
            Every deployed Talvara SDR operates from their own command centre - a
            daily dashboard that tracks tasks, KPIs, prospect queue, and RR Score in
            real time.
          </SectionIntro>
          <div className="copy-stack portal-copy" data-reveal>
            <p>
              There is no ambiguity about what needs to happen today. No slippage
              between sessions. No chasing for activity logs.
            </p>
            <p>
              The dashboard connects performance expectations, daily execution, and
              coaching triggers in one place - so the SDR knows what to do, Talvara
              knows when to intervene, and you see the output.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const scrollingTestimonials = [...testimonials, ...testimonials]
  const [paused, setPaused] = useState(false)

  return (
    <section className="section cream testimonial-section">
      <div className="review-row" data-reveal>
        <span>Client proof</span>
        <strong>The strategy behind every campaign</strong>
      </div>
      <SectionIntro align="center" eyebrow="What Our Clients Say" title="The strategy behind every campaign">
        Every client gets a playbook before outreach starts. Here's what clients
        say about our playbooks and GTM work.
      </SectionIntro>
      <div className="marquee-controls">
        <button
          className="marquee-toggle"
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? 'Play testimonials' : 'Pause testimonials'}
        </button>
      </div>
      <div
        className={`testimonial-marquee ${paused ? 'is-paused' : ''}`}
        role="region"
        aria-label="Client testimonials"
      >
        <div className="testimonial-track">
        {scrollingTestimonials.map((item, index) => (
          <Card
            as="article"
            className={`testimonial quote-card motion-card ${index === 0 ? 'featured' : ''}`}
            key={`${item.name}-${index}`}
            data-reveal
            aria-hidden={index >= testimonials.length ? 'true' : undefined}
          >
            <span className="quote-mark">"</span>
            <p>{item.quote}</p>
            <div className="attribution">
              {item.image ? (
                <img
                  className="testimonial-avatar"
                  src={item.image}
                  alt={`${item.name} profile`}
                  width="160"
                  height="160"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="mini-logo" aria-hidden="true">{item.logo}</span>
              )}
              <div>
                <strong>{item.name}</strong>
                <span>{item.title} - {item.company}</span>
              </div>
            </div>
          </Card>
        ))}
        </div>
      </div>
    </section>
  )
}

function PartnersSection() {
  return (
    <section className="section partners-section">
      <SectionIntro
        align="center"
        eyebrow="Our Partners"
        title="Built on trusted partnerships."
      >
        We work with a network of partners who share our commitment to building
        commercial talent pipelines that perform - from sales tech platforms to
        accelerators, diaspora networks, and fractional sales leaders.
      </SectionIntro>
      <div className="partner-grid">
        {partners.map(([name, description, logo]) => (
          <Card as="article" className="partner-card compact-list-card motion-card" key={name} data-reveal>
            <span
              className={`partner-logo ${
                logo.includes('talentmatched') || logo.includes('self-science-lab') ? 'partner-logo-invert' : ''
              }`}
            >
              <img src={logo} alt={`${name} logo`} loading="lazy" />
            </span>
            <div>
              <h3>{name}</h3>
              <p>{description}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  )
}

function AIHumanSection() {
  return (
    <section className="section dark-section ai-human-section">
      <div className="split-layout align-start">
        <SectionIntro
          dark
          eyebrow="Our Approach"
          title="AI alone fails. AI run by a human wins."
        >
          The best-funded autonomous AI SDR raised $74 million, couldn't keep its
          customers and went hybrid. Buyers still want to talk to a person. So our
          agents do the heavy lifting (research, enrichment, sequencing, signals)
          and your SDR does what only a human can: the calls, the judgement and
          the relationship.
        </SectionIntro>
        <Card className="approach-card approach-split feature-card motion-card" data-reveal>
          <div>
            <span className="card-label">AI agents</span>
            <p>Research · Enrichment · Sequencing · Signals</p>
          </div>
          <div>
            <span className="card-label">Your SDR</span>
            <p>The calls · The judgement · The relationship</p>
          </div>
        </Card>
      </div>
    </section>
  )
}

function PilotCTA() {
  return (
    <section className="cta-band dark-section" data-reveal>
        <h2 data-word-reveal>Start with 90 days. Exit cleanly if it doesn't work.</h2>
        <p>
          A custom playbook, a managed SDR running AI agents, a live client portal
          and weekly reports. Free replacement guarantee. At day 90, convert or
          walk away.
        </p>
        <ButtonRow>
          <CTAButton />
          <CTAButton href={CALENDLY_URL} variant="ghost">Book a discovery call</CTAButton>
        </ButtonRow>
        <span className="cta-note">A person responds to every enquiry within 24 hours.</span>
    </section>
  )
}

function HowItWorks() {
  const curriculum = [
    'Prospecting methodology and ICP identification',
    'Multi-channel communication frameworks',
    'Objection handling and live call practice',
    'CRM fundamentals and pipeline hygiene',
    'Commercial thinking and deal qualification',
  ]

  return (
    <>
      <PageHero
        eyebrow="How It Works"
        title="From revenue plan to booked meetings."
        subtitle="We build your playbook, match an SDR to your market, set up the AI agents they run and stay accountable for the pipeline. Here's exactly how it works, end to end."
        visual={<StepsVisual />}
      />
      <section className="section" id="process">
        <SectionIntro
          align="center"
          eyebrow="Five Steps"
          title="Every step owned by Talvara."
        />
        <HowSteps />
      </section>
      <OwnershipSection />
      <section className="section cream">
        <div className="split-layout align-start">
          <SectionIntro
            eyebrow="Before Deployment - Training"
            title="Six weeks. Structured. Tracked. Filtered."
          >
            Every Talvara SDR completes our six-week training programme, with live
            sessions, recorded roleplays, written exercises, and daily activity
            logs. Trainers review and give feedback on every module. Only
            candidates who demonstrate commercial readiness progress to the
            Revenue Readiness Score.
          </SectionIntro>
          <Card className="curriculum-card feature-card motion-card" data-reveal>
            <h3>Curriculum</h3>
            <ol>
              {curriculum.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </Card>
        </div>
      </section>
      <RRSSection
        eyebrow="Revenue Readiness Score - Talvara Core IP"
        title="The assessment that separates readiness from potential."
        platform
      />
      <PortalShowcase platform />
      <SDRDashboardShowcase />
      <section className="section cream">
        <SectionIntro
          align="center"
          eyebrow="90-Day Pilot Timeline"
          title="The first 90 days are sequenced before the SDR starts."
        />
        <div className="timeline-table feature-card motion-card" data-reveal>
          {[
            ['Week 0', 'Revenue plan, playbook, tools, KPIs agreed in writing'],
            ['Days 1-7', 'SDR briefed, AI agents set up, prospect list built and reviewed by Talvara'],
            ['Day 12', 'Outbound live: calls, emails, LinkedIn, CRM logging starts, Client Portal active'],
            ['Weeks 3-8', 'Pipeline building, Monday reports, coaching sprints if metrics dip'],
            ['Day 60', 'Mid-pilot review, data check, adjust messaging or targets if needed'],
            ['Days 61-90', 'Final sprint, pipeline closing, playbook refined'],
            ['Day 90', 'Convert or exit cleanly. Your data, your call.'],
          ].map(([milestone, detail]) => (
            <div key={milestone}>
              <strong>{milestone}</strong>
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </section>
      <PilotCTA />
    </>
  )
}

function About() {
  return (
    <>
      <PageHero
        eyebrow="About Talvara"
        title="We built the platform we wished existed."
        subtitle="Talvara exists because the commercial talent layer in Africa was completely unaddressed - and because the right answer was never fully human or fully automated. It was both, in the right order. So we built the infrastructure to make it work."
        visual={<CohortSignalVisual />}
      />
      <section className="section">
        <SectionIntro
          align="center"
          eyebrow="Our Mission"
          title="Not an agency. Not a bot. A platform built end to end."
        >
          Talvara is a managed revenue platform that combines AI-powered candidate
          matching with human-led deployment, management, and accountability.
        </SectionIntro>
        <div className="mission-copy copy-stack" data-reveal>
          <p>
            We built it because the two dominant options in the market - place-and-exit
            agencies and autonomous AI tools - both fail the same way. One hands you
            the problem. The other can't handle the nuance.
          </p>
          <p>
            Behind Talvara sits a fully integrated infrastructure. We recruit the
            talent, train it on our own six-week curriculum, deploy it, manage it,
            and stay accountable for results. One partner, from first call to
            booked meeting.
          </p>
          <p>
            Every SDR we deploy has passed our Revenue Readiness Score. Every
            engagement includes a live Client Portal, weekly pipeline reports,
            coaching sprints, and a playbook delivered to the client on exit.
          </p>
        </div>
        <div className="credibility-strip">
          <div><strong>18+ years</strong><span>B2B sales leadership</span></div>
          <div><strong>15+ years</strong><span>Commercial education</span></div>
          <div><strong>RRS 7.0+</strong><span>Deployment threshold</span></div>
        </div>
      </section>
      <section className="section cream">
        <SectionIntro align="center" eyebrow="The Team" title="The people behind the platform." />
        <div className="founder-grid">
          {founders.map((founder) => (
            <Card
              as="article"
              className="founder-card person-card feature-card magnetic-card motion-card"
              key={founder.name}
              data-reveal
            >
              <Avatar
                name={founder.name}
                custom={founder.initials}
                src={founder.image}
                fit={founder.imageFit}
              />
              <div>
                <h3>{founder.name}</h3>
                <span>{founder.title}</span>
                <div className="founder-bio">
                  {founder.bio.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {founder.linkedin && (
                  <a href={founder.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>
      <section className="section">
        <SectionIntro
          align="center"
          eyebrow="Why We Built This"
          title="Three things converged. We moved first."
        />
        <div className="principle-grid">
          {whyBuilt.map(([title, body], index) => (
            <Card as="article" className="principle-card feature-card motion-card" key={title} data-reveal>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </Card>
          ))}
        </div>
      </section>
      <section className="section cream">
        <SectionIntro
          align="center"
          eyebrow="How We Work"
          title="The principles we operate by."
        />
        <div className="value-list">
          {values.map(([title, body], index) => (
            <Card as="article" className="value-card compact-list-card motion-card" key={title} data-reveal>
              <span className="value-index">{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </Card>
          ))}
        </div>
      </section>
      <section className="section">
        <SectionIntro
          align="center"
          eyebrow="SDR Cohort Gallery"
          title="Assessed SDRs across Cohort 1 and Cohort 2."
        />
        <div className="profile-grid">
          {cohort.map(([name, score]) => (
            <ProfileCard
              key={name}
              name={name}
              score={score}
              image={sdrHeadshots[name]}
              imagePosition={sdrHeadshotPositions[name]}
            />
          ))}
        </div>
      </section>
    </>
  )
}

function ProfileCard({ name, score, image, imagePosition }) {
  return (
    <Card as="article" className="profile-card compact-profile-card motion-card" data-reveal>
      <Avatar
        name={name}
        src={image}
        alt=""
        style={imagePosition ? { '--avatar-position': imagePosition } : undefined}
      />
      <h3>{name}</h3>
      <RRSBadge score={score} />
    </Card>
  )
}

function CrewVisual() {
  return (
    <div className="crew-visual" role="img" aria-label="One SDR in the centre, linked to four AI agents: Research, Enrich, Sequence and Signals">
      <svg className="crew-lines" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
        <path d="M200 120 L60 40 M200 120 L340 40 M200 120 L60 200 M200 120 L340 200" />
      </svg>
      <div className="crew-sdr">
        <span>Your SDR</span>
        <strong>Calls · judgement · relationships</strong>
      </div>
      {crewAgents.map((agent, index) => (
        <div className={`crew-agent crew-agent-${index + 1}`} key={agent}>
          <span>AI agent</span>
          <strong>{agent}</strong>
        </div>
      ))}
    </div>
  )
}

function StepsVisual() {
  return (
    <div className="native-visual steps-visual" aria-label="Talvara five-step process">
      {howSteps.map(([title], index) => (
        <div key={title}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <strong>{title}</strong>
        </div>
      ))}
    </div>
  )
}

function CohortSignalVisual() {
  const featured = ['Joy E.', 'Kwesi D.', 'Faustina A.', 'Alice O.', 'Mark Q.']

  return (
    <div className="native-visual cohort-signal-visual" aria-label="Assessed SDR talent pool">
      <div className="cohort-avatar-row">
        {featured.map((name) => (
          <Avatar
            key={name}
            name={name}
            src={sdrHeadshots[name]}
            style={sdrHeadshotPositions[name] ? { '--avatar-position': sdrHeadshotPositions[name] } : undefined}
          />
        ))}
      </div>
      <div className="cohort-signal-copy">
        <strong>Assessed SDRs</strong>
        <span>Across Cohort 1 and Cohort 2</span>
      </div>
      <div className="cohort-signal-meta">
        <span>RRS 7.0+ deployment gate</span>
        <span>Active cohorts: Nigeria & Ghana</span>
      </div>
    </div>
  )
}

function ContactSignalVisual() {
  return (
    <div className="native-visual contact-signal-visual" aria-label="Talvara response process">
      <div>
        <span>01</span>
        <strong>Tell us the pipeline problem</strong>
      </div>
      <div>
        <span>02</span>
        <strong>Founder-led review</strong>
      </div>
      <div>
        <span>03</span>
        <strong>Reply within 24 hours</strong>
      </div>
    </div>
  )
}

function Contact() {
  const [formStatus, setFormStatus] = useState('idle')
  const [fieldErrors, setFieldErrors] = useState({})

  function errorMessageFor(field) {
    if (field.validity.valueMissing) return 'This field is required.'
    if (field.validity.typeMismatch) return 'Enter a valid email address.'
    return field.validationMessage
  }

  function handleFieldBlur(event) {
    const field = event.target
    if (!fieldErrors[field.name]) return
    setFieldErrors((errors) => ({
      ...errors,
      [field.name]: field.validity.valid ? undefined : errorMessageFor(field),
    }))
  }

  function fieldProps(name) {
    const errorId = `${name}-error`
    return {
      name,
      onBlur: handleFieldBlur,
      'aria-invalid': fieldErrors[name] ? 'true' : undefined,
      'aria-describedby': fieldErrors[name] ? errorId : undefined,
    }
  }

  function fieldError(name) {
    if (!fieldErrors[name]) return null
    return (
      <span className="field-error" id={`${name}-error`}>
        {fieldErrors[name]}
      </span>
    )
  }

  async function handleContactSubmit(event) {
    event.preventDefault()

    const form = event.currentTarget
    if (!form.checkValidity()) {
      const invalidFields = Array.from(form.elements).filter(
        (field) => field.willValidate && !field.validity.valid,
      )
      setFieldErrors(
        Object.fromEntries(invalidFields.map((field) => [field.name, errorMessageFor(field)])),
      )
      invalidFields[0]?.focus()
      return
    }
    setFieldErrors({})

    setFormStatus('sending')
    const payload = new URLSearchParams(new FormData(form))

    try {
      await fetch(GOOGLE_FORM_ACTION, {
        method: 'POST',
        mode: 'no-cors',
        body: payload,
      })
      setFormStatus('sent')
      form.reset()
    } catch (error) {
      console.error('Talvara enquiry submission failed:', error)
      setFormStatus('error')
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Get In Touch"
        title="A real conversation. No sequences."
        subtitle="Every enquiry gets a personal response within 24 hours - from a person, not an automated system. Tell us your pipeline problem. We'll tell you honestly whether Talvara is the right fit."
        visual={<ContactSignalVisual />}
      />
      <section className="section">
        <div className="contact-grid">
          <form
            className="contact-form"
            action={GOOGLE_FORM_ACTION}
            method="post"
            encType="application/x-www-form-urlencoded"
            acceptCharset="UTF-8"
            onSubmit={handleContactSubmit}
            noValidate
            data-reveal
          >
            <input type="hidden" name="fvv" value="1" />
            <input type="hidden" name="pageHistory" value="0" />
            <input type="hidden" name="submit" value="Submit" />
            <input type="hidden" name={`${googleFormFields.stage}_sentinel`} value="" />
            <input type="hidden" name={`${googleFormFields.situation}_sentinel`} value="" />
            <label>
              First name
              <Input {...fieldProps(googleFormFields.firstName)} autoComplete="given-name" required />
              {fieldError(googleFormFields.firstName)}
            </label>
            <label>
              Last name
              <Input {...fieldProps(googleFormFields.lastName)} autoComplete="family-name" required />
              {fieldError(googleFormFields.lastName)}
            </label>
            <label>
              Email
              <Input {...fieldProps(googleFormFields.email)} type="email" autoComplete="email" required />
              {fieldError(googleFormFields.email)}
            </label>
            <label>
              Company
              <Input {...fieldProps(googleFormFields.company)} autoComplete="organization" required />
              {fieldError(googleFormFields.company)}
            </label>
            <label>
              Role / Title
              <Input {...fieldProps(googleFormFields.role)} required />
              {fieldError(googleFormFields.role)}
            </label>
            <label>
              Company stage
              <Select {...fieldProps(googleFormFields.stage)} defaultValue="" required>
                <option value="" disabled>Select stage</option>
                {companyStageOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
              {fieldError(googleFormFields.stage)}
            </label>
            <label>
              Current outbound situation
              <Select {...fieldProps(googleFormFields.situation)} defaultValue="" required>
                <option value="" disabled>Select situation</option>
                {outboundSituationOptions.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
              {fieldError(googleFormFields.situation)}
            </label>
            <label className="full">
              Message
              <Textarea
                {...fieldProps(googleFormFields.message)}
                rows="6"
                placeholder="What's your outbound challenge? What have you already tried?"
                required
              />
              {fieldError(googleFormFields.message)}
            </label>
            {formStatus === 'sent' && (
              <p className="form-status full" role="status">
                Thanks. Your enquiry has been sent to Talvara.
              </p>
            )}
            {formStatus === 'error' && (
              <p className="form-status form-status-error full" role="alert">
                The form could not send. Please email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or book a discovery call.
              </p>
            )}
            <Button className="button primary full" type="submit" disabled={formStatus === 'sending'}>
              {formStatus === 'sending' ? 'Sending...' : 'Send Enquiry'}
            </Button>
          </form>
          <Card as="aside" className="call-card cta-card conversion-card motion-card" data-reveal>
            <Eyebrow>Prefer a call?</Eyebrow>
            <h2>Book a Discovery Call</h2>
            <p>
              Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We
              respond within 24 hours on business days.
            </p>
            <ul className="call-expectations">
              <li>Your current pipeline situation and what's already been tried</li>
              <li>Your ICP, outbound targets, and what a win looks like</li>
              <li>An honest assessment of whether Talvara fits right now</li>
              <li>Whether the pilot or another offer is the right starting point</li>
              <li>Timeline, pricing, and next steps - all answered in the call</li>
            </ul>
            <p>
              If Talvara isn't the right fit right now, we'll say so - and tell you
              when to come back.
            </p>
            <CTAButton href={CALENDLY_URL} variant="dark">Book a Discovery Call</CTAButton>
          </Card>
        </div>
      </section>
    </>
  )
}

function NotFound() {
  return (
    <>
      <PageHero
        eyebrow="404"
        title="This page does not exist."
        subtitle="The link may be old or mistyped. Everything about Talvara is one click away."
      />
      <section className="section">
        <div className="not-found-actions">
          <ButtonRow>
            <CTAButton />
            <CTAButton href="/" variant="outline-dark">Go to the homepage</CTAButton>
          </ButtonRow>
        </div>
      </section>
    </>
  )
}

const planFormSteps = ['First, the basics', 'What you sell, and to whom', 'Your numbers']

const planBuildChecklist = [
  'Reading your business',
  'Sizing your market',
  'Mapping your buyers',
  'Drafting your playbook',
  'Strategist review',
]

const planNextSteps = [
  ['Day 0', 'we confirm your pricing by email'],
  ['Day 1', 'briefing call with your strategist'],
  ['Day 7', 'kick-off with your SDR'],
  ['Day 12', 'outbound goes live'],
]

const PLAN_BUILD_MS = 7000

async function postJSON(url, body) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`${url} responded ${response.status}`)
  return response.json()
}

function validatePlanScreen(screen, answers) {
  const errors = {}
  if (screen === 1) {
    if (!answers.name.trim()) errors.name = 'Enter your name.'
    if (!answers.company.trim()) errors.company = 'Enter your company.'
    if (answers.website.trim() && !/^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(answers.website.trim())) {
      errors.website = 'Enter a website like yourcompany.co.uk, or leave it blank.'
    }
  }
  if (screen === 2 && !answers.service) errors.service = 'Choose what you provide.'
  return errors
}

function RevenuePlan() {
  const [screen, setScreen] = useState(1)
  const [answers, setAnswers] = useState({
    name: '',
    company: '',
    website: '',
    service: '',
    signers: [],
    regions: [],
    contractValue: defaultContractValue,
    goal: defaultGoal,
    seller: sellerOptions[0],
  })
  const [errors, setErrors] = useState({})
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [accessStatus, setAccessStatus] = useState('idle')
  const [ticked, setTicked] = useState(0)
  const planRequest = useRef(null)
  const headingRef = useRef(null)
  const hasMounted = useRef(false)

  const plan = useMemo(
    () => calculatePlan(answers.contractValue, answers.goal),
    [answers.contractValue, answers.goal],
  )
  const firstName = answers.name.trim().split(/\s+/)[0]

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }
    const heading = headingRef.current
    heading?.focus({ preventScroll: true })
    heading?.closest('.plan-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [screen])

  useEffect(() => {
    if (screen !== 4) return undefined
    const step = PLAN_BUILD_MS / (planBuildChecklist.length + 1)
    const timers = planBuildChecklist.map((_, index) =>
      setTimeout(() => setTicked(index + 1), step * (index + 1)),
    )
    timers.push(setTimeout(() => setScreen(5), PLAN_BUILD_MS))
    return () => timers.forEach((timer) => clearTimeout(timer))
  }, [screen])

  const update = (field, value) => {
    setAnswers((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const toggle = (field, option) => {
    setAnswers((current) => ({
      ...current,
      [field]: current[field].includes(option)
        ? current[field].filter((item) => item !== option)
        : [...current[field], option],
    }))
  }

  const handleStep = (event) => {
    event.preventDefault()
    const nextErrors = validatePlanScreen(screen, answers)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      event.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    if (screen === 3) {
      // First of the two moments data leaves the browser.
      planRequest.current = postJSON('/api/plan', { answers, plan }).catch((error) => {
        console.error('Revenue plan submission failed:', error)
        return null
      })
      setTicked(0)
    }
    setScreen(screen + 1)
  }

  const handleAccess = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = 'Enter a valid work email.'
    if (!consent) nextErrors.consent = 'Please agree to the privacy policy to continue.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      event.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }

    setAccessStatus('sending')
    try {
      const ids = (await planRequest.current) || {}
      await postJSON('/api/access', {
        email: email.trim(),
        consent,
        answers,
        plan,
        contactId: ids.contactId,
        dealId: ids.dealId,
      })
      setAccessStatus('idle')
      setScreen(7)
    } catch (error) {
      console.error('Access request failed:', error)
      setAccessStatus('error')
    }
  }

  const fieldError = (field) =>
    errors[field] ? (
      <span className="plan-error" id={`plan-${field}-error`}>
        {errors[field]}
      </span>
    ) : null

  const errorProps = (field) =>
    errors[field] ? { 'aria-invalid': 'true', 'aria-describedby': `plan-${field}-error` } : {}

  return (
    <section className="section plan-page">
      <div className="plan-intro">
        <Eyebrow>Revenue plan</Eyebrow>
        <h1>{PLAN_CTA}</h1>
        <p>Three short steps. Your tailored plan and price at the end.</p>
      </div>

      <Card className="plan-card feature-card">
        {screen <= 3 && (
          <form onSubmit={handleStep} noValidate>
            <div className="plan-progress" aria-hidden="true">
              {planFormSteps.map((label, index) => (
                <span key={label} className={index < screen ? 'is-done' : ''} />
              ))}
            </div>
            <p className="plan-step-count">Step {screen} of 3</p>
            <h2 ref={headingRef} tabIndex={-1}>{planFormSteps[screen - 1]}</h2>

            {screen === 1 && (
              <div className="plan-fields">
                <label>
                  Your name
                  <Input
                    value={answers.name}
                    onChange={(event) => update('name', event.target.value)}
                    autoComplete="name"
                    required
                    {...errorProps('name')}
                  />
                  {fieldError('name')}
                </label>
                <label>
                  Company
                  <Input
                    value={answers.company}
                    onChange={(event) => update('company', event.target.value)}
                    autoComplete="organization"
                    required
                    {...errorProps('company')}
                  />
                  {fieldError('company')}
                </label>
                <label>
                  Website (optional)
                  <Input
                    value={answers.website}
                    onChange={(event) => update('website', event.target.value)}
                    inputMode="url"
                    autoComplete="url"
                    placeholder="yourcompany.co.uk"
                    {...errorProps('website')}
                  />
                  {fieldError('website')}
                </label>
              </div>
            )}

            {screen === 2 && (
              <div className="plan-fields">
                <label>
                  What do you provide?
                  <Select
                    value={answers.service}
                    onChange={(event) => update('service', event.target.value)}
                    required
                    {...errorProps('service')}
                  >
                    <option value="" disabled>Choose one</option>
                    {serviceOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </Select>
                  {fieldError('service')}
                </label>
                <ChipGroup
                  legend="Who signs your contracts? (pick any)"
                  options={signerOptions}
                  selected={answers.signers}
                  onToggle={(option) => toggle('signers', option)}
                />
                <ChipGroup
                  legend="Which regions do you cover? (pick any)"
                  options={regionOptions}
                  selected={answers.regions}
                  onToggle={(option) => toggle('regions', option)}
                />
              </div>
            )}

            {screen === 3 && (
              <div className="plan-fields">
                <label>
                  Average annual contract value
                  <Select value={answers.contractValue} onChange={(event) => update('contractValue', event.target.value)}>
                    {contractValueOptions.map(({ label }) => (
                      <option key={label} value={label}>{label}</option>
                    ))}
                  </Select>
                </label>
                <label>
                  New contract value to win in the next 12 months
                  <Select value={answers.goal} onChange={(event) => update('goal', event.target.value)}>
                    {goalOptions.map(({ label }) => (
                      <option key={label} value={label}>{label}</option>
                    ))}
                  </Select>
                </label>
                <label>
                  Who sells today?
                  <Select value={answers.seller} onChange={(event) => update('seller', event.target.value)}>
                    {sellerOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </Select>
                </label>
              </div>
            )}

            <div className="plan-actions">
              {screen > 1 && (
                <Button className="button outline-dark" onClick={() => setScreen(screen - 1)}>
                  Back
                </Button>
              )}
              <Button className="button primary" type="submit">
                {screen === 3 ? 'Build my plan' : 'Continue'}
              </Button>
            </div>
          </form>
        )}

        {screen === 4 && (
          <div className="plan-building">
            <h2 ref={headingRef} tabIndex={-1}>Building your plan</h2>
            <ul className="plan-checklist" aria-live="polite">
              {planBuildChecklist.map((item, index) => (
                <li key={item} className={index < ticked ? 'is-done' : ''}>
                  <span className="plan-check" aria-hidden="true" />
                  {item}
                  <span className="sr-only">{index < ticked ? ' (done)' : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {screen === 5 && plan && (
          <div className="plan-result">
            <h2 ref={headingRef} tabIndex={-1}>
              {firstName}, here's how Talvara wins {answers.company.trim()} new contracts
            </h2>
            <div className="plan-result-grid">
              <div className="plan-panel">
                <h3>Who you'll target</h3>
                <ul>
                  {planTargets.map((target) => (
                    <li key={target}>{target}</li>
                  ))}
                </ul>
              </div>
              <div className="plan-panel">
                <h3>What your goal takes</h3>
                <dl>
                  <div><dt>Contracts needed</dt><dd>{plan.deals}</dd></div>
                  <div><dt>Meetings a month</dt><dd>{plan.meetingsPerMonth}</dd></div>
                  <div><dt>Crews needed</dt><dd>{plan.crews}</dd></div>
                </dl>
                {plan.crews > 1 && (
                  <p className="plan-note">
                    Your goal needs about {plan.crews} crews. Most clients start with
                    one and scale on proof.
                  </p>
                )}
                <p className="plan-muted">
                  Based on {answers.goal} at {answers.contractValue} a contract
                </p>
              </div>
              <div className="plan-panel plan-price">
                <h3>Your price</h3>
                <p className="plan-price-main">
                  Pilot: {formatGBP(planPricing.pilotTotal)} for 90 days
                  <span>{formatGBP(planPricing.pilotMonthly)} a month, one crew</span>
                </p>
                <p>Then {formatGBP(planPricing.ongoingMonthlyPerCrew)} a month per crew</p>
                <ul className="plan-included">
                  {planPricing.included.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="plan-muted">
                  In-house SDR: {planPricing.inHouseAnnual} a year fully loaded,{' '}
                  {planPricing.inHouseRamp} to first outbound
                </p>
              </div>
            </div>
            <p className="plan-how-label">How it works</p>
            <ol className="plan-how">
              {howSteps.map(([title], index) => (
                <li key={title}>
                  <span>{index + 1}</span> {title}
                </li>
              ))}
            </ol>
            <p className="plan-small-print">
              Planning assumptions: 1 in 8 meetings becomes a contract; one crew books
              around 12 qualified meetings a month. Confirmed on your strategy call.
            </p>
            <div className="plan-actions">
              <Button className="button primary" onClick={() => setScreen(6)}>
                Request access
              </Button>
            </div>
          </div>
        )}

        {screen === 6 && (
          <form onSubmit={handleAccess} noValidate>
            <h2 ref={headingRef} tabIndex={-1}>Request access</h2>
            <div className="plan-fields">
              <label>
                Work email
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setErrors((current) => ({ ...current, email: undefined }))
                  }}
                  autoComplete="email"
                  required
                  {...errorProps('email')}
                />
                {fieldError('email')}
              </label>
              <label className="plan-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked)
                    setErrors((current) => ({ ...current, consent: undefined }))
                  }}
                  {...errorProps('consent')}
                />
                <span>
                  I agree to the <Link href="/privacy-policy">privacy policy</Link>.
                  We use your details to send your plan and arrange your briefing call.
                </span>
              </label>
              {fieldError('consent')}
            </div>
            {accessStatus === 'error' && (
              <p className="form-status form-status-error" role="alert">
                That didn't send. Please try again, or email {CONTACT_EMAIL}.
              </p>
            )}
            <div className="plan-actions">
              <Button className="button outline-dark" onClick={() => setScreen(5)}>
                Back
              </Button>
              <Button className="button primary" type="submit" disabled={accessStatus === 'sending'}>
                {accessStatus === 'sending' ? 'Sending...' : 'Request access'}
              </Button>
            </div>
          </form>
        )}

        {screen === 7 && (
          <div className="plan-confirmation">
            <h2 ref={headingRef} tabIndex={-1}>
              <span className="plan-check is-done" aria-hidden="true" />
              You're in, {firstName}
            </h2>
            <ol>
              {planNextSteps.map(([day, detail]) => (
                <li key={day}>
                  <strong>{day}:</strong> {detail}
                </li>
              ))}
            </ol>
            <p className="plan-muted">We'll be in touch within one working day.</p>
          </div>
        )}
      </Card>
    </section>
  )
}

function ChipGroup({ legend, options, selected, onToggle }) {
  return (
    <fieldset className="plan-chips">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <button
            type="button"
            key={option}
            className="plan-chip"
            aria-pressed={selected.includes(option)}
            onClick={() => onToggle(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function PageHero({ eyebrow, title, subtitle, className = '', visual }) {
  return (
    <section className={`page-hero dark-section ${className}`}>
      <div data-reveal>
        <Eyebrow dark>{eyebrow}</Eyebrow>
        <h1 data-word-reveal>{title}</h1>
        <p>{subtitle}</p>
        {visual && <div className="page-hero-visual">{visual}</div>}
      </div>
    </section>
  )
}

function Legal({ type }) {
  const page = legalPages[type]

  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={page.title}
        subtitle={page.subtitle}
      />
      <section className="section">
        <Card className="legal-note legal-document feature-card motion-card" data-reveal>
          <div className="legal-document-header">
            <span>Last updated: {legalUpdated}</span>
            <p>{page.notice}</p>
          </div>
          {page.sections.map((section) => (
            <section className="legal-section" key={section.heading}>
              <h2>{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </Card>
      </section>
    </>
  )
}

export default App
