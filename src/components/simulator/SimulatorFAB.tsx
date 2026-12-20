import { useState } from "react";
import { FlaskConical } from "lucide-react";
import SimulatorPanel from "./SimulatorPanel";

export default function SimulatorFAB() {
  const [isOpen, setIsOpen] = useState(false);

  // ปิดฟีเจอร์นี้ได้ด้วย .env: VITE_ENABLE_SIMULATOR=false (เผื่ออยากปิดตอน deploy ใช้งานจริง)
  const enabled = import.meta.env.VITE_ENABLE_SIMULATOR !== "false";
  if (!enabled) return null;

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        title="เปิด Traffic Simulator"
        className="fixed bottom-12 right-6 z-[2000] flex h-12 w-12 items-center justify-center border border-block/50 bg-block/20 text-block shadow-lg backdrop-blur-sm transition-transform hover:scale-105 hover:bg-block/30"
      >
        <FlaskConical size={20} />
      </button>

      <SimulatorPanel
        open={isOpen}
        onClose={() => setIsOpen(false)}
        draggable
      />
    </>
  );
}
