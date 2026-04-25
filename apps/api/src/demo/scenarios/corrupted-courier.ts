import type { DemoScenario } from '@peacekeepers/types';

export const corruptedCourier: DemoScenario = {
  id: 'corrupted-courier',
  name: 'The Corrupted Courier',
  description:
    'Event Router (lam-evt) deployed without a runbook. Malformed events poison SQS queues. The deploy is visible in the ops log from T=0 — root cause only visible via INSPECT+runbook. Teach deploy discipline.',
  category: 'video_game',
  events: [
    // T=0: Deploy event — no runbook, no consumer notification
    {
      tick: 0,
      type: 'deploy_log',
      nodeId: 'lam-evt',
      value: 'lam-evt v2.3.1 → deployed (no runbook, no consumer notification)',
    },

    // T=5: SQS tension starts (poison messages queuing, DLQ filling)
    { tick: 5, type: 'tension_spike', nodeId: 'sqs', value: 20 },
    { tick: 5, type: 'tension_spike', nodeId: 'lam-evt', value: 18 },

    // T=10: lam-evt degrades (retry storm, crash loop beginning)
    { tick: 10, type: 'force_status', nodeId: 'lam-evt', value: 'degraded' },
    { tick: 10, type: 'tension_spike', nodeId: 'sqs', value: 15 },

    // T=15: P2 on sqs
    {
      tick: 15,
      type: 'spawn_incident',
      nodeId: 'sqs',
      value: {
        severity: 'P2',
        title: 'SQS message age exceeding threshold — DLQ depth: 12,400 messages',
        cause: 'lam-evt v2.3.1 producing malformed events — consumers rejecting and DLQing',
        ttl: 180,
      },
    },

    // T=20: lam-email + lam-pdf degrade (consuming malformed events)
    { tick: 20, type: 'force_status', nodeId: 'lam-email', value: 'degraded' },
    { tick: 20, type: 'force_status', nodeId: 'lam-pdf', value: 'degraded' },
    { tick: 20, type: 'tension_spike', nodeId: 'notif', value: 18 },

    // T=25: notif service tension rising
    { tick: 25, type: 'tension_spike', nodeId: 'notif', value: 20 },
    { tick: 25, type: 'tension_spike', nodeId: 'order', value: 15 },

    // T=28: P1 on lam-evt — crash loop confirmed
    {
      tick: 28,
      type: 'spawn_incident',
      nodeId: 'lam-evt',
      value: {
        severity: 'P1',
        title: 'Event Router crash loop — v2.3.1 malformed event schema, 98% error rate',
        cause:
          'v2.3.1 deploy introduced breaking schema change. Root cause: missing runbook + no consumer review in change window.',
        ttl: 120,
      },
    },

    // T=30: sendgrid degrades; order degrades (events not processed)
    { tick: 30, type: 'tension_spike', nodeId: 'sendgrid', value: 25 },
    { tick: 30, type: 'force_status', nodeId: 'order', value: 'degraded' },

    // T=40: If no rollback — sqs capacity exhausted + order goes CRITICAL
    { tick: 40, type: 'force_status', nodeId: 'sqs', value: 'down' },
    { tick: 40, type: 'force_status', nodeId: 'order', value: 'critical' },
  ],
};
