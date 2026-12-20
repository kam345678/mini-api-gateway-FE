import { X, Crosshair, Play, Square, Trash2, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSimulator } from '../../hooks/useSimulator';
import { ATTACK_ORDER, getAttackPreset } from '../../lib/attackPayloads';
import { SIM_COUNTRIES, countryLabel } from '../../lib/simCountries';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface Props {
  open: boolean;
  onClose: () => void;
  draggable?: boolean;
}

export default function SimulatorPanel({ open, onClose, draggable }: Props) {
  const {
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
    burstMax,
    activity,
    clearActivity,
    fireOnce,
    startBurst,
    stopBurst,
  } = useSimulator();

  const [isClearing, setIsClearing] = useState(false);
  const [clearMessage, setClearMessage] = useState<string | null>(null);

  const [position, setPosition] = useState(() => {
    const saved = localStorage.getItem('simulator-window-position');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return { x: window.innerWidth - 520, y: 90 };
  });
  const dragging = useRef(false);
  const offsetX = useRef(0);
  const offsetY = useRef(0);

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (dragging.current) {
        setPosition({
          x: e.clientX - offsetX.current,
          y: e.clientY - offsetY.current,
        });
      }
    }
    function onMouseUp() {
      dragging.current = false;
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('simulator-window-position', JSON.stringify(position));
  }, [position]);

  function handleMouseDown(e: React.MouseEvent) {
    if (!draggable) return;
    dragging.current = true;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    offsetX.current = e.clientX - rect.left;
    offsetY.current = e.clientY - rect.top;
  }

  const clearSimulatedData = async () => {
    const ips = Array.from(
      new Set(
        activity
          .map((entry) => entry.ip)
          .filter((ip): ip is string => typeof ip === 'string' && ip.trim().length > 0)
      )
    );

    setIsClearing(true);
    setClearMessage(null);
    try {
      const res = await fetch(`${API_URL}/logs/simulated`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ips }),
      });

      let data: Record<string, any> = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      
      if (!res.ok) {
        throw new Error(data?.message || 'delete failed');
      }

      if (ips.length === 0) {
        setClearMessage('ไม่พบ IP จากประวัติการจำลองยิง API ที่จะลบ');
      } else {
        clearActivity();
        setClearMessage(`ส่ง ${ips.length} IP จากประวัติการจำลอง และลบ ${data?.deletedCount ?? 0} รายการ`);
      }
    } catch {
      setClearMessage('ลบไม่สำเร็จ — ตรวจสอบว่า Backend มี endpoint DELETE /logs/simulated และรองรับ payload ของ ips');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div
      className="fixed z-[2100]"
      style={{
        left: position.x,
        top: position.y,
        display: open ? 'block' : 'none',
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col border  border-white/50 bg-surface/60 backdrop-blur-sm shadow-2xl">
        {/* Header */}
        <div
          onMouseDown={handleMouseDown}
          className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3 cursor-move select-none"
        >
          <h2 className="flex items-center gap-2 font-display text-sm font-semibold text-ink">
            <Crosshair size={16} className="text-block" /> Traffic Simulator
          </h2>
          <button onClick={onClose} className="text-muted hover:text-ink" aria-label="ปิด">
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {/* Origin */}
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">Origin</p>
            <div className="flex gap-2">
              <button
                onClick={() => setOriginMode('country')}
                className={`flex-1 border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                  originMode === 'country'
                    ? 'border-tag-auth bg-tag-auth/15 text-tag-auth'
                    : 'border-border text-muted hover:text-ink'
                }`}
              >
                🌍 สุ่มจากประเทศ
              </button>
              <button
                onClick={() => setOriginMode('self')}
                className={`flex-1 border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                  originMode === 'self'
                    ? 'border-tag-auth bg-tag-auth/15 text-tag-auth'
                    : 'border-border text-muted hover:text-ink'
                }`}
              >
                📍 ใช้ IP ตัวเอง
              </button>
            </div>

            {originMode === 'country' && (
              <div className="mt-2 flex gap-2">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="flex-1 border border-border bg-surface-2 px-2 py-1.5 font-mono text-xs text-ink focus:border-tag-auth focus:outline-none"
                >
                  {SIM_COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {countryLabel(c)}
                    </option>
                  ))}
                </select>
                <select
                  value={ipMode}
                  onChange={(e) => setIpMode(e.target.value as 'unique' | 'repeat')}
                  className="border border-border bg-surface-2 px-2 py-1.5 font-mono text-xs text-ink focus:border-tag-auth focus:outline-none"
                >
                  <option value="unique">IP ไม่ซ้ำ</option>
                  <option value="repeat">IP ซ้ำได้</option>
                </select>
              </div>
            )}
          </div>

          {/* Attack Type */}
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">Attack Type</p>
            <div className="flex flex-wrap gap-1.5">
              {ATTACK_ORDER.map((key) => {
                const preset = getAttackPreset(key);
                const active = attackSelection === key;
                return (
                  <button
                    key={key}
                    onClick={() => setAttackSelection(key)}
                    className={`border px-2 py-1 font-mono text-[11px] transition-colors ${
                      active
                        ? 'border-block bg-block/15 text-block'
                        : 'border-border text-muted hover:text-ink'
                    }`}
                  >
                    {preset.emoji} {preset.label}
                  </button>
                );
              })}
              <button
                onClick={() => setAttackSelection('RANDOM')}
                className={`border px-2 py-1 font-mono text-[11px] transition-colors ${
                  attackSelection === 'RANDOM'
                    ? 'border-tag-payment bg-tag-payment/15 text-tag-payment'
                    : 'border-border text-muted hover:text-ink'
                }`}
              >
                🎲 สุ่มผสม
              </button>
            </div>
          </div>

          {/* Fire controls */}
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">Fire</p>
            <div className="flex gap-2">
              <button
                onClick={fireOnce}
                disabled={isFiring || isBursting}
                className="flex flex-1 items-center justify-center gap-1.5 border border-allow/40 bg-allow/10 px-3 py-2 font-mono text-xs text-allow transition-colors hover:bg-allow/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isFiring && !isBursting ? <Loader2 size={13} className="animate-spin" /> : '🔫'} ยิง 1 ครั้ง
              </button>

              {!isBursting ? (
                <button
                  onClick={startBurst}
                  className="flex flex-1 items-center justify-center gap-1.5 border border-block/40 bg-block/10 px-3 py-2 font-mono text-xs text-block transition-colors hover:bg-block/20"
                >
                  <Play size={13} /> เริ่ม Burst
                </button>
              ) : (
                <button
                  onClick={stopBurst}
                  className="flex flex-1 items-center justify-center gap-1.5 border border-block bg-block/20 px-3 py-2 font-mono text-xs text-block"
                >
                  <Square size={13} /> หยุด ({burstCount}/{burstMax})
                </button>
              )}
            </div>
            <p className="mt-1 font-mono text-[10px] text-muted">
              Burst ยิงห่างกัน ~1.2 วิ/ครั้ง หยุดอัตโนมัติที่ {burstMax} ครั้ง กันยิงถล่ม Backend
            </p>
          </div>

          {/* Activity log */}
          <div>
            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wide text-muted">Activity</p>
            <div className="max-h-40 space-y-1 overflow-y-auto border border-border bg-surface-2/40 p-1.5">
              {activity.length === 0 ? (
                <p className="py-4 text-center font-mono text-[11px] text-muted">ยังไม่มีการยิง request</p>
              ) : (
                activity.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="shrink-0 text-muted">{a.time}</span>
                    <span className="shrink-0">
                      {a.emoji} {a.attackLabel}
                    </span>
                    <span className="shrink-0 truncate text-muted">{a.originLabel}</span>
                    <span className={`ml-auto shrink-0 ${a.ok ? 'text-block' : 'text-allow'}`}>
                      {a.ok ? 'Blocked' : 'Allowed'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer: clear simulated data */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border px-4 py-2.5">
          <p className="font-mono text-[10px] text-muted">⚠ ข้อมูลจำลองถูกแท็กแยกจาก traffic จริง</p>
          <button
            onClick={clearSimulatedData}
            disabled={isClearing}
            className="flex shrink-0 items-center gap-1.5 border border-border px-2.5 py-1.5 font-mono text-[11px] text-muted transition-colors hover:text-block disabled:opacity-50"
          >
            {isClearing ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
            ล้างข้อมูลจำลอง
          </button>
        </div>
        {clearMessage && (
          <p className="border-t border-border bg-surface-2/40 px-4 py-1.5 font-mono text-[10px] text-muted">
            {clearMessage}
          </p>
        )}
      </div>
    </div>
  );
}
