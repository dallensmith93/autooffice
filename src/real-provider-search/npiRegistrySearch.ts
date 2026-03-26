import type { RealProviderResult } from '../types'
import type { RegistrySearchMeta } from '../types/recommendation'
import type { ProviderSearchPort, ProviderSearchQuery } from './ProviderSearchPort'
import { MockProviderSearch } from './mockProviderSearch'

/** NUCC-style labels when API returns null `desc` on taxonomy. */
const CODE_TO_SPECIALTY: Record<string, string> = {
  '207Q00000X': 'Family Medicine',
  '207R00000X': 'Internal Medicine',
  '208000000X': 'Pediatrics',
  '207N00000X': 'Dermatology',
  '207P00000X': 'Emergency Medicine',
  '261QU0200X': 'Urgent Care',
  '2084P0800X': 'Psychiatry',
  '2084P0010X': 'Psychiatry',
  '207RX0202X': 'Medical Oncology',
  '207RR0500X': 'Internal Medicine, Rheumatology',
  '207RG0100X': 'Internal Medicine, Gastroenterology',
  '207RI0011X': 'Internal Medicine, Interventional Cardiology',
  '207W00000X': 'Ophthalmology',
  '207X00000X': 'Orthopaedic Surgery',
  '207XS0114X': 'Orthopaedic Surgery, Foot and Ankle',
  '207YP0228X': 'Pediatric Otolaryngology',
  '207YS0012X': 'Plastic Surgery',
  '207Y00000X': 'Otolaryngology',
  '207ZP0104X': 'Pathology',
  '246ZE0600X': 'Electroneurodiagnostic',
}

type NpiAddr = {
  address_1?: string
  address_purpose?: string
  city?: string
  state?: string
  postal_code?: string
  telephone_number?: string
}

type NpiTaxonomy = {
  code?: string
  desc?: string | null
  primary?: boolean
}

type NpiResultRow = {
  number?: string
  enumeration_type?: string
  basic?: {
    status?: string
    organization_name?: string
    first_name?: string
    last_name?: string
    name_prefix?: string
    credential?: string
  }
  addresses?: NpiAddr[]
  practiceLocations?: NpiAddr[]
  taxonomies?: NpiTaxonomy[]
}

type NpiResponse = {
  result_count?: number
  results?: NpiResultRow[]
  Errors?: { description?: string }[]
}

function sanitizeZip(zip: string): string {
  const d = zip.replace(/\D/g, '').slice(0, 5)
  return d.length === 5 ? d : '94107'
}

function zip5FromPostal(pc: string | undefined): string {
  if (!pc) return ''
  const d = pc.replace(/\D/g, '')
  return d.slice(0, 5)
}

function zipDistanceMiles(a: string, b: string): number {
  if (a === b) return 1.2
  if (a.length >= 3 && b.length >= 3 && a.slice(0, 3) === b.slice(0, 3)) return 6.5
  return 14 + (Math.abs((a.charCodeAt(0) || 0) - (b.charCodeAt(0) || 0)) % 11)
}

/** Merge issue-derived taxonomy filters with triage fallback (deduped, ordered). */
export function resolveTaxonomySearchChain(q: ProviderSearchQuery): string[] {
  const fromIssue = (q.taxonomyDescriptions ?? []).map((s) => s.trim()).filter(Boolean)
  const fallback = taxonomyDescriptionForQuery(q)
  const merged = [...fromIssue]
  if (!merged.includes(fallback)) merged.push(fallback)
  return [...new Set(merged)]
}

export function taxonomyDescriptionForQuery(q: ProviderSearchQuery): string {
  const hints = q.specialtyHints.map((h) => h.toLowerCase())
  const path = q.triage?.primaryPath

  if (path === 'emergency_care') return 'Emergency Medicine'
  if (path === 'urgent_care') {
    if (hints.some((h) => h.includes('orth'))) return 'Orthopaedic Surgery'
    if (hints.some((h) => h.includes('ped'))) return 'Pediatrics'
    return 'Urgent Care'
  }
  if (path === 'specialist') {
    if (hints.some((h) => h.includes('derm'))) return 'Dermatology'
    if (hints.some((h) => h.includes('psych') || h.includes('mental'))) return 'Psychiatry'
    if (hints.some((h) => h.includes('pulm') || h.includes('respiratory'))) return 'Pulmonary'
    return 'Internal Medicine'
  }
  if (path === 'telehealth') return 'Family Medicine'
  return 'Family Medicine'
}

