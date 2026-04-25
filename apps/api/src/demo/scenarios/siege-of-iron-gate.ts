import type { DemoScenario } from '@peacekeepers/types';

export const siegeOfIronGate: DemoScenario = {
  id: 'siege-of-iron-gate',
  name: 'The Siege of the Iron Gate',
  description:
    'CDN + WAF come under sustained DDoS/traffic surge. The siege flag suppresses normal tension decay — only CIRCUIT_BREAKER or SCALE can stabilize. 28-tick window before GAME OVER.',
  category: 'video_game',
  events: [
    // T=0: Siege begins — both outer walls hit simultaneously
    { tick: 0, type: 'siege_start' },
    { tick: 0, type: 'tension_spike', nodeId: 'cdn', value: 45 },
    { tick: 0, type: 'tension_spike', nodeId: 'waf', value: 45 },
    { tick: 0, type: 'external_pressure_override', nodeId: 'cdn', value: true },
    { tick: 0, type: 'external_pressure_override', nodeId: 'waf', value: true },

    // T=5: Alert banner — apigw cascade
    { tick: 5, type: 'tension_spike', nodeId: 'apigw', value: 25 },

    // T=10: P1 on WAF
    {
      tick: 10,
      type: 'spawn_incident',
      nodeId: 'waf',
      value: {
        severity: 'P1',
        title: 'WAF rate limits exhausted — 847,000 req/s detected (threshold: 50,000)',
        cause: 'Sustained external traffic surge — no circuit breaker on cdn→apigw or waf→apigw',
        ttl: 100,
      },
    },

    // T=15: apigw → CRITICAL; BFF cascade
    { tick: 15, type: 'force_status', nodeId: 'apigw', value: 'critical' },
    { tick: 15, type: 'tension_spike', nodeId: 'bff-web', value: 22 },
    { tick: 15, type: 'tension_spike', nodeId: 'bff-mob', value: 22 },
    { tick: 15, type: 'tension_spike', nodeId: 'bff-adm', value: 18 },

    // T=20: Web + mobile degraded (gateway severed)
    { tick: 20, type: 'force_status', nodeId: 'web', value: 'degraded' },
    { tick: 20, type: 'force_status', nodeId: 'mobile', value: 'degraded' },
    { tick: 20, type: 'force_status', nodeId: 'bff-web', value: 'critical' },
    { tick: 20, type: 'force_status', nodeId: 'bff-mob', value: 'critical' },

    // T=25: Auth tension surges
    { tick: 25, type: 'tension_spike', nodeId: 'auth', value: 28 },

    // T=28: If gateway not held → 3 BFF nodes go DOWN (5-node rule triggers game over)
    { tick: 28, type: 'force_status', nodeId: 'bff-web', value: 'down' },
    { tick: 28, type: 'force_status', nodeId: 'bff-mob', value: 'down' },
    { tick: 28, type: 'force_status', nodeId: 'bff-adm', value: 'down' },
    { tick: 28, type: 'force_status', nodeId: 'apigw', value: 'down' },
    { tick: 28, type: 'force_status', nodeId: 'web', value: 'down' },
  ],
};
