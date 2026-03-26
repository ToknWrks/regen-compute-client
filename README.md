# @toknwrks/regen-compute-client

TypeScript client for the [Regenerative Compute API](https://compute.regen.network/developers). Retire verified ecological credits from any JavaScript or TypeScript application.

## Install

```bash
npm install @toknwrks/regen-compute-client
```

## Usage

Get an API key at [compute.regen.network](https://compute.regen.network).

```ts
import { RegenClient } from '@toknwrks/regen-compute-client'

const regen = new RegenClient({ apiKey: process.env.REGEN_API_KEY })
```

### Retire credits

```ts
const result = await regen.retire({
  credit_class: 'C',       // carbon
  quantity: 1,
  beneficiary_name: 'Acme AI',
  jurisdiction: 'US',
  reason: 'AI session footprint',
})

if (result.status === 'success') {
  console.log(result.certificate_url)  // shareable on-chain proof
} else {
  console.log(result.marketplace_url)  // fallback credit card link
}
```

### Estimate AI session footprint

```ts
const footprint = await regen.footprint({
  session_minutes: 30,
  tool_calls: 12,
})

console.log(footprint.co2_kg)                    // e.g. 0.042
console.log(footprint.equivalent_carbon_credits) // e.g. 0.00004
```

### Browse available credits

```ts
const { marketplace_snapshot, sell_orders } = await regen.credits({ type: 'carbon' })
```

### Get a retirement certificate

```ts
const cert = await regen.certificate('WyJy...')  // node ID or tx hash
console.log(cert.certificate_url)
```

### Network impact stats

```ts
const impact = await regen.impact()
console.log(`${impact.active_projects} projects, ${impact.total_retirements} retirements`)
```

## Error handling

```ts
import {
  RegenAuthError,
  RegenRateLimitError,
  RegenNotFoundError,
  RegenApiError,
} from '@toknwrks/regen-compute-client'

try {
  await regen.retire({ quantity: 1 })
} catch (err) {
  if (err instanceof RegenRateLimitError) {
    console.log(`Retry in ${err.retryAfter}s`)
  } else if (err instanceof RegenAuthError) {
    console.log('Check your API key')
  } else if (err instanceof RegenApiError) {
    console.log(err.status, err.code, err.message)
  }
}
```

## Next.js

Store your key in `.env.local` and use the client in server components or server actions — the key never reaches the browser:

```ts
// app/actions/retire.ts
'use server'
import { RegenClient } from '@toknwrks/regen-compute-client'

const regen = new RegenClient({ apiKey: process.env.REGEN_API_KEY! })

export async function retireForSession(minutes: number) {
  const footprint = await regen.footprint({ session_minutes: minutes })
  return regen.retire({
    credit_class: 'C',
    quantity: footprint.equivalent_carbon_credits,
    reason: 'AI session footprint',
  })
}
```

## License

Apache-2.0
