import { useEffect, useState } from 'react';
import { ShieldCheck, Wifi, WifiOff, Github } from 'lucide-react';

interface Props {
  connected: boolean;
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function Header({ connected }: Props) {
  const now = useClock();
  const timeLabel = now.toLocaleTimeString('th-TH', { hour12: false });

  return (
    <header className="flex shrink-0 items-center justify-between border-b border-border bg-surface/60 px-5 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-2">
          <ShieldCheck size={18} className="text-allow" />
        </div>
        <div>
          <h1 className="font-display text-base font-semibold leading-tight text-ink">
            Mini API Gateway
          </h1>
          <p className="font-mono text-[11px] text-muted">Request Inspector — ด่านคัดกรอง Real-time</p>
        </div>
      </div>
      <div className='flex gap-3'>
        <a
          href="https://github.com/kam345678/mini-api-geteway-BE"
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#30363D] bg-[#161B22] text-[#8B949E] transition-all duration-200 hover:border-[#8B949E] hover:bg-[#21262D] hover:text-white"
        >
          <Github size={24} fill="currentColor" strokeWidth={1.5} />
        </a>
        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[11px] text-muted sm:inline">
            Updated: {timeLabel}
          </span>
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-xs ${
              connected
                ? 'border-allow/30 bg-allow/10 text-allow'
                : 'border-block/30 bg-block/10 text-block'
            }`}
          >
            {connected ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-pulse-dot rounded-full bg-allow" />
                </span>
                <Wifi size={13} />
                <span>LIVE</span>
              </>
            ) : (
              <>
                <WifiOff size={13} />
                <span>DISCONNECTED</span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
