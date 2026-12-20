import {
  LogEntry,
  LogStats,
  AttackTimeline,
  GeoAttack,
  CountryStat,
} from '../types/log';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function fetchRecentLogs(limit = 100): Promise<LogEntry[]> {
  const res = await fetch(`${API_URL}/logs?limit=${limit}`);
  if (!res.ok) throw new Error(`Failed to fetch logs: ${res.status}`);
  return res.json();
}

export async function fetchStats(): Promise<LogStats> {
  const res = await fetch(`${API_URL}/logs/stats`);
  if (!res.ok) throw new Error(`Failed to fetch stats: ${res.status}`);
  return res.json();
}


export async function fetchFilteredLogs(filters: {
  tag?: string;
  isBlocked?: boolean;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  attackType?: string;
}): Promise<LogEntry[]> {
  const queryParams = new URLSearchParams();
  if (filters.tag) queryParams.append('tag', filters.tag);
  if (filters.isBlocked !== undefined) queryParams.append('isBlocked', String(filters.isBlocked));
  if (filters.severity) queryParams.append('severity', filters.severity);
  if (filters.attackType) queryParams.append('attackType', filters.attackType);

  const res = await fetch(`${API_URL}/logs/filter?${queryParams.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch filtered logs: ${res.status}`);
  return res.json();
}

export async function fetchAttackTimeline(): Promise<AttackTimeline[]> {
  const res = await fetch(`${API_URL}/logs/timeline`);
  if (!res.ok) throw new Error(`Failed to fetch attack timeline: ${res.status}`);
  return res.json();
}

export async function fetchGeoData(): Promise<GeoAttack[]> {
  const res = await fetch(`${API_URL}/logs/geo`);
  if (!res.ok) throw new Error(`Failed to fetch geo data: ${res.status}`);
  return res.json();
}

export async function fetchCountryStats(): Promise<CountryStat[]> {
  const res = await fetch(`${API_URL}/logs/geo/countries`);
  if (!res.ok) throw new Error(`Failed to fetch country stats: ${res.status}`);
  return res.json();
}