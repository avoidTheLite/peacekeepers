import type { DemoScenario } from '@peacekeepers/types';

export const stripeCascade: DemoScenario = {
  id: 'stripe-cascade',
  name: 'Stripe Degradation Cascade',
  description:
    'Stripe API begins returning HTTP 500/502. Tension climbs via the 1.4× external drift multiplier, cascades through payment → order. 60-tick window to act before payment goes DOWN.',
  category: 'real_sre',
  events: [
    // T=0: External pressure override on stripe (simulates sustained SaaS degradation)
    { tick: 0, type: 'external_pressure_override', nodeId: 'stripe', value: true },
    { tick: 0, type: 'tension_spike', nodeId: 'stripe', value: 35 },

    // T=15: Stripe crosses DEGRADED threshold — cascade fires on payment via critical edge
    { tick: 15, type: 'force_status', nodeId: 'stripe', value: 'degraded' },
    { tick: 15, type: 'tension_spike', nodeId: 'payment', value: 15 },

    // T=22: Payment degrades — cascades to order via critical order-payment edge
    { tick: 22, type: 'force_status', nodeId: 'payment', value: 'degraded' },
    { tick: 22, type: 'tension_spike', nodeId: 'order', value: 15 },

    // T=30: P1 incident on payment
    {
      tick: 30,
      type: 'spawn_incident',
      nodeId: 'payment',
      value: {
        severity: 'P1',
        title: 'Stripe API: increased error rate on charge endpoint (HTTP 500, 502)',
        cause: 'Stripe API degradation — payment-stripe edge has no fallback or circuit breaker',
        ttl: 150,
      },
    },

    // T=35: P2 incident on order
    {
      tick: 35,
      type: 'spawn_incident',
      nodeId: 'order',
      value: {
        severity: 'P2',
        title: 'Order state machine stalled — payment failures blocking completion',
        ttl: 120,
      },
    },

    // T=45: pg tension spikes (order + payment both writing under stress)
    { tick: 45, type: 'tension_spike', nodeId: 'pg', value: 20 },
    // lam-fraud also degrades (calls stripe via hidden edge)
    { tick: 45, type: 'tension_spike', nodeId: 'lam-fraud', value: 18 },

    // T=60: If no action — payment goes DOWN
    { tick: 60, type: 'force_status', nodeId: 'payment', value: 'down' },
    { tick: 60, type: 'tension_spike', nodeId: 'order', value: 20 },
  ],
};
