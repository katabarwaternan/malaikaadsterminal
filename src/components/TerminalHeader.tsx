import React, { memo, useEffect, useState } from 'react';
import {
  AdNetwork,
  DefconLevel,
  IncidentTicket,
  TreasuryState,
} from '../types/terminal';
import { fmtUgx, fmtUsd, FX_UGX_PER_USD, nowEatTime } from '../data/terminalDefaults';

const LiveEatClock: React.FC = () => {
  const [eatTime, setEatTime] = useState<string>(() => nowEatTime());
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setEatTime(nowEatTime());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="text-white font-extrabold bg-[#11161C] px-2 py-0.5 border border-[#2D3748]">
      {eatTime} EAT
    </span>
  );
};

interface TerminalHeaderProps {
  defcon: DefconLevel;
  lockdownMode: boolean;
  acousticSentryOn: boolean;
  desktopNotifyOn: boolean;
  cmdFeedback: string;
  networks: AdNetwork[];
  treasury: TreasuryState;
  activeHandlesCount: number;
  totalHandlesCount: number;
  totalFollowersK: number;
  blendedCpm: number;
  govStageLabel: string;
  qaPass: boolean;
  activeIncident: IncidentTicket | null;
  onExecCommand: (cmd: string) => void;
  onToggleAcoustic: () => void;
  onToggleDesktopNotify: () => void;
  onToggleLockdown: () => void;
  onExportReport: () => void;
  onNeutralizeIncident: (id: string) => void;
  onDismissRibbon: () => void;
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = memo(({
  defcon,
  lockdownMode,
  acousticSentryOn,
  desktopNotifyOn,
  cmdFeedback,
  networks,
  treasury,
  activeHandlesCount,
  totalHandlesCount,
  totalFollowersK,
  blendedCpm,
  govStageLabel,
  qaPass,
  activeIncident,
  onExecCommand,
  onToggleAcoustic,
  onToggleDesktopNotify,
  onToggleLockdown,
  onExportReport,
  onNeutralizeIncident,
  onDismissRibbon,
}) => {
  const [cmdInput, setCmdInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;
    onExecCommand(cmdInput);
    setCmdInput('');
  };

  const defconStyle =
    defcon === 'DEFCON-1'
      ? 'bg-[#FF3B30] text-black border-white'
      : defcon === 'DEFCON-2'
        ? 'bg-[#FF9900] text-black border-[#FF9900]'
        : defcon === 'DEFCON-3'
          ? 'bg-[#FF9900]/20 text-[#FF9900] border-[#FF9900]'
          : 'bg-[#0ABAB5]/15 text-[#81D8D0] border-[#0ABAB5]';

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#050709] border-b border-[#FF9900]/60">
        {/* Row 1: Terminal Identity, Function Keys & Live Clock */}
        <div className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#1E2530]">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#FF9900] text-black px-2 py-0.5 font-extrabold tracking-wider text-xs rounded-[2px] whitespace-nowrap shrink-0">
              <span>MLK-TERM</span>
              <span className="bg-black text-[#FF9900] px-1 text-[10px]">PRO</span>
            </div>
            <span className="font-display font-bold text-[#0ABAB5] tracking-wide text-xs whitespace-nowrap">
              Malaika Ads Supervisory Terminal
            </span>
            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] text-[#00E676] whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-[#00E676] live-dot" />
              <span>KLA-NODE-01 ONLINE</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 border text-[10px] font-extrabold tracking-wider whitespace-nowrap ${defconStyle}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  defcon === 'DEFCON-1'
                    ? 'bg-black animate-ping'
                    : defcon === 'DEFCON-5'
                      ? 'bg-[#0ABAB5] live-dot'
                      : 'bg-[#FF9900] animate-ping'
                }`}
              />
              <span>RADAR: {defcon}</span>
            </span>
          </div>

          {/* Function Key Shortcuts */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => onExecCommand('MKTS')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#1E2631] border border-[#2D3748] text-gray-200 flex items-center gap-1 rounded-[2px] whitespace-nowrap"
            >
              <span className="bb-key">F1</span>
              <span>MKTS</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('HANDLES')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#1E2631] border border-[#2D3748] text-gray-200 flex items-center gap-1 rounded-[2px] whitespace-nowrap"
            >
              <span className="bb-key">F2</span>
              <span>HANDLES</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('TREASURY')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#1E2631] border border-[#2D3748] text-gray-200 flex items-center gap-1 rounded-[2px] whitespace-nowrap"
            >
              <span className="bb-key">F3</span>
              <span>TREASURY</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('DISPATCH')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#1E2631] border border-[#2D3748] text-gray-200 flex items-center gap-1 rounded-[2px] whitespace-nowrap"
            >
              <span className="bb-key-tiffany">F4</span>
              <span>DISPATCH</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('RADAR')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black border border-[#0ABAB5] text-[#81D8D0] flex items-center gap-1 rounded-[2px] font-extrabold whitespace-nowrap"
            >
              <span className="bb-key-tiffany">F5</span>
              <span>ALIEN RADAR</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('FORENSICS')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black border border-[#0ABAB5] text-[#81D8D0] flex items-center gap-1 rounded-[2px] font-extrabold whitespace-nowrap"
            >
              <span className="bb-key-tiffany">F6</span>
              <span>WATERFALL</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('PAYMENTS')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#FF9900] hover:text-black border border-[#FF9900]/70 text-[#FF9900] flex items-center gap-1 rounded-[2px] font-extrabold whitespace-nowrap"
            >
              <span className="bb-key">F7</span>
              <span>PAYMENTS</span>
            </button>
            <button
              type="button"
              onClick={() => onExecCommand('ACCOUNTS')}
              className="px-2 py-0.5 bg-[#12171E] hover:bg-[#0ABAB5] hover:text-black border border-[#0ABAB5] text-[#81D8D0] flex items-center gap-1 rounded-[2px] font-extrabold whitespace-nowrap"
            >
              <span className="bb-key-tiffany">F8</span>
              <span>ACCOUNTS</span>
            </button>
            <button
              type="button"
              onClick={onToggleAcoustic}
              className={`px-2 py-0.5 border font-bold rounded-[2px] whitespace-nowrap ${
                acousticSentryOn
                  ? 'bg-[#12171E] border-[#FF9900]/70 text-[#FF9900]'
                  : 'bg-[#0B0E12] border-[#2D3748] text-gray-500'
              }`}
            >
              {acousticSentryOn ? 'SONIC ALERT: ON' : 'SONIC ALERT: OFF'}
            </button>
            <button
              type="button"
              onClick={onToggleDesktopNotify}
              className={`px-2 py-0.5 border font-bold rounded-[2px] whitespace-nowrap ${
                desktopNotifyOn
                  ? 'bg-[#12171E] border-[#0ABAB5] text-[#0ABAB5]'
                  : 'bg-[#0B0E12] border-[#2D3748] text-gray-400'
              }`}
            >
              {desktopNotifyOn ? 'PUSH ALERTS: ON' : 'PUSH ALERTS: OFF'}
            </button>
            <button
              type="button"
              onClick={onToggleLockdown}
              className={`px-2 py-0.5 font-extrabold rounded-[2px] whitespace-nowrap border ${
                lockdownMode
                  ? 'bg-[#FF3B30] text-black border-white animate-pulse'
                  : 'bg-[#1A1012] text-[#FF3B30] border-[#FF3B30]/60 hover:bg-[#FF3B30] hover:text-black'
              }`}
            >
              {lockdownMode ? 'LOCKDOWN ACTIVE' : 'PERIMETER LOCK'}
            </button>
            <button
              type="button"
              onClick={onExportReport}
              className="px-2 py-0.5 bg-[#996515] hover:bg-[#B3781B] text-white font-bold rounded-[2px] whitespace-nowrap"
            >
              EXPORT JSON
            </button>
          </div>

          <div className="flex items-center gap-3 text-[11px] whitespace-nowrap">
            <span className="text-[#81D8D0] font-bold">
              FX: 1 USD = <span className="text-[#FF9900]">{FX_UGX_PER_USD.toLocaleString()} UGX</span>
            </span>
            <LiveEatClock />
          </div>
        </div>

        {/* Row 2: Bloomberg Command Line Input */}
        <div className="px-3 py-1.5 bg-[#090C10] flex flex-wrap items-center gap-2 border-b border-[#1E2530]">
          <span className="text-[#FF9900] font-extrabold text-xs">MLK&gt;</span>
          <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-2 min-w-[240px]">
            <input
              id="terminal-cmd-input"
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              autoComplete="off"
              placeholder="Command: BROADCAST ALL | SOLO META | TOPUP 500 | SIMULATE 7D | LOCKDOWN | TRACE SES-904A | APPROVE ALL | HELP"
              className="w-full bg-[#000000] border border-[#FF9900]/60 focus:border-[#0ABAB5] text-[#FF9900] placeholder-gray-600 px-2.5 py-1 text-xs font-bold uppercase tracking-wider focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1 bg-[#00E676] hover:bg-[#00C853] text-black font-extrabold text-xs tracking-wider rounded-xs shrink-0"
            >
              &lt;GO&gt;
            </button>
          </form>
          <div className="text-[11px] text-[#81D8D0] font-bold truncate max-w-lg">
            {cmdFeedback}
          </div>
        </div>

        {/* Row 3: Live Streaming 8-Network Ad Exchange Ticker Tape */}
        <div className="bg-[#030405] px-3 py-1 overflow-hidden border-b border-[#1E2530]">
          <div className="flex items-center gap-5 whitespace-nowrap text-[11px] font-bold overflow-x-auto no-scrollbar">
            {networks.map((n, idx) => {
              const up = n.chg >= 0;
              return (
                <React.Fragment key={n.id}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-[#FF9900]">{n.ticker}</span>
                    <span className="text-white">{fmtUsd(n.cpm)}</span>
                    <span className={up ? 'text-[#00E676]' : 'text-[#FF3B30]'}>
                      {up ? '▲' : '▼'}
                      {Math.abs(n.chg).toFixed(2)}%
                    </span>
                  </span>
                  {idx < networks.length - 1 && <span className="text-gray-700">|</span>}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </header>

      {/* Critical Alien Alert Intercept Ribbon */}
      {activeIncident && (
        <div className="bg-[#FF3B30] text-black px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 font-extrabold text-xs tracking-wider border-b-2 border-white">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-black text-[#FF3B30] text-[10px]">
              SENTRY INTERCEPT · {activeIncident.severity}
            </span>
            <span>
              {activeIncident.title}: {activeIncident.detail}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNeutralizeIncident(activeIncident.id)}
              className="px-2.5 py-0.5 bg-black text-[#00E676] text-[10px] font-extrabold hover:bg-[#11161C]"
            >
              NEUTRALIZE &amp; LOCK
            </button>
            <button
              type="button"
              onClick={onDismissRibbon}
              className="px-2 py-0.5 bg-black/80 text-white text-[10px] hover:bg-black"
            >
              DISMISS
            </button>
          </div>
        </div>
      )}

      {/* Executive KPI Telemetry Bar */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-b border-[#1E2530] bg-[#06080B]">
        <div className="p-2.5 border-r border-b lg:border-b-0 border-[#1E2530]">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>AVAILABLE WALLET</span>
            <span className={lockdownMode ? 'text-[#FF3B30]' : 'text-[#00E676]'}>
              {lockdownMode ? 'FROZEN' : 'LIQUID'}
            </span>
          </div>
          <div className="text-sm font-extrabold text-white mt-0.5">{fmtUgx(treasury.walletUsd)}</div>
          <div className="text-[11px] text-[#0ABAB5] font-bold">{fmtUsd(treasury.walletUsd)} USD</div>
        </div>

        <div className="p-2.5 border-r border-b lg:border-b-0 border-[#1E2530]">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>ACTIVE ESCROW</span>
            <span className="text-[#FF9900]">PROTECTED</span>
          </div>
          <div className="text-sm font-extrabold text-[#FF9900] mt-0.5">{fmtUgx(treasury.escrowUsd)}</div>
          <div className="text-[11px] text-gray-400 font-bold">{fmtUsd(treasury.escrowUsd)} USD</div>
        </div>

        <div className="p-2.5 border-r border-b lg:border-b-0 border-[#1E2530]">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>SETTLED PAYOUTS</span>
            <span className="text-[#00E676]">100% RECON</span>
          </div>
          <div className="text-sm font-extrabold text-[#00E676] mt-0.5">
            {fmtUgx(treasury.settledPayoutsUsd)}
          </div>
          <div className="text-[11px] text-gray-400 font-bold">
            {fmtUsd(treasury.settledPayoutsUsd)} USD
          </div>
        </div>

        <div className="p-2.5 border-r border-b lg:border-b-0 border-[#1E2530]">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>ACTIVE HANDLE REACH</span>
            <span className="text-[#81D8D0]">
              {activeHandlesCount} / {totalHandlesCount} LIVE
            </span>
          </div>
          <div className="text-sm font-extrabold text-white mt-0.5">
            {totalFollowersK.toFixed(1)}K FOLLOWERS
          </div>
          <div className="text-[11px] text-[#00E676] font-bold">+14.2% WoW GROWTH</div>
        </div>

        <div className="p-2.5 border-r border-[#1E2530]">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>BLENDED CPM / ROAS</span>
            <span className="text-[#0ABAB5]">2026 BENCH</span>
          </div>
          <div className="text-sm font-extrabold text-[#81D8D0] mt-0.5">{fmtUsd(blendedCpm)} / 1K</div>
          <div className="text-[11px] text-[#FF9900] font-bold">AVG ROAS: 4.92x</div>
        </div>

        <div className="p-2.5">
          <div className="flex justify-between text-[10px] text-gray-400">
            <span>COMPLIANCE &amp; QA GATE</span>
            <span className="text-[#FF9900]">{govStageLabel}</span>
          </div>
          <div
            className={`text-sm font-extrabold mt-0.5 ${
              qaPass ? 'text-[#00E676]' : 'text-[#FF9900]'
            }`}
          >
            {qaPass ? 'PRE-FLIGHT PASS' : 'REVIEW QA FLAGS'}
          </div>
          <div className="text-[11px] text-gray-400 font-bold">KLA DISPATCH READY</div>
        </div>
      </section>
    </>
  );
});
