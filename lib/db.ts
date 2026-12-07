import 'server-only';
import postgres from 'postgres';
import type { DiscoveryResult } from './discovery';

export type EngagementStatus =
  | 'discovering'
  | 'reported'
  | 'discovery_failed'
  | 'verified'
  | 'scoping'
  | 'testing'
  | 'delivered'
  | 'closed';

export type TargetType = 'web' | 'api' | 'surface' | 'cloud';
export type VerifyMethod = 'dns' | 'file' | 'email';

export type Engagement = {
  ref: string;
  type: TargetType;
  target: string;
  host: string;
  rootDomain: string;
  email: string;
  status: EngagementStatus;
  accessKey: string;
  verifyToken: string;
  approvalToken: string | null;
  approvalEmail: string | null;
  verifyMethod: VerifyMethod | null;
  discovery: DiscoveryResult | null;
  discoveryError: string | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: Date;
  reportedAt: Date | null;
  verifiedAt: Date | null;
};

export type NewEngagement = Pick<
  Engagement,
  'ref' | 'type' | 'target' | 'host' | 'rootDomain' | 'email' | 'accessKey' | 'verifyToken' | 'ip' | 'userAgent'
>;

export type Lead = {
  id: string;
  kind: 'contact' | 'sample-report';
  name: string;
  email: string;
  company: string | null;
  message: string | null;
  createdAt: Date;
};

type Patch = Partial<Omit<Engagement, 'ref' | 'createdAt'>>;

interface Store {
  createEngagement(e: NewEngagement): Promise<Engagement>;
  getEngagement(ref: string): Promise<Engagement | null>;
  updateEngagement(ref: string, patch: Patch): Promise<void>;
  listEngagements(limit: number): Promise<Engagement[]>;
  countRecentByEmailOrIp(email: string, ip: string | null, sinceMinutes: number): Promise<number>;
  createLead(l: Omit<Lead, 'id' | 'createdAt'>): Promise<void>;
  listLeads(limit: number): Promise<Lead[]>;
}

/* ---------------- Postgres ---------------- */

function postgresStore(url: string): Store {
  const sql = postgres(url, {
    max: 5,
    idle_timeout: 20,
    // Column names only: jsonb contents (the discovery report) are left untouched.
    transform: { column: { from: postgres.toCamel, to: postgres.fromCamel } },
    ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require',
  });

  return {
    async createEngagement(e) {
      const rows = await sql<Engagement[]>`
        insert into engagements ${sql({ ...e, status: 'discovering' as EngagementStatus })}
        returning *`;
      return rows[0];
    },
    async getEngagement(ref) {
      const rows = await sql<Engagement[]>`select * from engagements where ref = ${ref} limit 1`;
      return rows[0] ?? null;
    },
    async updateEngagement(ref, patch) {
      const data: Record<string, unknown> = { ...patch };
      if (data.discovery) data.discovery = sql.json(data.discovery as Parameters<typeof sql.json>[0]);
      const keys = Object.keys(data);
      if (!keys.length) return;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await sql`update engagements set ${sql(data as any, keys)} where ref = ${ref}`;
    },
    async listEngagements(limit) {
      return sql<Engagement[]>`select * from engagements order by created_at desc limit ${limit}`;
    },
    async countRecentByEmailOrIp(email, ip, sinceMinutes) {
      const rows = await sql<{ count: string }[]>`
        select count(*)::text as count from engagements
        where created_at > now() - make_interval(mins => ${sinceMinutes})
          and (lower(email) = ${email.toLowerCase()} or (${ip}::text is not null and ip = ${ip}))`;
      return Number(rows[0]?.count ?? 0);
    },
    async createLead(l) {
      await sql`insert into leads ${sql(l)}`;
    },
    async listLeads(limit) {
      const rows = await sql<(Omit<Lead, 'id'> & { id: number | string })[]>`
        select * from leads order by created_at desc limit ${limit}`;
      return rows.map((r) => ({ ...r, id: String(r.id) }));
    },
  };
}

/* ---------------- In-memory (development only) ---------------- */

function memoryStore(): Store {
  const g = globalThis as unknown as { __rzMem?: { engagements: Map<string, Engagement>; leads: Lead[] } };
  g.__rzMem ??= { engagements: new Map(), leads: [] };
  const mem = g.__rzMem;

  return {
    async createEngagement(e) {
      const full: Engagement = {
        ...e,
        status: 'discovering',
        approvalToken: null,
        approvalEmail: null,
        verifyMethod: null,
        discovery: null,
        discoveryError: null,
        createdAt: new Date(),
        reportedAt: null,
        verifiedAt: null,
      };
      mem.engagements.set(e.ref, full);
      return full;
    },
    async getEngagement(ref) {
      return mem.engagements.get(ref) ?? null;
    },
    async updateEngagement(ref, patch) {
      const cur = mem.engagements.get(ref);
      if (cur) mem.engagements.set(ref, { ...cur, ...patch });
    },
    async listEngagements(limit) {
      return [...mem.engagements.values()].sort((a, b) => +b.createdAt - +a.createdAt).slice(0, limit);
    },
    async countRecentByEmailOrIp(email, ip, sinceMinutes) {
      const since = Date.now() - sinceMinutes * 60_000;
      return [...mem.engagements.values()].filter(
        (e) => +e.createdAt > since && (e.email.toLowerCase() === email.toLowerCase() || (ip && e.ip === ip)),
      ).length;
    },
    async createLead(l) {
      mem.leads.unshift({ ...l, id: String(mem.leads.length + 1), createdAt: new Date() });
    },
    async listLeads(limit) {
      return mem.leads.slice(0, limit);
    },
  };
}

let store: Store | null = null;

export function db(): Store {
  if (store) return store;
  const url = process.env.DATABASE_URL;
  if (url) {
    store = postgresStore(url);
  } else if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is not set. RedZaap needs PostgreSQL in production.');
  } else {
    console.warn('[redzaap] DATABASE_URL not set: using an in-memory store (development only).');
    store = memoryStore();
  }
  return store;
}
