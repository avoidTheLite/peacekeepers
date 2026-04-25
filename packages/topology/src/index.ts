import type { TopologyDefinition } from '@peacekeepers/types';

export const TOPOLOGY: TopologyDefinition = {
  layers: [
    { key: 'CLIENT', label: 'CLIENT LAYER', yFraction: 0.08 },
    { key: 'GATEWAY', label: 'GATEWAY LAYER', yFraction: 0.22 },
    { key: 'BFF', label: 'BFF / RSC LAYER', yFraction: 0.36 },
    { key: 'CORE', label: 'CORE SERVICES', yFraction: 0.52 },
    { key: 'LAMBDA', label: 'LAMBDA WORKERS', yFraction: 0.67 },
    { key: 'DATA', label: 'DATA LAYER', yFraction: 0.82 },
    { key: 'EXTERNAL', label: 'EXTERNAL / SAAS', yFraction: 0.93 },
  ],

  nodes: [
    // CLIENT
    { id: 'web', label: 'React Web', sub: 'next.js / RSC', type: 'client', layer: 'CLIENT', group: 'client', risk: 0.15, noTools: false, xFraction: 0.2 },
    { id: 'mobile', label: 'React Native', sub: 'expo SDK', type: 'client', layer: 'CLIENT', group: 'client', risk: 0.15, noTools: false, xFraction: 0.5 },
    { id: 'admin', label: 'Admin Portal', sub: 'CRA + Vite', type: 'client', layer: 'CLIENT', group: 'client', risk: 0.15, noTools: false, xFraction: 0.8 },

    // GATEWAY
    { id: 'apigw', label: 'API Gateway', sub: 'AWS API GW', type: 'gateway', layer: 'GATEWAY', group: 'ingress', risk: 0.3, noTools: false, xFraction: 0.35 },
    { id: 'cdn', label: 'CDN / Edge', sub: 'CloudFront', type: 'gateway', layer: 'GATEWAY', group: 'ingress', risk: 0.3, noTools: false, xFraction: 0.5 },
    { id: 'waf', label: 'WAF / Auth', sub: 'Cognito + WAF', type: 'gateway', layer: 'GATEWAY', group: 'ingress', risk: 0.3, noTools: false, xFraction: 0.65 },

    // BFF
    { id: 'bff-web', label: 'Web BFF', sub: 'RSC / tRPC', type: 'bff', layer: 'BFF', group: 'bff', risk: 0.25, noTools: false, xFraction: 0.25 },
    { id: 'bff-mob', label: 'Mobile BFF', sub: 'GraphQL / Apollo', type: 'bff', layer: 'BFF', group: 'bff', risk: 0.25, noTools: false, xFraction: 0.5 },
    { id: 'bff-adm', label: 'Admin BFF', sub: 'REST / Express', type: 'bff', layer: 'BFF', group: 'bff', risk: 0.25, noTools: false, xFraction: 0.75 },

    // CORE
    { id: 'auth', label: 'Auth Service', sub: 'JWT / OAuth2', type: 'service', layer: 'CORE', group: 'core', risk: 0.35, noTools: false, xFraction: 0.1 },
    { id: 'user', label: 'User Service', sub: 'CRUD / profiles', type: 'service', layer: 'CORE', group: 'core', risk: 0.35, noTools: false, xFraction: 0.25 },
    { id: 'product', label: 'Product Svc', sub: 'catalog / search', type: 'service', layer: 'CORE', group: 'core', risk: 0.35, noTools: false, xFraction: 0.4 },
    { id: 'order', label: 'Order Service', sub: 'state machine', type: 'service', layer: 'CORE', group: 'core', risk: 0.45, noTools: false, xFraction: 0.6 },
    { id: 'payment', label: 'Payment Svc', sub: 'Stripe relay', type: 'service', layer: 'CORE', group: 'core', risk: 0.5, noTools: false, xFraction: 0.75 },
    { id: 'notif', label: 'Notif Service', sub: 'push / email', type: 'service', layer: 'CORE', group: 'core', risk: 0.3, noTools: false, xFraction: 0.9 },

    // LAMBDA
    { id: 'lam-img', label: 'Image Resize', sub: 'λ Sharp / S3', type: 'lambda', layer: 'LAMBDA', group: 'lambda-media', risk: 0.25, noTools: false, xFraction: 0.1 },
    { id: 'lam-pdf', label: 'PDF Generator', sub: 'λ Puppeteer', type: 'lambda', layer: 'LAMBDA', group: 'lambda-media', risk: 0.25, noTools: false, xFraction: 0.25 },
    { id: 'lam-email', label: 'Email Worker', sub: 'λ SES / MJML', type: 'lambda', layer: 'LAMBDA', group: 'lambda-ops', risk: 0.25, noTools: false, xFraction: 0.45 },
    { id: 'lam-evt', label: 'Event Router', sub: 'λ SQS consumer', type: 'lambda', layer: 'LAMBDA', group: 'lambda-ops', risk: 0.3, noTools: false, xFraction: 0.6 },
    { id: 'lam-fraud', label: 'Fraud Check', sub: 'λ ML inference', type: 'lambda', layer: 'LAMBDA', group: 'lambda-risk', risk: 0.35, noTools: false, xFraction: 0.75 },
    { id: 'lam-rep', label: 'Report Gen', sub: 'λ scheduled', type: 'lambda', layer: 'LAMBDA', group: 'lambda-ops', risk: 0.2, noTools: false, xFraction: 0.9 },

    // DATA
    { id: 'pg', label: 'Postgres RDS', sub: 'primary + read', type: 'db', layer: 'DATA', group: 'data-sql', risk: 0.45, noTools: false, xFraction: 0.15 },
    { id: 'dynamo', label: 'DynamoDB', sub: 'sessions / cache', type: 'db', layer: 'DATA', group: 'data-nosql', risk: 0.4, noTools: false, xFraction: 0.35 },
    { id: 'redis', label: 'Redis Cache', sub: 'ElastiCache', type: 'db', layer: 'DATA', group: 'data-cache', risk: 0.35, noTools: false, xFraction: 0.5 },
    { id: 'sqs', label: 'SQS / EventBus', sub: 'async events', type: 'queue', layer: 'DATA', group: 'data-queue', risk: 0.3, noTools: false, xFraction: 0.65 },
    { id: 's3', label: 'S3 Blob Store', sub: 'assets / backups', type: 'db', layer: 'DATA', group: 'data-blob', risk: 0.2, noTools: false, xFraction: 0.85 },

    // EXTERNAL
    { id: 'stripe', label: 'Stripe API', sub: 'payments SaaS', type: 'external', layer: 'EXTERNAL', group: 'ext', risk: 0.6, noTools: true, xFraction: 0.25 },
    { id: 'sendgrid', label: 'SendGrid', sub: 'email SaaS', type: 'external', layer: 'EXTERNAL', group: 'ext', risk: 0.4, noTools: true, xFraction: 0.45 },
    { id: 'datadog', label: 'DataDog', sub: 'observability', type: 'external', layer: 'EXTERNAL', group: 'ext', risk: 0.2, noTools: true, xFraction: 0.65 },
    { id: 'pagerduty', label: 'PagerDuty', sub: 'alerting SaaS', type: 'external', layer: 'EXTERNAL', group: 'ext', risk: 0.2, noTools: true, xFraction: 0.8 },
  ],

  edges: [
    // Client → Gateway
    { id: 'web-waf', from: 'web', to: 'waf', type: 'http', hidden: false },
    { id: 'web-cdn', from: 'web', to: 'cdn', type: 'http', hidden: false },
    { id: 'mobile-apigw', from: 'mobile', to: 'apigw', type: 'http', hidden: false },
    { id: 'admin-apigw', from: 'admin', to: 'apigw', type: 'http', hidden: false },

    // Gateway internal
    { id: 'waf-apigw', from: 'waf', to: 'apigw', type: 'http', hidden: false },

    // Gateway → BFF
    { id: 'apigw-bff-web', from: 'apigw', to: 'bff-web', type: 'http', hidden: false },
    { id: 'apigw-bff-mob', from: 'apigw', to: 'bff-mob', type: 'http', hidden: false },
    { id: 'apigw-bff-adm', from: 'apigw', to: 'bff-adm', type: 'http', hidden: false },
    { id: 'cdn-bff-web', from: 'cdn', to: 'bff-web', type: 'http', hidden: false },

    // BFF → Core
    { id: 'bff-web-auth', from: 'bff-web', to: 'auth', type: 'http', hidden: false },
    { id: 'bff-web-user', from: 'bff-web', to: 'user', type: 'http', hidden: false },
    { id: 'bff-web-product', from: 'bff-web', to: 'product', type: 'http', hidden: false },
    { id: 'bff-web-order', from: 'bff-web', to: 'order', type: 'http', hidden: false },
    { id: 'bff-mob-auth', from: 'bff-mob', to: 'auth', type: 'http', hidden: false },
    { id: 'bff-mob-user', from: 'bff-mob', to: 'user', type: 'http', hidden: false },
    { id: 'bff-mob-product', from: 'bff-mob', to: 'product', type: 'http', hidden: false },
    { id: 'bff-mob-order', from: 'bff-mob', to: 'order', type: 'http', hidden: false },
    { id: 'bff-adm-auth', from: 'bff-adm', to: 'auth', type: 'http', hidden: false },
    { id: 'bff-adm-user', from: 'bff-adm', to: 'user', type: 'http', hidden: false },
    { id: 'bff-adm-notif', from: 'bff-adm', to: 'notif', type: 'http', hidden: false },

    // Core → Core
    { id: 'order-payment', from: 'order', to: 'payment', type: 'critical', hidden: false },
    { id: 'order-notif', from: 'order', to: 'notif', type: 'async', hidden: false },
    { id: 'order-product', from: 'order', to: 'product', type: 'http', hidden: false },
    { id: 'auth-user', from: 'auth', to: 'user', type: 'http', hidden: false },
    { id: 'payment-lam-fraud', from: 'payment', to: 'lam-fraud', type: 'http', hidden: false },

    // Core → Lambda
    { id: 'user-lam-img', from: 'user', to: 'lam-img', type: 'async', hidden: false },
    { id: 'user-lam-email', from: 'user', to: 'lam-email', type: 'async', hidden: false },
    { id: 'product-lam-img', from: 'product', to: 'lam-img', type: 'async', hidden: false },
    { id: 'product-lam-pdf', from: 'product', to: 'lam-pdf', type: 'async', hidden: false },
    { id: 'notif-lam-email', from: 'notif', to: 'lam-email', type: 'async', hidden: false },
    { id: 'order-lam-evt', from: 'order', to: 'lam-evt', type: 'async', hidden: false },
    { id: 'lam-evt-lam-email', from: 'lam-evt', to: 'lam-email', type: 'async', hidden: false },
    { id: 'lam-evt-lam-pdf', from: 'lam-evt', to: 'lam-pdf', type: 'async', hidden: false },
    { id: 'auth-lam-rep', from: 'auth', to: 'lam-rep', type: 'async', hidden: false },

    // Core → Data
    { id: 'auth-dynamo', from: 'auth', to: 'dynamo', type: 'http', hidden: false },
    { id: 'auth-redis', from: 'auth', to: 'redis', type: 'http', hidden: false },
    { id: 'user-pg', from: 'user', to: 'pg', type: 'http', hidden: false },
    { id: 'user-redis', from: 'user', to: 'redis', type: 'http', hidden: false },
    { id: 'product-pg', from: 'product', to: 'pg', type: 'http', hidden: false },
    { id: 'product-redis', from: 'product', to: 'redis', type: 'http', hidden: false },
    { id: 'product-s3', from: 'product', to: 's3', type: 'http', hidden: false },
    { id: 'order-pg', from: 'order', to: 'pg', type: 'http', hidden: false },
    { id: 'order-dynamo', from: 'order', to: 'dynamo', type: 'http', hidden: false },
    { id: 'order-sqs', from: 'order', to: 'sqs', type: 'async', hidden: false },
    { id: 'payment-pg', from: 'payment', to: 'pg', type: 'http', hidden: false },
    { id: 'notif-dynamo', from: 'notif', to: 'dynamo', type: 'http', hidden: false },

    // Lambda → Data
    { id: 'lam-img-s3', from: 'lam-img', to: 's3', type: 'http', hidden: false },
    { id: 'lam-pdf-s3', from: 'lam-pdf', to: 's3', type: 'http', hidden: false },
    { id: 'lam-email-dynamo', from: 'lam-email', to: 'dynamo', type: 'http', hidden: false },
    { id: 'lam-evt-sqs', from: 'lam-evt', to: 'sqs', type: 'async', hidden: false },
    { id: 'lam-fraud-dynamo', from: 'lam-fraud', to: 'dynamo', type: 'http', hidden: false },
    { id: 'lam-rep-pg', from: 'lam-rep', to: 'pg', type: 'http', hidden: false },
    { id: 'lam-rep-s3', from: 'lam-rep', to: 's3', type: 'http', hidden: false },
    { id: 'sqs-lam-evt', from: 'sqs', to: 'lam-evt', type: 'async', hidden: false },

    // External
    { id: 'payment-stripe', from: 'payment', to: 'stripe', type: 'critical', hidden: false },
    { id: 'lam-email-sendgrid', from: 'lam-email', to: 'sendgrid', type: 'http', hidden: false },
    { id: 'lam-fraud-stripe', from: 'lam-fraud', to: 'stripe', type: 'http', hidden: true },
    { id: 'notif-sendgrid', from: 'notif', to: 'sendgrid', type: 'async', hidden: false },
    { id: 'auth-datadog', from: 'auth', to: 'datadog', type: 'async', hidden: false },
    { id: 'order-datadog', from: 'order', to: 'datadog', type: 'async', hidden: false },
    { id: 'lam-evt-pagerduty', from: 'lam-evt', to: 'pagerduty', type: 'async', hidden: true },
  ],

  groups: [
    { key: 'client', label: 'Frontend Team', nodeIds: ['web', 'mobile', 'admin'] },
    { key: 'ingress', label: 'Platform / Infrastructure', nodeIds: ['apigw', 'cdn', 'waf'] },
    { key: 'bff', label: 'API Experience Team', nodeIds: ['bff-web', 'bff-mob', 'bff-adm'] },
    { key: 'core', label: 'Backend Domain Teams', nodeIds: ['auth', 'user', 'product', 'order', 'payment', 'notif'] },
    { key: 'lambda-media', label: 'Media Processing Team', nodeIds: ['lam-img', 'lam-pdf'] },
    { key: 'lambda-ops', label: 'Operations Automation Team', nodeIds: ['lam-email', 'lam-evt', 'lam-rep'] },
    { key: 'lambda-risk', label: 'Risk & Compliance Team', nodeIds: ['lam-fraud'] },
    { key: 'data-sql', label: 'Database Team', nodeIds: ['pg'] },
    { key: 'data-nosql', label: 'Database Team', nodeIds: ['dynamo'] },
    { key: 'data-cache', label: 'Database Team', nodeIds: ['redis'] },
    { key: 'data-queue', label: 'Platform Team', nodeIds: ['sqs'] },
    { key: 'data-blob', label: 'Platform Team', nodeIds: ['s3'] },
    { key: 'ext', label: 'EXTERNAL — no ownership', nodeIds: ['stripe', 'sendgrid', 'datadog', 'pagerduty'] },
  ],
};

/** Edge IDs that cross team group boundaries (highest-priority for contract investment) */
export const CROSS_BOUNDARY_EDGES = new Set([
  'bff-web-order',
  'bff-mob-order',
  'order-payment',
  'payment-stripe',
  'user-pg',
  'order-sqs',
  'lam-evt-pagerduty',
]);
