import { NextRequest, NextResponse } from 'next/server';

type AuditEntry = { action: string; meta?: Record<string, unknown>; ts: string };

const globalForAudit = globalThis as unknown as { __auditLog?: AuditEntry[] };
const auditLog: AuditEntry[] = globalForAudit.__auditLog ?? [];
if (!globalForAudit.__auditLog) {
  globalForAudit.__auditLog = auditLog;
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { action?: string; meta?: Record<string, unknown> };

  const action = body.action?.trim();
  if (!action) {
    return NextResponse.json({ error: 'action is required' }, { status: 400 });
  }

  if (action.length > 128) {
    return NextResponse.json({ error: 'action is too long' }, { status: 400 });
  }

  const entry = { action, meta: body.meta ?? {}, ts: new Date().toISOString() };
  auditLog.push(entry);

  return NextResponse.json({ ok: true, entry }, { status: 201 });
}

export async function GET() {
  return NextResponse.json({ items: auditLog.slice(-100) });
}
