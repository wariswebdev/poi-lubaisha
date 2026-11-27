export type PoiDimensions = {
  technology: number
  digitalLearning: number
  mentorship: number
  opportunityAccess: number
}

export type PoiResponse = {
  province: string
  city: string
  setting: string
  institution: string
  income: string
  parentEducation: string
  universityCity: string
  universityStudent: boolean
  aiUsage: string
  careerConfidence: number
  aspiration: string
  barriers: string[]
  score: number
  dimensions: PoiDimensions
}

export type PoiDataset = {
  responses: PoiResponse[]
  excludedRows: number
}

const headers = {
  province: 'Province',
  city: 'City or Town',
  setting: 'Community Setting',
  institution: 'Type of Institution',
  income: 'Household Monthly Income',
  parentEducation: 'Highest Parental Education',
  laptop: 'Which devices do you personally use for your studies? (Laptop/Desktop Computer)',
  reliability: 'How would you rate the reliability of your internet access?',
  hours: 'How many hours of internet access do you have per day (on average)?',
  personalDevice: 'I have access to a personal device for studying.',
  aiUsage: 'How often do you use AI tools (e.g., ChatGPT, Gemini, etc.) for learning or work?',
  resources: 'Which online educational resources do you frequently use?',
  techConfidence: 'I feel confident using technology to learn new skills.',
  mentor: 'Do you currently have a mentor or career guide?',
  mentorEncouragement: 'I have teachers or mentors who encourage my ambitions.',
  knowsResources: 'I know where to find quality educational resources online.',
  knowsScholarships:
    'I know how to access scholarships, internships, competitions, and research opportunities.',
  missedOpportunity:
    'Have you ever felt you missed an opportunity (scholarship, job, etc.) because of your technology access, finances, or geography?',
  careerConfidence:
    'How confident are you that your current environment provides the resources needed to pursue this career?',
  aspiration: 'Which career or profession do you currently aspire to pursue?',
  barriers: 'What are the biggest barriers preventing your success?',
  universityStudent: 'Are you currently a university student?',
  universityCity: 'City of University',
} as const

const likert: Record<string, number> = {
  'Strongly Disagree': 0,
  Disagree: 25,
  Neutral: 50,
  Agree: 75,
  'Strongly Agree': 100,
}

const reliability: Record<string, number> = {
  'Very Poor': 0,
  Poor: 25,
  Average: 50,
  Good: 75,
  Excellent: 100,
}

const internetHours: Record<string, number> = {
  'Less than 1 hour': 0,
  '1-3 hours': 100 / 3,
  '4-6 hours': 200 / 3,
  'More than 6 hours': 100,
}

const aiFrequency: Record<string, number> = {
  Never: 0,
  Occasionally: 100 / 3,
  Weekly: (200 / 3),
  Daily: 100,
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === ',' && !quoted) {
      row.push(cell)
      cell = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1
      row.push(cell)
      if (row.some((value) => value.trim() !== '')) rows.push(row)
      row = []
      cell = ''
    } else {
      cell += character
    }
  }

  if (quoted) throw new Error('The CSV contains an unclosed quoted field.')
  if (cell || row.length) {
    row.push(cell)
    if (row.some((value) => value.trim() !== '')) rows.push(row)
  }
  return rows
}

function requiredValue(row: Record<string, string>, header: string): string {
  const value = row[header]?.trim()
  if (!value) throw new Error(`Missing value in "${header}"`)
  return value
}

