const units = {
  steps: 'steps', sleep_minutes: 'min', heart_rate_bpm: 'bpm', battery_percent: '%', spo2_percent: '%',
} as const;
type Metric = keyof typeof units;
export function validateWearableImport(input: string) {
  const parsed: unknown = JSON.parse(input);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Object expected');
  const data = parsed as Record<string, unknown>;
  if (!Array.isArray(data.readings) || data.readings.length < 1 || data.readings.length > 1000) throw new Error('Invalid import count');
  const deviceName = typeof data.deviceName === 'string' ? data.deviceName.trim().slice(0, 60) : '';
  const readings = data.readings.map((r: unknown) => {
    if (!r || typeof r !== 'object' || Array.isArray(r)) throw new Error('Invalid reading');
    const { metric, unit, value, recordedAt } = r as Record<string, unknown>;
    if (typeof metric !== 'string' || !Object.hasOwn(units, metric)) throw new Error('Invalid metric');
    const kind = metric as Metric;
    const expected = units[kind];
    if (unit !== undefined && unit !== expected) throw new Error('Wrong unit');
    const max = expected === '%' ? 100 : kind === 'sleep_minutes' ? 1440 : 1000000;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max) throw new Error('Invalid value');
    if (typeof recordedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(recordedAt)) throw new Error('Timestamp offset required');
    const ms = Date.parse(recordedAt);
    if (!Number.isFinite(ms)) throw new Error('Invalid timestamp');
    return { metric: kind, unit: expected, value, recordedAt: new Date(ms).toISOString() };
  });
  return { deviceName, readings };
}
