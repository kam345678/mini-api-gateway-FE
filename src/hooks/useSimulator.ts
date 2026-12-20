import { useCallback, useRef, useState } from 'react';
import {  AttackKind, randomAttackKind,getAttackPreset } from '../lib/attackPayloads';
import { IpPool } from '../lib/fakeIp';
import { getCountryOption, SIM_COUNTRIES } from '../lib/simCountries';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const BURST_INTERVAL_MS = 1200; // ยิงห่างกันอย่างน้อยเท่านี้ กันถล่ม backend โดยไม่ตั้งใจ
const BURST_MAX_COUNT = 40; // burst หนึ่งรอบยิงได้สูงสุดเท่านี้แล้วหยุดเอง

export type OriginMode = 'country' | 'self';
export type IpMode = 'unique' | 'repeat';
export type AttackSelection = AttackKind | 'RANDOM';

export interface ActivityEntry {
  id: string;
  time: string;
  attackLabel: string;
  emoji: string;
  originLabel: string;
  ok: boolean;
  status: number;
  message: string;
  ip?: string;
}

export function useSimulator() {
  const [originMode, setOriginMode] = useState<OriginMode>('country');
  const [countryCode, setCountryCode] = useState<string>(SIM_COUNTRIES[0].code);
  const [ipMode, setIpMode] = useState<IpMode>('unique');
  const [attackSelection, setAttackSelection] = useState<AttackSelection>('SQLI');
  const [isFiring, setIsFiring] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [burstCount, setBurstCount] = useState(0);

  const ipPoolRef = useRef(new IpPool());
  const clearActivity = useCallback(() => {
    setActivity([]);
  }, []);
  const burstTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const burstCountRef = useRef(0);

  const fireOnce = useCallback(async () => {
    setIsFiring(true);
    try {
      const kind: AttackKind = attackSelection === 'RANDOM' ? randomAttackKind() : attackSelection;
      const preset = getAttackPreset(kind);

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      let originLabel = '📍 IP ตัวเอง';
      let simIp: string | undefined;

      if (originMode === 'country') {
        const country = getCountryOption(countryCode) ?? SIM_COUNTRIES[0];
        simIp = ipPoolRef.current.next(country, ipMode);
        // jitter พิกัดเล็กน้อยกันจุดซ้อนทับกันเป๊ะๆ บนแผนที่
        headers['X-Sim-Mode'] = 'true';
        headers['X-Sim-Country'] = country.code;
        headers['X-Sim-Ip'] = simIp;
       
        originLabel = `${simIp}`;
      } else {
        headers['X-Sim-Mode'] = 'true';
      }

      const query = preset.query ? `?${new URLSearchParams(preset.query).toString()}` : '';
      const url = `${API_URL}${preset.path}${query}`;
     
      const res = await fetch(url, {
        method: preset.method,
        headers,
        body: preset.method === 'POST' ? JSON.stringify(preset.body ?? {}) : undefined,
      });

      let message = '';
      try {
        const data = await res.json();
        
        message = res.ok ? 'Allowed' : 'Blocked';
      } catch {
        message = res.ok ? 'Allowed' : 'Blocked';
      }

      const entry: ActivityEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        time: new Date().toLocaleTimeString('th-TH', { hour12: false }),
        attackLabel: preset.label,
        emoji: preset.emoji,
        originLabel,
        ok: !res.ok,
        status: res.status,
        message,
        ip: simIp,
      };
      setActivity((prev) => [entry, ...prev].slice(0, 100));
      return entry;
    } catch (err: any) {
      const entry: ActivityEntry = {
        id: `${Date.now()}-err`,
        time: new Date().toLocaleTimeString('th-TH', { hour12: false }),
        attackLabel: 'Error',
        emoji: '⚠️',
        originLabel: 'network error',
        ok: false,
        status: 0,
        message: err?.message || 'ยิง request ไม่สำเร็จ ตรวจสอบว่า Backend รันอยู่หรือไม่',
      };
      setActivity((prev) => [entry, ...prev].slice(0, 100));
      return entry;
    } finally {
      setIsFiring(false);
    }
  }, [attackSelection, originMode, countryCode, ipMode]);

  const startBurst = useCallback(() => {
    if (burstTimerRef.current) return;
    setIsBursting(true);
    burstCountRef.current = 0;
    setBurstCount(0);

    const tick = async () => {
      if (burstCountRef.current >= BURST_MAX_COUNT) {
        stopBurst();
        return;
      }
      await fireOnce();
      burstCountRef.current += 1;
      setBurstCount(burstCountRef.current);
    };

    tick(); // ยิงทันที 1 ครั้งแรก
    burstTimerRef.current = setInterval(tick, BURST_INTERVAL_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fireOnce]);

  const stopBurst = useCallback(() => {
    if (burstTimerRef.current) {
      clearInterval(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setIsBursting(false);
  }, []);

  return {
    originMode,
    setOriginMode,
    countryCode,
    setCountryCode,
    ipMode,
    setIpMode,
    attackSelection,
    setAttackSelection,
    isFiring,
    isBursting,
    burstCount,
    burstMax: BURST_MAX_COUNT,
    activity,
    clearActivity,
    fireOnce,
    startBurst,
    stopBurst,
  };
}