function pickAddress(
  row: NpiResultRow,
  nearZip: string,
): { addr: NpiAddr; zip: string } | null {
  const z3 = nearZip.slice(0, 3)
  const pools: NpiAddr[] = [
    ...(row.practiceLocations ?? []),
    ...(row.addresses ?? []),
  ]
  const loc = pools.filter((a) => (a.address_purpose ?? '').toUpperCase() === 'LOCATION')
  const use = loc.length ? loc : pools
  const matchZip = use.find((a) => zip5FromPostal(a.postal_code) === nearZip)
  if (matchZip)
    return { addr: matchZip, zip: zip5FromPostal(matchZip.postal_code) || nearZip }
  const near = use.find((a) => zip5FromPostal(a.postal_code).startsWith(z3))
  if (near) return { addr: near, zip: zip5FromPostal(near.postal_code) || nearZip }
  const first = use[0]
  if (first) return { addr: first, zip: zip5FromPostal(first.postal_code) || nearZip }
  return null
}

function primarySpecialty(row: NpiResultRow): string {
  const tax = row.taxonomies ?? []
  const prim = tax.find((t) => t.primary) ?? tax[0]
  if (!prim) return 'Healthcare Provider'
  if (prim.desc && prim.desc.trim()) return prim.desc.trim()
  if (prim.code && CODE_TO_SPECIALTY[prim.code]) return CODE_TO_SPECIALTY[prim.code]!
  return prim.code ? `Taxonomy ${prim.code}` : 'Healthcare Provider'
}

function formatPhone(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null
  const d = raw.replace(/\D/g, '')
  if (d.length === 10)
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  return raw.trim()
}

function providerName(row: NpiResultRow): string {
  const b = row.basic
  if (!b) return 'Unknown provider'
  if (b.organization_name?.trim()) return b.organization_name.trim()
  const parts = [b.name_prefix, b.first_name, b.last_name, b.credential]
    .filter(Boolean)
    .join(' ')
    .replace(/--/g, '')
    .trim()
  return parts || 'Unknown provider'
}

function rowHasTelehealthTaxonomy(row: NpiResultRow): boolean {
  const t = (row.taxonomies ?? []).map((x) => `${x.desc ?? ''} ${x.code ?? ''}`.toLowerCase())
  return t.some((s) => s.includes('telemedicine') || s.includes('telehealth'))
}

function parseNpiRow(row: NpiResultRow, nearZip: string): RealProviderResult | null {
  if ((row.basic?.status ?? 'A').toUpperCase() !== 'A') return null
  const npi = row.number
  if (!npi) return null
  const picked = pickAddress(row, nearZip)
  if (!picked) return null
  const { addr, zip } = picked
  const line = [addr.address_1].filter(Boolean).join(', ')
  if (!line) return null

  const spec = primarySpecialty(row)
  const dist = zipDistanceMiles(nearZip, zip)

  return {
    id: `npi-${npi}`,
    npiNumber: npi,
    name: providerName(row),
    specialtyCategory: spec,
    addressLine: line,
    city: addr.city ?? '',
    state: addr.state ?? '',
    zip,
    distanceMiles: Number(dist.toFixed(1)),
    phone: formatPhone(addr.telephone_number),
    telehealth: rowHasTelehealthTaxonomy(row),
    acceptsInsuranceHints: [],
    nextAvailableSummary: 'NPI registry — call the office for availability',
    source: 'live',
  }
}

function buildDirectCmsNpiUrl(params: Record<string, string>): string {
  const u = new URL('https://npiregistry.cms.hhs.gov/api/')
  u.searchParams.set('version', '2.1')
  for (const [k, v] of Object.entries(params)) {
    if (v) u.searchParams.set(k, v)
  }
  return u.toString()
}

