import React, { memo, useEffect, useRef, useState } from 'react';
import { AdNetwork, HandleNode, PlatformId } from '../types/terminal';
import { fmtUsd, FX_UGX_PER_USD } from '../data/terminalDefaults';

interface ExchangeAndHandlesPaneProps {
  networks: AdNetwork[];
  handles: HandleNode[];
  cpmHistory: number[];
  lastTickedId: string | null;
  lastTickUp: boolean;
  onToggleNetwork: (id: PlatformId) => void;
  onSoloMeta: () => void;
  onBroadcastAll: () => void;
  onToggleHandle: (id: string) => void;
  onBindHandle: (handle: string, platform: PlatformId, followersK: number) => void;
}

export const ExchangeAndHandlesPane: React.FC<ExchangeAndHandlesPaneProps> = memo(({
  networks,
  handles,
  cpmHistory,
  lastTickedId,
  lastTickUp,
  onToggleNetwork,
  onSoloMeta,
  onBroadcastAll,
  onToggleHandle,
  onBindHandle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [newHandle, setNewHandle] = useState('');
  const [newPlatform, setNewPlatform] = useState<PlatformId>('tiktok');
  const [newFollowers, setNewFollowers] = useState('25.0K');

  const activeHandles = handles.filter((h) => h.active);
  const totalFollowers = activeHandles.reduce((sum, h) => sum + h.followersK, 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(105 * dpr);
      if (rect.width > 0 && (canvas.width !== targetW || canvas.height !== targetH)) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = '#141B24';
      ctx.lineWidth = 1;
      for (let y = 20; y < h; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (cpmHistory.length >= 2) {
        const minV = Math.min(...cpmHistory) - 0.3;
        const maxV = Math.max(...cpmHistory) + 0.3;
        const span = Math.max(0.5, maxV - minV);
        const stepX = (w - 24) / (cpmHistory.length - 1);

        ctx.beginPath();
        cpmHistory.forEach((val, i) => {
          const x = 12 + i * stepX;
          const y = h - 14 - ((val - minV) / span) * (h - 28);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = '#0ABAB5';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.lineTo(12 + (cpmHistory.length - 1) * stepX, h - 10);
        ctx.lineTo(12, h - 10);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(10, 186, 181, 0.28)');
        grad.addColorStop(1, 'rgba(10, 186, 181, 0.0)');
        ctx.fillStyle = grad;
        ctx.fill();

        const lastVal = cpmHistory[cpmHistory.length - 1];
        const lastX = 12 + (cpmHistory.length - 1) * stepX;
        const lastY = h - 14 - ((lastVal - minV) / span) * (h - 28);
        ctx.fillStyle = '#FF9900';
        ctx.beginPath();
        ctx.arc(lastX, lastY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF9900';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(`IDX: $${lastVal.toFixed(2)}`, 10, 13);
      }

      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [cpmHistory]);

  const handleSubmitNode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newHandle.trim();
    if (!trimmed) return;
    const normalized = trimmed.startsWith('@') ? trimmed : `@${trimmed}`;
    const fol = parseFloat(newFollowers) || 15.0;
    onBindHandle(normalized, newPlatform, fol);
    setNewHandle('');
  };

  return (
    <div className="lg:col-span-5 flex flex-col gap-2">
      {/* Panel 1: 8-Platform Real 2026 Market Order Book */}
      <section id="pane-markets" className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key">1</span>
            <span className="font-extrabold text-[#FF9900] tracking-wider">
              MLK AD EXCHANGE · 8-NETWORK 2026 RATE MATRIX
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onSoloMeta}
              className="px-2 py-0.5 bg-[#1A222D] hover:bg-[#FF9900] hover:text-black text-[10px] font-bold border border-[#2D3748]"
            >
              SOLO META
            </button>
            <button
              type="button"
              onClick={onBroadcastAll}
              className="px-2 py-0.5 bg-[#0ABAB5] hover:bg-[#81D8D0] text-black text-[10px] font-extrabold"
            >
              ALL ON
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#0E1319] text-[#FF9900] border-b border-[#1F2937]">
                <th className="py-1.5 px-2">TICKER / NETWORK</th>
                <th className="py-1.5 px-2 text-right">CPM ($)</th>
                <th className="py-1.5 px-2 text-right">CPM (UGX)</th>
                <th className="py-1.5 px-2 text-right">CPC ($)</th>
                <th className="py-1.5 px-2 text-right">CHG%</th>
                <th className="py-1.5 px-2 text-center">STATE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161D26]">
              {networks.map((n) => {
                const isFlashing = n.id === lastTickedId;
                const up = n.chg >= 0;
                return (
                  <tr
                    key={n.id}
                    className={`${
                      isFlashing ? (lastTickUp ? 'tick-up' : 'tick-down') : ''
                    } hover:bg-[#111720] transition-colors`}
                  >
                    <td className="py-1.5 px-2">
                      <div className="font-extrabold text-white">{n.ticker}</div>
                      <div className="text-[10px] text-gray-400">
                        {n.name} (x{n.mult.toFixed(2)})
                      </div>
                    </td>
                    <td className="py-1.5 px-2 text-right font-extrabold text-[#81D8D0]">
                      {fmtUsd(n.cpm)}
                    </td>
                    <td className="py-1.5 px-2 text-right text-gray-300">
                      {Math.round(n.cpm * FX_UGX_PER_USD).toLocaleString()}
                    </td>
                    <td className="py-1.5 px-2 text-right text-gray-300">{fmtUsd(n.cpc)}</td>
                    <td
                      className={`py-1.5 px-2 text-right font-bold ${
                        up ? 'text-[#00E676]' : 'text-[#FF3B30]'
                      }`}
                    >
                      {up ? '+' : ''}
                      {n.chg.toFixed(2)}%
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleNetwork(n.id)}
                        className={`px-2 py-0.5 text-[10px] font-extrabold ${
                          n.active ? 'bg-[#00E676] text-black' : 'bg-[#1F2937] text-gray-400'
                        }`}
                      >
                        {n.active ? 'LIVE' : 'OFF'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Live Canvas Depth & Yield Sparkline */}
        <div className="p-2.5 border-t border-[#1E2530] bg-[#050709]">
          <div className="flex items-center justify-between text-[10px] mb-1">
            <span className="text-[#81D8D0] font-bold">
              REAL-TIME CPM VOLATILITY &amp; YIELD CURVE (KAMPALA / GLOBAL AUCTION)
            </span>
            <span className="text-[#FF9900] font-extrabold">COMPOSITE INDEX</span>
          </div>
          <canvas
            ref={canvasRef}
            height={105}
            className="w-full h-[105px] block bg-[#020304] border border-[#1A222C]"
          />
        </div>
      </section>

      {/* Panel 2: Creator Handle Registry & Node Allocation */}
      <section id="pane-handles" className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key-tiffany">2</span>
            <span className="font-extrabold text-[#0ABAB5] tracking-wider">
              CREATOR HANDLE REGISTRY &amp; NODE ALLOCATION
            </span>
          </div>
          <span className="text-[10px] text-[#81D8D0] font-bold">
            {activeHandles.length}/{handles.length} NODES ({totalFollowers.toFixed(1)}K)
          </span>
        </div>

        <div className="overflow-x-auto max-h-52 overflow-y-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="bg-[#0E1319] text-[#81D8D0] border-b border-[#1F2937]">
                <th className="py-1.5 px-2">HANDLE ID</th>
                <th className="py-1.5 px-2">NETWORK</th>
                <th className="py-1.5 px-2 text-right">AUDIENCE</th>
                <th className="py-1.5 px-2 text-right">EST. YIELD/DAY</th>
                <th className="py-1.5 px-2 text-center">HEALTH</th>
                <th className="py-1.5 px-2 text-center">ROUTE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#161D26]">
              {handles.map((h) => {
                const net = networks.find((n) => n.id === h.platform) || networks[0];
                const estYieldUsd = +(h.followersK * 0.35 * net.mult).toFixed(2);
                return (
                  <tr key={h.id} className="hover:bg-[#111720]">
                    <td className="py-1.5 px-2 font-bold text-white">{h.handle}</td>
                    <td className="py-1.5 px-2 uppercase text-[#FF9900]">{h.platform}</td>
                    <td className="py-1.5 px-2 text-right text-[#81D8D0]">
                      {h.followersK.toFixed(1)}K
                    </td>
                    <td className="py-1.5 px-2 text-right text-gray-300">
                      {fmtUsd(estYieldUsd)}
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <span
                        className={`text-[9px] font-extrabold ${
                          h.health === 'ONLINE'
                            ? 'text-[#00E676]'
                            : h.health === 'QUARANTINED'
                              ? 'text-[#FF3B30]'
                              : 'text-[#FF9900]'
                        }`}
                      >
                        {h.health}
                      </span>
                    </td>
                    <td className="py-1.5 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleHandle(h.id)}
                        className={`px-2 py-0.5 text-[10px] font-extrabold ${
                          h.active ? 'bg-[#0ABAB5] text-black' : 'bg-[#1F2937] text-gray-400'
                        }`}
                      >
                        {h.active ? 'ON' : 'OFF'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form
          onSubmit={handleSubmitNode}
          className="p-2 border-t border-[#1E2530] bg-[#0B0F14] flex flex-wrap sm:flex-nowrap items-center gap-1.5"
        >
          <input
            type="text"
            value={newHandle}
            onChange={(e) => setNewHandle(e.target.value)}
            placeholder="@newcreator.ug"
            required
            className="flex-1 bg-black border border-[#2D3748] focus:border-[#0ABAB5] px-2 py-1 text-[11px] text-white font-bold focus:outline-none"
          />
          <select
            value={newPlatform}
            onChange={(e) => setNewPlatform(e.target.value as PlatformId)}
            className="bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-[#FF9900] font-bold focus:outline-none"
          >
            <option value="meta">META</option>
            <option value="instagram">INSTAGRAM</option>
            <option value="facebook">FACEBOOK</option>
            <option value="tiktok">TIKTOK</option>
            <option value="youtube">YOUTUBE</option>
            <option value="linkedin">LINKEDIN</option>
            <option value="x">X</option>
            <option value="snapchat">SNAPCHAT</option>
          </select>
          <input
            type="text"
            value={newFollowers}
            onChange={(e) => setNewFollowers(e.target.value)}
            className="w-16 bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-[#81D8D0] font-bold text-right focus:outline-none"
          />
          <button
            type="submit"
            className="px-2.5 py-1 bg-[#FF9900] hover:bg-[#FFB84D] text-black font-extrabold text-[11px] shrink-0"
          >
            + BIND NODE
          </button>
        </form>
      </section>
    </div>
  );
});
