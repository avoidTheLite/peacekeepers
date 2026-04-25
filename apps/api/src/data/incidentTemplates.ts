import type { NodeType } from '@peacekeepers/types';

type IncidentTemplate = { title: string; cause: string };

export const INCIDENT_TEMPLATES: Record<NodeType, IncidentTemplate[]> = {
  client: [
    { title: 'Client bundle failed to load — white screen on web', cause: 'CDN cache invalidation failure or build artifact missing' },
    { title: 'Mobile app crash on launch — expo SDK compat error', cause: 'Native module version mismatch after update' },
    { title: 'Admin portal 503 — all requests failing', cause: 'BFF auth dependency timeout chain' },
  ],
  gateway: [
    { title: 'API Gateway returning 502 Bad Gateway', cause: 'Target group health check failures — backend not responding' },
    { title: 'CDN origin fetch timeout — cache miss storm', cause: 'Origin server latency spike causing CDN fallback loop' },
    { title: 'WAF rate limit exhausted — legitimate traffic blocked', cause: 'Misconfigured rate limit rule or traffic surge' },
  ],
  bff: [
    { title: 'BFF response timeout — downstream service not responding', cause: 'Auth or User service latency exceeding circuit breaker threshold' },
    { title: 'GraphQL resolver crash loop — schema mismatch', cause: 'Schema registry out of sync after upstream deploy' },
    { title: 'BFF memory pressure — OOM kill imminent', cause: 'Large payload buffering without streaming — N+1 query pattern' },
  ],
  service: [
    { title: 'Service crash loop — container restarting every 30s', cause: 'Unhandled exception in request handler — null pointer on missing field' },
    { title: 'Database connection pool exhausted — requests queuing', cause: 'Slow query causing connection hold, pool saturation' },
    { title: 'Service latency SLA breached — p99 > 2000ms', cause: 'Downstream dependency slow response propagating to service layer' },
    { title: 'Auth token validation rejecting all requests', cause: 'JWT signing key rotation without grace period — tokens invalidated' },
  ],
  lambda: [
    { title: 'Lambda cold start storm — timeout rate 40%', cause: 'Concurrency limit hit after burst — cold start latency exceeds timeout' },
    { title: 'Lambda DLQ filling — messages not being consumed', cause: 'Downstream service error causing retry exhaustion — poison pill event' },
    { title: 'Lambda execution timeout — function exceeding 15s limit', cause: 'Unoptimized processing loop or external API call blocking execution' },
  ],
  db: [
    { title: 'Read replica lag — 45s behind primary', cause: 'Write volume spike overwhelming replication bandwidth' },
    { title: 'Connection pool saturation — writes queuing', cause: 'Slow transactions holding connections; pool size undersized for load' },
    { title: 'Cache stampede — all requests hitting origin', cause: 'TTL expiry or eviction flood causing simultaneous cache misses' },
    { title: 'DynamoDB hot partition — throttling 80% of reads', cause: 'Non-uniform key distribution funneling traffic to single shard' },
  ],
  queue: [
    { title: 'SQS DLQ depth spike — 12,400 messages unprocessed', cause: 'Consumer crash loop unable to process messages — retries exhausted' },
    { title: 'Message visibility timeout exceeded — duplicate processing', cause: 'Consumer taking longer than visibility window — messages reappearing' },
    { title: 'Queue backlog growing — consumer throughput insufficient', cause: 'Burst of events exceeding consumer scaling capacity' },
  ],
  external: [
    { title: 'External API returning increased error rate (HTTP 500/502)', cause: 'Provider incident — check status page for updates' },
    { title: 'External API latency spike — p99 > 8000ms', cause: 'Provider infrastructure degradation — downstream retries amplifying load' },
    { title: 'External API webhook delivery failures', cause: 'Provider webhook delivery system experiencing issues' },
  ],
};