function buildNpiUrl(params: Record<string, string>): string {
  const useDirect = import.meta.env.VITE_NPI_DIRECT === 'true'
  const envPath = (import.meta.env.VITE_NPI_PROXY_PATH as string | undefined) ?? '/npi-registry'
  const baseUrl = (import.meta.env.BASE_URL ?? '/').replace(/\/$/, '')
  const proxyPath = envPath.startsWith('/') ? `${baseUrl}${envPath}` : `${baseUrl}/${envPath}`
  const origin =
    typeof window !== 'undefined' ? window.location.origin.replace(/\/$/, '') : 'http://localhost'
  const pathBase = useDirect
    ? 'https://npiregistry.cms.hhs.gov/api/'
    : `${origin}${proxyPath.startsWith('/') ? proxyPath : `/${proxyPath}`}/`
  const u = new URL(pathBase)
  u.searchParams.set('version', '2.1')
  for (const [k, v] of Object.entries(params)) {
    if (v) u.searchParams.set(k, v)
  }
  return u.toString()
}

async function fetchNpiViaPublicCorsProxy(params: Record<string, string>): Promise<NpiResponse> {
  const target = buildDirectCmsNpiUrl(params)
  const proxy = `https://api.allorigins.win/get?url=${encodeURIComponent(target)}`
  const res = await fetch(proxy)
  if (!res.ok) throw new Error(`NPI proxy HTTP ${res.status}`)
  const wrapped = (await res.json()) as {
    contents?: string
    status?: { http_code?: number }
  }
  const code = wrapped.status?.http_code
  if (code != null && code !== 200) throw new Error(`NPI upstream ${code}`)
  if (typeof wrapped.contents !== 'string') throw new Error('NPI proxy: bad body')
  return JSON.parse(wrapped.contents) as NpiResponse
}

/**
 * Same-origin `/npi-registry` when deployed with a rewrite, else direct CMS (dev proxy), else public CORS proxy.
 * Disable third-party relay with `VITE_NPI_DISABLE_PUBLIC_PROXY=true`.
 */
async function fetchNpi(params: Record<string, string>): Promise<NpiResponse> {
  let lastErr: unknown
  try {
    const url = buildNpiUrl(params)
    const res = await fetch(url)
    if (!res.ok) throw new Error(`NPI HTTP ${res.status}`)
    return (await res.json()) as NpiResponse
  } catch (e) {
    lastErr = e
  }

  if (import.meta.env.VITE_NPI_DISABLE_PUBLIC_PROXY === 'true') {
    throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
  }

  try {
    return await fetchNpiViaPublicCorsProxy(params)
  } catch {
    throw lastErr instanceof Error ? lastErr : new Error(String(lastErr))
  }
}

function hintMatchScore(hints: string[], specialty: string): number {
  const s = specialty.toLowerCase()
  let score = 0
  for (const h of hints) {
    const x = h.toLowerCase()
    if (s.includes(x) || x.includes(s.slice(0, 6))) score += 0.35
  }
  const blobs = ['primary', 'family', 'internal', 'urgent', 'emergency', 'pediatric', 'dermat']
  for (const b of blobs) {
    if (hints.some((h) => h.toLowerCase().includes(b)) && s.includes(b)) score += 0.2
  }
  return Math.min(1, score + 0.15)
}

export type NpiSearchOutcome = {
  rows: RealProviderResult[]
  taxonomyUsed: string
  zipUsed: string
  usedBroadFallback: boolean
}

