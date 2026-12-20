import React, { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { GeoAttack } from "../types/log";

interface Props {
  data: GeoAttack[];
}

function createCyberMarker(totalAttacks: number, attackTypes: string[]) {
  const isCritical = attackTypes.some((type) =>
    ["SQL Injection", "RCE", "Command Injection"].includes(type),
  );

  const size = Math.min(20 + totalAttacks * 2, 48);

  return divIcon({
    className: "",
    html: `
      <div class="cyber-marker ${isCritical ? "critical" : "warning"}" style="--size:${size}px">
        <div class="pulse"></div>
        <div class="core"></div>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function ResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const target = container.parentElement ?? container;

    let timer: ReturnType<typeof setTimeout>;

    const invalidate = () => {
      clearTimeout(timer);

      timer = setTimeout(() => {
        // map.invalidateSize({
        //   animate: false,
        //   pan: false,
        //   debounceMoveend: true,
        // });
        // map.fitBounds(
        //   [
        //     [-60, -180],
        //     [60, 180],
        //   ],
        //   {
        //     animate: false,
        //     padding: [0, 0],
        //   },
        // );
      }, 100);
    };
    const observer = new ResizeObserver(invalidate);

    observer.observe(target);

    invalidate();

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [map]);

  return null;
}

export default function AttackWorldMap({ data }: Props) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden border border-border bg-surface">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-2 py-1">
        <span className="font-display text-xs font-semibold text-ink">
          🌍 World Attack Map
        </span>
        <span className="font-mono text-[10px] text-muted">
          {data.length} จุดที่พบ
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 w-full overflow-hidden">
        {/* Overlay legend: ลอยมุมซ้ายบนแบบ floating panel ใน reference */}
        <div className="absolute left-10 top-3.5 z-[1000] max-w-[120px] border border-border/80 bg-surface/80 px-2 py-1 font-mono text-[9px] backdrop-blur-sm">
          <p className="mb-1 text-[9px] uppercase tracking-wide text-muted">
            Legend
          </p>

          <div className="flex items-center gap-1.5 text-ink/90">
            <span className="h-2 w-2 rounded-full bg-block shadow-[0_0_6px_#F0654F]" />{" "}
            Critical
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-ink/90">
            <span className="h-2 w-2 rounded-full bg-tag-payment shadow-[0_0_6px_#FFC163]" />{" "}
            Warning
          </div>
        </div>

        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={1.5}
          maxZoom={8}
          maxBounds={[
            [-85, -180],
            [85, 180],
          ]}
          maxBoundsViscosity={1.0}
          worldCopyJump={false}
          style={{
            height: "100%",
            width: "100%",
            flex: 1,
          }}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            className="map-tiles-dark"
            noWrap={true}
          />
          <ResizeHandler />

          {data.map((attack) => (
            <Marker
              key={`${attack.ip}-${attack.latitude}-${attack.longitude}`}
              position={[attack.latitude, attack.longitude]}
              icon={createCyberMarker(attack.totalAttacks, attack.attackTypes)}
            >
              <Popup>
                <div className="min-w-[200px] space-y-0.5 font-mono text-xs">
                  <div>
                    <strong>IP:</strong> {attack.ip}
                  </div>
                  <div>
                    <strong>Country:</strong> {attack.country}
                  </div>
                  <div>
                    <strong>City:</strong> {attack.city}
                  </div>
                  <div>
                    <strong>ISP:</strong> {attack.isp}
                  </div>
                  <div>
                    <strong>ASN:</strong> {attack.asn}
                  </div>
                  <div>
                    <strong>Attack:</strong> {attack.attackTypes.join(", ")}
                  </div>
                  <div>
                    <strong>Total:</strong> {attack.totalAttacks}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <style>{`
        .cyber-marker {
          position: relative;
          width: var(--size);
          height: var(--size);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cyber-marker .core {
          width: 45%;
          height: 45%;
          border-radius: 50%;
          background: #F0654F;
          box-shadow: 0 0 14px #F0654F, 0 0 28px #F0654F;
          animation: cyberPulse 1.5s infinite;
        }

        .cyber-marker .pulse {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px solid #F0654F;
          animation: cyberRing 1.8s infinite;
        }

        .cyber-marker.warning .core {
          background: #FFC163;
          box-shadow: 0 0 14px #FFC163, 0 0 28px #FFC163;
        }

        .cyber-marker.warning .pulse {
          border-color: #FFC163;
        }

        .cyber-marker:hover {
          transform: scale(1.25);
          transition: transform .2s ease;
        }

        @keyframes cyberPulse {
          50% { transform: scale(.7); }
        }

        @keyframes cyberRing {
          0% { transform: scale(.5); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
