export class RegenApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: Record<string, unknown>

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.name = 'RegenApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export class RegenAuthError extends RegenApiError {
  constructor(message = 'Missing or invalid API key') {
    super(401, 'UNAUTHORIZED', message)
    this.name = 'RegenAuthError'
  }
}

export class RegenRateLimitError extends RegenApiError {
  readonly retryAfter?: number

  constructor(message = 'Rate limit exceeded', retryAfter?: number) {
    super(429, 'RATE_LIMITED', message)
    this.name = 'RegenRateLimitError'
    this.retryAfter = retryAfter
  }
}

export class RegenNotFoundError extends RegenApiError {
  constructor(message = 'Resource not found') {
    super(404, 'NOT_FOUND', message)
    this.name = 'RegenNotFoundError'
  }
}

export class RegenServiceUnavailableError extends RegenApiError {
  constructor(message = 'Upstream service unavailable') {
    super(503, 'SERVICE_UNAVAILABLE', message)
    this.name = 'RegenServiceUnavailableError'
  }
}
