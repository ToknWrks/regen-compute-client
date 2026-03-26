import {
  RegenApiError,
  RegenAuthError,
  RegenRateLimitError,
  RegenNotFoundError,
  RegenServiceUnavailableError,
} from './errors.js'
import type {
  RetireRequest,
  RetireResponse,
  FootprintParams,
  FootprintResponse,
  CreditsParams,
  CreditsResponse,
  CertificateResponse,
  ImpactResponse,
  ApiErrorBody,
} from './types.js'

export interface RegenClientOptions {
  /** API key from compute.regen.network — format: rfa_... */
  apiKey: string
  /** Base URL for the API (default: https://compute.regen.network/api/v1) */
  baseUrl?: string
}

export class RegenClient {
  private readonly apiKey: string
  private readonly baseUrl: string

  constructor({ apiKey, baseUrl = 'https://compute.regen.network/api/v1' }: RegenClientOptions) {
    if (!apiKey) throw new Error('RegenClient: apiKey is required')
    this.apiKey = apiKey
    this.baseUrl = baseUrl.replace(/\/$/, '')
  }

  // ─── Core request ──────────────────────────────────────────────────────────

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.baseUrl}${path}`
    const res = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    if (!res.ok) {
      const retryAfter = res.headers.get('Retry-After')
      let errorBody: ApiErrorBody | null = null
      try {
        errorBody = await res.json() as ApiErrorBody
      } catch {
        // non-JSON error body
      }
      const message = errorBody?.error?.message ?? res.statusText
      const code = errorBody?.error?.code ?? 'UNKNOWN'
      const details = errorBody?.error?.details

      switch (res.status) {
        case 401: throw new RegenAuthError(message)
        case 404: throw new RegenNotFoundError(message)
        case 429: throw new RegenRateLimitError(message, retryAfter ? parseInt(retryAfter) : undefined)
        case 503: throw new RegenServiceUnavailableError(message)
        default:  throw new RegenApiError(res.status, code, message, details)
      }
    }

    return res.json() as Promise<T>
  }

  // ─── Endpoints ─────────────────────────────────────────────────────────────

  /**
   * Execute an on-chain credit retirement, or get a marketplace link if no
   * wallet is configured on the server.
   */
  retire(params: RetireRequest = {}): Promise<RetireResponse> {
    return this.request<RetireResponse>('POST', '/retire', params)
  }

  /**
   * Browse live marketplace inventory — credit classes, sell orders, and
   * recent orders from Regen Ledger.
   */
  credits(params: CreditsParams = {}): Promise<CreditsResponse> {
    const qs = new URLSearchParams()
    if (params.type) qs.set('type', params.type)
    if (params.max_results !== undefined) qs.set('max_results', String(params.max_results))
    const query = qs.toString() ? `?${qs}` : ''
    return this.request<CreditsResponse>('GET', `/credits${query}`)
  }

  /**
   * Estimate the ecological footprint of an AI session based on duration
   * and tool call count.
   */
  footprint(params: FootprintParams): Promise<FootprintResponse> {
    const qs = new URLSearchParams()
    qs.set('session_minutes', String(params.session_minutes))
    if (params.tool_calls !== undefined) qs.set('tool_calls', String(params.tool_calls))
    return this.request<FootprintResponse>('GET', `/footprint?${qs}`)
  }

  /**
   * Retrieve a retirement certificate by node ID or transaction hash.
   */
  certificate(id: string): Promise<CertificateResponse> {
    return this.request<CertificateResponse>('GET', `/certificates/${encodeURIComponent(id)}`)
  }

  /**
   * Get aggregate Regen Network impact statistics — projects, retirements,
   * credit types, and marketplace orders.
   */
  impact(): Promise<ImpactResponse> {
    return this.request<ImpactResponse>('GET', '/impact')
  }
}
