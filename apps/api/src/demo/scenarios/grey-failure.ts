import type { DemoScenario } from '@peacekeepers/types';

export const greyFailure: DemoScenario = {
  id: 'grey-failure',
  name: 'The Grey Failure',
  description:
    'PostgreSQL read replica falls behind + DynamoDB hot partition. Nothing crashes immediately — tension climbs slowly across many nodes, MTTR is high without peacetime coverage. Teaches proactive investment.',
  category: 'real_sre',
  events: [
    // T=0: Slow creep begins on data layer
    { tick: 0, type: 'tension_spike', nodeId: 'pg', value: 12 },
    { tick: 0, type: 'tension_spike', nodeId: 'dynamo', value: 10 },

    // T=10: Auth degrades (reads dynamo + redis under pressure)
    { tick: 10, type: 'force_status', nodeId: 'auth', value: 'degraded' },
    { tick: 10, type: 'tension_spike', nodeId: 'redis', value: 15 },

    // T=15: User, product tension rising (pg slow queries)
    { tick: 15, type: 'tension_spike', nodeId: 'user', value: 18 },
    { tick: 15, type: 'tension_spike', nodeId: 'product', value: 16 },

    // T=20: Redis degrades (cache stampede)
    { tick: 20, type: 'force_status', nodeId: 'redis', value: 'degraded' },
    { tick: 20, type: 'tension_spike', nodeId: 'auth', value: 12 },

    // T=25: Auth cascade to all BFFs
    { tick: 25, type: 'tension_spike', nodeId: 'bff-web', value: 18 },
    { tick: 25, type: 'tension_spike', nodeId: 'bff-mob', value: 18 },
    { tick: 25, type: 'tension_spike', nodeId: 'bff-adm', value: 15 },

    // T=35: P2 on pg — visible now
    {
      tick: 35,
      type: 'spawn_incident',
      nodeId: 'pg',
      value: {
        severity: 'P2',
        title: 'Read replica lag: 45s behind primary — query timeouts on reads',
        cause: 'Write amplification from order + payment + user services under concurrent load',
        ttl: 180,
      },
    },

    // T=40: P2 on auth
    {
      tick: 40,
      type: 'spawn_incident',
      nodeId: 'auth',
      value: {
        severity: 'P2',
        title: 'JWT validation latency 3,400ms (SLA target: 200ms)',
        ttl: 150,
      },
    },

    // T=45: P1 on bff-web
    {
      tick: 45,
      type: 'spawn_incident',
      nodeId: 'bff-web',
      value: {
        severity: 'P1',
        title: '503 cascade — auth + user dependencies degraded simultaneously',
        cause: 'Upstream degradation: auth (JWT latency) + user (pg read lag) both above SLA',
        ttl: 120,
      },
    },

    // T=50: dynamo goes DOWN if no intervention
    { tick: 50, type: 'force_status', nodeId: 'dynamo', value: 'down' },
    { tick: 50, type: 'force_status', nodeId: 'auth', value: 'critical' },
  ],
};