export async function searchNpiRegistry(query: ProviderSearchQuery): Promise<NpiSearchOutcome> {
  const zipUsed = sanitizeZip(query.zip)
  const limit = query.limit ?? 8
  const chain = resolveTaxonomySearchChain(query)
  const hints = query.specialtyHints.length ? query.specialtyHints : ['Primary Care', 'Family Medicine']

  const seenNpi = new Set<string>()
  let raw: NpiResultRow[] = []
  let taxonomyUsed = chain[0] ?? taxonomyDescriptionForQuery(query)
  let usedBroadFallback = false

  for (const tax of chain) {
    const resp = await fetchNpi({
      postal_code: zipUsed,
      taxonomy_description: tax,
      limit: '200',
    })
    const chunk = resp.results ?? []
    for (const r of chunk) {
      if (r.number && !seenNpi.has(r.number)) {
        seenNpi.add(r.number)
        raw.push(r)
      }
    }
    if (raw.length >= 8) {
      taxonomyUsed = tax
      break
    }
    if (raw.length > 0) taxonomyUsed = tax
  }

  if (raw.length < 4) {
    usedBroadFallback = true
    const second = await fetchNpi({ postal_code: zipUsed, limit: '200' })
    const extra = second.results ?? []
    for (const r of extra) {
      if (r.number && !seenNpi.has(r.number)) {
        seenNpi.add(r.number)
        raw.push(r)
      }
    }
  }

  const parsed = raw
    .map((r) => parseNpiRow(r, zipUsed))
    .filter((x): x is RealProviderResult => Boolean(x))

  const maxD = query.maxDistanceMiles ?? 150
  const scored = parsed
    .filter((p) => p.distanceMiles <= maxD)
    .map((p) => ({
      p,
      score:
        hintMatchScore(hints, p.specialtyCategory) * 0.72 +
        (1 - Math.min(1, p.distanceMiles / 35)) * 0.28,
    }))
    .sort((a, b) => b.score - a.score)

  const rows = scored.slice(0, limit).map((s) => s.p)
  return { rows, taxonomyUsed, zipUsed, usedBroadFallback }
}

export async function resolveRealProvidersForPipeline(
  query: ProviderSearchQuery,
): Promise<{ rows: RealProviderResult[]; meta: RegistrySearchMeta }> {
  const zipUsed = sanitizeZip(query.zip)
  const taxonomyUsed = resolveTaxonomySearchChain(query)[0] ?? taxonomyDescriptionForQuery(query)

  if (import.meta.env.VITE_PROVIDER_SEARCH_MODE === 'mock') {
    const rows = await new MockProviderSearch().search(query)
    return {
      rows,
      meta: {
        mode: 'mock',
        zipQueried: zipUsed,
        taxonomyDescription: taxonomyUsed,
        liveResultCount: 0,
        detail: 'Sample directory only (set VITE_PROVIDER_SEARCH_MODE=mock).',
      },
    }
  }

  try {
    const out = await searchNpiRegistry(query)
    if (out.rows.length > 0) {
      return {
        rows: out.rows,
        meta: {
          mode: 'npi',
          zipQueried: out.zipUsed,
          taxonomyDescription: out.taxonomyUsed,
          liveResultCount: out.rows.length,
          detail: out.usedBroadFallback
            ? 'Also included other specialties near this ZIP when the first filter was thin.'
            : undefined,
        },
      }
    }
  } catch {
    const rows = await new MockProviderSearch().search(query)
    return {
      rows,
      meta: {
        mode: 'mock_fallback',
        zipQueried: zipUsed,
        taxonomyDescription: taxonomyUsed,
        liveResultCount: 0,
        detail:
          'Could not load the NPI Registry from this origin (often CORS). Use `npm run dev` with the Vite proxy, or deploy with a `/npi-registry` rewrite to cms.hhs.gov — showing sample listings.',
      },
    }
  }

  const rows = await new MockProviderSearch().search(query)
  return {
    rows,
    meta: {
      mode: 'mock_fallback',
      zipQueried: zipUsed,
      taxonomyDescription: taxonomyUsed,
      liveResultCount: 0,
      detail: 'No NPI rows for this ZIP/specialty — showing sample listings.',
    },
  }
}

/** {@link ProviderSearchPort} adapter — same rows as {@link resolveRealProvidersForPipeline}. */
export class NpiRegistryProviderSearch implements ProviderSearchPort {
  async search(query: ProviderSearchQuery): Promise<RealProviderResult[]> {
    return (await resolveRealProvidersForPipeline(query)).rows
  }
}