function scoreResponse(row: Record<string, string>): PoiResponse {
  const readScale = (header: string, scale: Record<string, number>) => {
    const value = requiredValue(row, header)
    if (!Object.hasOwn(scale, value)) {
      throw new Error(`Unrecognised answer "${value}" in "${header}"`)
    }
    return scale[value]
  }

  const laptop = requiredValue(row, headers.laptop).toUpperCase()
  if (laptop !== 'TRUE' && laptop !== 'FALSE') {
    throw new Error(`Unrecognised laptop response "${laptop}"`)
  }
  const mentor = requiredValue(row, headers.mentor)
  if (mentor !== 'Yes' && mentor !== 'No') {
    throw new Error(`Unrecognised mentor response "${mentor}"`)
  }

  const confidence = Number(requiredValue(row, headers.careerConfidence))
  if (!Number.isFinite(confidence) || confidence < 1 || confidence > 5) {
    throw new Error('Career confidence must be a number from 1 to 5')
  }

  const technology =
    (2 * (laptop === 'TRUE' ? 100 : 0) +
      2 * readScale(headers.reliability, reliability) +
      2 * readScale(headers.personalDevice, likert) +
      readScale(headers.hours, internetHours)) /
    7
  const digitalLearning =
    (readScale(headers.aiUsage, aiFrequency) +
      (requiredValue(row, headers.resources).includes('None of the above') ? 0 : 100) +
      readScale(headers.techConfidence, likert)) /
    3
  const mentorship =
    ((mentor === 'Yes' ? 100 : 0) + readScale(headers.mentorEncouragement, likert)) / 2
  const missedOpportunity = readScale(headers.missedOpportunity, {
    Yes: 0,
    Unsure: 50,
    No: 100,
  })
  const opportunityAccess =
    (readScale(headers.knowsResources, likert) +
      readScale(headers.knowsScholarships, likert) +
      missedOpportunity +
      ((confidence - 1) / 4) * 100) /
    4
  const dimensions = {
    technology,
    digitalLearning,
    mentorship,
    opportunityAccess,
  }

  return {
    province: requiredValue(row, headers.province),
    city: requiredValue(row, headers.city),
    setting: requiredValue(row, headers.setting),
    institution: requiredValue(row, headers.institution),
    income: requiredValue(row, headers.income),
    parentEducation: requiredValue(row, headers.parentEducation),
    universityCity: row[headers.universityCity]?.trim() ?? '',
    universityStudent: row[headers.universityStudent]?.trim() === 'Yes',
    aiUsage: requiredValue(row, headers.aiUsage),
    careerConfidence: confidence,
    aspiration: requiredValue(row, headers.aspiration),
    barriers: (row[headers.barriers] ?? '')
      .split(',')
      .map((barrier) => barrier.trim())
      .filter(Boolean),
    score:
      (technology + digitalLearning + mentorship + opportunityAccess) / 4,
    dimensions,
  }
}

export function parsePoiCsv(text: string): PoiDataset {
  const [headerRow, ...dataRows] = parseCsv(text)
  if (!headerRow) throw new Error('The dataset is empty.')

  const normalizedHeaders = headerRow.map((header) => header.replace(/^\uFEFF/, '').trim())
  const missingHeaders = Object.values(headers).filter(
    (header) => !normalizedHeaders.includes(header),
  )
  if (missingHeaders.length) {
    throw new Error(
      `The CSV is missing required POI v1 fields: ${missingHeaders.join(', ')}`,
    )
  }

  const responses: PoiResponse[] = []
  let excludedRows = 0
  for (const values of dataRows) {
    const row = Object.fromEntries(
      normalizedHeaders.map((header, index) => [header, values[index] ?? '']),
    )
    try {
      responses.push(scoreResponse(row))
    } catch {
      excludedRows += 1
    }
  }

  if (!responses.length) {
    throw new Error('No complete, valid POI v1 responses were found.')
  }
  return { responses, excludedRows }
}

export function getScoreBand(score: number): string {
  if (score >= 90) return 'Exceptional opportunity'
  if (score >= 75) return 'High opportunity'
  if (score >= 60) return 'Moderate'
  if (score >= 40) return 'Low'
  return 'Critical opportunity gap'
}

export function getIncomeBand(income: string): string {
  if (
    income === '500,000 - 10,00,000' ||
    income === '10,00,000 - 20,00,000' ||
    income === 'Above 20,00,000'
  ) {
    return 'Above 500,000'
  }
  if (income === 'Above 100,000') return 'Ambiguous (excluded)'
  if (income === 'Prefer not to say') return 'Not reported'
  if (income === 'Below 20,000') return 'Below 20,000'
  if (income === '20,000 - 50,000') return '20,000–50,000'
  if (income === '50,000 - 100,000') return '50,000–100,000'
  if (income === '100,000 - 500,000') return '100,000–500,000'
  return income
}

