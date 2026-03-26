// ─── Requests ────────────────────────────────────────────────────────────────

export interface RetireRequest {
  /** Credit class abbreviation: C, BT, MBS, KSH, USS */
  credit_class?: string
  /** Number of credits to retire (default: 1, min: 0.000001) */
  quantity?: number
  /** Name to appear on the retirement certificate */
  beneficiary_name?: string
  /** ISO jurisdiction code, e.g. "US", "BR", "KE" */
  jurisdiction?: string
  /** Reason for retirement */
  reason?: string
}

export interface FootprintParams {
  /** Duration of the AI session in minutes */
  session_minutes: number
  /** Number of tool calls made during the session */
  tool_calls?: number
}

export interface CreditsParams {
  /** Filter by credit type (default: "all") */
  type?: 'all' | 'carbon' | 'biodiversity'
  /** Max results per category (max 50, default 10) */
  max_results?: number
}

// ─── Responses ───────────────────────────────────────────────────────────────

export interface RetireSuccess {
  status: 'success'
  tx_hash: string
  credits_retired: string
  cost?: string
  block_height?: number
  certificate_id?: string | null
  certificate_url?: string | null
  jurisdiction?: string
  reason?: string
  beneficiary_name?: string | null
  remaining_balance_cents?: number | null
}

export interface RetireMarketplace {
  status: 'marketplace_link'
  marketplace_url: string
  message?: string
}

export type RetireResponse = RetireSuccess | RetireMarketplace

export interface MarketplaceSnapshot {
  credit_type: string
  credit_type_abbreviation: string
  available_credits: number
  sell_orders: number
}

export interface CreditClass {
  id: string
  type: string
  type_abbreviation: string
  projects: number
  jurisdictions: string[]
}

export interface SellOrder {
  batch_denom: string
  quantity: string
  ask_amount: string
  ask_denom: string
}

export interface RecentOrder {
  project_id: string
  credits_amount: string
  total_price: string
  ask_denom: string
  retired: boolean
}

export interface CreditsResponse {
  marketplace_snapshot?: MarketplaceSnapshot[]
  credit_classes?: CreditClass[]
  sell_orders?: SellOrder[]
  recent_orders?: RecentOrder[]
}

export interface FootprintResponse {
  session_minutes: number
  estimated_queries: number
  energy_kwh: number
  co2_kg: number
  co2_tonnes?: number
  equivalent_carbon_credits?: number
  equivalent_cost_usd?: number
  methodology_note?: string
}

export interface CertificateResponse {
  node_id: string
  amount: string
  batch_denom: string
  owner: string
  jurisdiction?: string
  reason?: string
  timestamp?: string | null
  block_height?: string
  tx_hash: string
  certificate_url: string
}

export interface CreditType {
  abbreviation: string
  name: string
}

export interface ImpactResponse {
  credit_classes?: number
  active_projects?: number
  jurisdictions?: number
  total_retirements?: number | null
  total_marketplace_orders?: number | null
  credit_types?: CreditType[]
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export interface ApiErrorBody {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}
