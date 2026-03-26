/// <reference types="vite/client" />

/** Set by Vite `define` when a key is available for the dev `/openai-v1` proxy (VITE_OPENAI_API_KEY or OPENAI_API_KEY). */
declare const __FRANK_OPENAI_BACKEND__: boolean

interface ImportMetaEnv {
  /** `mock` = sample directory only; omit for live CMS NPI Registry (with proxy). */
  readonly VITE_PROVIDER_SEARCH_MODE?: string
  /** Set `true` to call cms.hhs.gov directly (usually blocked by CORS in the browser). */
  readonly VITE_NPI_DIRECT?: string
  /** Override proxy path (default `/npi-registry`). */
  readonly VITE_NPI_PROXY_PATH?: string
  /** Google Cloud API key with Places API enabled (restrict by HTTP referrer in production). */
  readonly VITE_GOOGLE_PLACES_API_KEY?: string
  /** Set `false` to skip the dev proxy and call Google directly (needs key + CORS allowance). */
  readonly VITE_GOOGLE_PLACES_PROXY?: string
  /** OpenAI API key — enables live Frank chat. Restrict key in OpenAI dashboard. */
  readonly VITE_OPENAI_API_KEY?: string
  /** Chat model (default gpt-4o-mini). */
  readonly VITE_OPENAI_MODEL?: string
  /** Set `false` to call OpenAI directly from the browser in dev (needs CORS — usually off). */
  readonly VITE_OPENAI_PROXY?: string
  /** Set `true` to skip the public CORS relay for CMS NPI (privacy / reliability). */
  readonly VITE_NPI_DISABLE_PUBLIC_PROXY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
