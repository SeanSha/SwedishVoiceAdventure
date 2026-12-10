export type HealthResult = { ok: true } | { ok: false; reason: string };

export async function fetchHealth(): Promise<HealthResult> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      return { ok: false, reason: `HTTP ${response.status}` };
    }
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'ok' in body && body.ok === true) {
      return { ok: true };
    }
    return { ok: false, reason: 'Unexpected health payload' };
  } catch {
    return { ok: false, reason: 'Server unreachable' };
  }
}
