export type FormResult = 'W' | 'D' | 'L'

export type StandingRow = {
  rank?: number
  team: string
  crest: string
  crestUrl?: string | null
  played: number
  won: number
  drawn: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDifference?: number
  points?: number
  form: FormResult[]
}

export type Competition = {
  slug: string
  name: string
  region: string
  country: string
  shortName: string
  qualificationLabel: string
  qualifyingSpots: number
}

export const competitionDirectory: Competition[] = [
  {
    slug: 'wsl',
    name: "Women's Super League",
    region: 'ENGLAND',
    country: 'England',
    shortName: 'WSL',
    qualificationLabel: 'Champions League places',
    qualifyingSpots: 3,
  },
  {
    slug: 'nwsl',
    name: 'National Women’s Soccer League',
    region: 'UNITED STATES',
    country: 'United States',
    shortName: 'NWSL',
    qualificationLabel: 'Playoff positions',
    qualifyingSpots: 4,
  },
  {
    slug: 'uwcl',
    name: "UEFA Women's Champions League",
    region: 'EUROPE',
    country: 'Europe',
    shortName: 'UWCL',
    qualificationLabel: 'Knockout stage places',
    qualifyingSpots: 4,
  },
  {
    slug: 'liga-f',
    name: 'Liga F',
    region: 'SPAIN',
    country: 'Spain',
    shortName: 'LIGA F',
    qualificationLabel: 'European qualification places',
    qualifyingSpots: 3,
  },
  {
    slug: 'frauen-bundesliga',
    name: 'Frauen-Bundesliga',
    region: 'GERMANY',
    country: 'Germany',
    shortName: 'FBL',
    qualificationLabel: 'European qualification places',
    qualifyingSpots: 3,
  },
]
