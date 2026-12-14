import React from 'react';
import { VisitorSession } from '../types/terminal';

interface SessionDvrModalProps {
  session: VisitorSession | null;
  onClose: () => void;
  onBlockToggle: (sessionId: string) => void;
  onIsolateSession: (sessionId: string) => void;
}

export const SessionDvrModal: React.FC<SessionDvrModalProps> = ({
  session,
  onClose,
  onBlockToggle,
  onIsolateSession,
}) => {
  if (!session) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#080B0E] border-2 border-[#0ABAB5] max-w-2xl w-full p-4 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1E2530] pb-2">
          <div>
            <div className="text-xs font-extrabold text-[#0ABAB5] tracking-wider">
              FORENSIC SESSION DVR INSPECTOR · {session.id}
            </div>
            <div className="text-[10px] text-gray-400">
              {session.ip} · {session.geo} · {session.device} ({session.browser})
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-0.5 bg-[#1F2937] text-white font-bold text-xs"
          >
            ✕
          </button>
        </div>

        {/* Telemetry Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#040608] border border-[#1E2530] p-2.5 text-[10px]">
          <div>
            <div className="text-gray-500">ACTIVE ROUTE</div>
            <div className="text-[#81D8D0] font-bold truncate">{session.route}</div>
          </div>
          <div>
            <div className="text-gray-500">SCROLL / DWELL</div>
            <div className="text-white font-bold">
              {session.scrollDepth}% · {session.dwellSec}s
            </div>
          </div>
          <div>
            <div className="text-gray-500">INTENT / FPS</div>
            <div className="text-[#FF9900] font-bold">
              {session.intent} · {session.fps} FPS
            </div>
          </div>
          <div>
            <div className="text-gray-500">SECURITY STATE</div>
            <div
              className={`font-extrabold ${
                session.threat === 'CLEAN' ? 'text-[#00E676]' : 'text-[#FF3B30]'
              }`}
            >
              {session.threat}
            </div>
          </div>
        </div>

        {/* Chronological Event DVR Tape */}
        <div className="space-y-1">
          <div className="text-[10px] font-extrabold text-[#FF9900]">
            CHRONOLOGICAL ACTION &amp; DOM TELEMETRY TRACE ({session.trace.length} EVENTS)
          </div>
          <div className="max-h-60 overflow-y-auto border border-[#1E2530] bg-[#030405] p-2 space-y-1.5 text-[10px]">
            {session.trace.map((ev, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-2 border-b border-[#11161C] pb-1"
              >
                <div className="flex items-start gap-2">
                  <span className="text-gray-500 shrink-0">{ev.time}</span>
                  <span className="px-1 bg-[#141A22] text-[#0ABAB5] font-bold shrink-0">
                    {ev.type}
                  </span>
                  <span className="text-gray-200">{ev.detail}</span>
                </div>
                {ev.latencyMs !== undefined && (
                  <span className="text-[#00E676] shrink-0">{ev.latencyMs}ms</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Supervisory Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E2530]">
          <div className="flex items-center gap-2">
            {!session.isLocal && (
              <>
                <button
                  type="button"
                  onClick={() => onBlockToggle(session.id)}
                  className={`px-3 py-1.5 text-[11px] font-extrabold ${
                    session.threat === 'BLOCKED'
                      ? 'bg-[#00E676] text-black'
                      : 'bg-[#FF3B30] text-black'
                  }`}
                >
                  {session.threat === 'BLOCKED' ? 'UNBLOCK IP' : 'BLOCK IP & DROP SESSION'}
                </button>
                <button
                  type="button"
                  onClick={() => onIsolateSession(session.id)}
                  className="px-3 py-1.5 bg-[#FF9900] text-black text-[11px] font-extrabold"
                >
                  ISOLATE IN SANDBOX
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#0ABAB5] text-black font-extrabold text-xs"
          >
            CLOSE DVR &lt;GO&gt;
          </button>
        </div>
      </div>
    </div>
  );
};
