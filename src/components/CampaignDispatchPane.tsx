import React, { memo } from 'react';
import { fmtUgx, fmtUsd } from '../data/terminalDefaults';

interface CampaignDispatchPaneProps {
  objective: string;
  region: string;
  headline: string;
  copy: string;
  url: string;
  baseBudgetUsd: number;
  allocationMode: 'per_platform' | 'split';
  flightDays: number;
  dailyBurnUsd: number;
  totalReach: number;
  totalCommitmentUsd: number;
  isGovLocked: boolean;
  lockdownMode: boolean;
  onChangeObjective: (val: string) => void;
  onChangeRegion: (val: string) => void;
  onChangeHeadline: (val: string) => void;
  onChangeCopy: (val: string) => void;
  onChangeUrl: (val: string) => void;
  onChangeBudget: (val: number) => void;
  onChangeAllocationMode: (mode: 'per_platform' | 'split') => void;
  onStepDuration: (delta: number) => void;
  onExecuteDispatch: () => void;
  onAllocateEscrow: () => void;
}

export const CampaignDispatchPane: React.FC<CampaignDispatchPaneProps> = memo(({
  objective,
  region,
  headline,
  copy,
  url,
  baseBudgetUsd,
  allocationMode,
  flightDays,
  dailyBurnUsd,
  totalReach,
  totalCommitmentUsd,
  isGovLocked,
  lockdownMode,
  onChangeObjective,
  onChangeRegion,
  onChangeHeadline,
  onChangeCopy,
  onChangeUrl,
  onChangeBudget,
  onChangeAllocationMode,
  onStepDuration,
  onExecuteDispatch,
  onAllocateEscrow,
}) => {
  return (
    <div className="lg:col-span-4 flex flex-col gap-2">
      {/* Panel 3: Campaign Execution & Dispatch Ticket */}
      <section id="pane-dispatch" className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key">3</span>
            <span className="font-extrabold text-[#FF9900] tracking-wider">
              CAMPAIGN EXECUTION &amp; DISPATCH TICKET
            </span>
          </div>
          <span
            className={`text-[10px] font-extrabold ${
              lockdownMode
                ? 'text-[#FF3B30]'
                : isGovLocked
                  ? 'text-[#FF9900]'
                  : 'text-[#00E676]'
            }`}
          >
            {lockdownMode
              ? 'PERIMETER FROZEN'
              : isGovLocked
                ? 'LOCKED (APPROVED)'
                : 'UNLOCKED'}
          </span>
        </div>

        <div className="p-2.5 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] text-gray-400 mb-0.5">
                CAMPAIGN OBJECTIVE
              </label>
              <select
                id="term-objective"
                value={objective}
                onChange={(e) => onChangeObjective(e.target.value)}
                className="w-full bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-white font-bold focus:outline-none focus:border-[#FF9900]"
              >
                <option value="Website Traffic & Clicks">TRAFFIC &amp; CLICKS</option>
                <option value="Sales & Direct Conversions">SALES &amp; CONVERSIONS</option>
                <option value="Brand Awareness & Reach">AWARENESS &amp; REACH</option>
                <option value="Lead Generation Form">LEAD GENERATION</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] text-gray-400 mb-0.5">
                TARGET REGION
              </label>
              <input
                id="term-region"
                type="text"
                value={region}
                onChange={(e) => onChangeRegion(e.target.value)}
                className="w-full bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-[#81D8D0] font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 mb-0.5">
              CAMPAIGN HEADLINE (MAX 65 CHARS ABOVE FOLD)
            </label>
            <input
              id="term-headline"
              type="text"
              value={headline}
              onChange={(e) => onChangeHeadline(e.target.value)}
              className="w-full bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-white font-bold focus:outline-none focus:border-[#0ABAB5]"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-gray-400 mb-0.5">
              <span>PRIMARY AD COPY</span>
              <span className="text-[#0ABAB5]">{copy.length} / 280</span>
            </div>
            <textarea
              id="term-copy"
              rows={2}
              maxLength={280}
              value={copy}
              onChange={(e) => onChangeCopy(e.target.value)}
              className="w-full bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-gray-200 focus:outline-none focus:border-[#0ABAB5]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-gray-400 mb-0.5">
              DESTINATION URL &amp; ATTRIBUTION UTM
            </label>
            <input
              id="term-url"
              type="text"
              value={url}
              onChange={(e) => onChangeUrl(e.target.value)}
              className="w-full bg-black border border-[#2D3748] px-2 py-1 text-[11px] text-[#FF9900] font-bold focus:outline-none"
            />
          </div>

          {/* Capital Allocation Controls */}
          <div className="p-2 bg-[#0D1218] border border-[#1F2937] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-400">
                DAILY BASE BUDGET (USD / UGX)
              </span>
              <span className="text-xs font-extrabold text-[#FF9900]">
                {fmtUsd(baseBudgetUsd)} / {fmtUgx(baseBudgetUsd)}
              </span>
            </div>
            <input
              id="term-budget-slider"
              type="range"
              min={5}
              max={300}
              step={5}
              value={baseBudgetUsd}
              onChange={(e) => onChangeBudget(parseFloat(e.target.value))}
              className="w-full accent-[#FF9900] cursor-pointer"
            />

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onChangeAllocationMode('per_platform')}
                className={`py-1 px-2 text-[10px] ${
                  allocationMode === 'per_platform'
                    ? 'bg-[#FF9900] text-black font-extrabold'
                    : 'bg-[#141A22] text-gray-300 border border-[#2D3748] font-bold'
                }`}
              >
                BASE PER PLATFORM
              </button>
              <button
                type="button"
                onClick={() => onChangeAllocationMode('split')}
                className={`py-1 px-2 text-[10px] ${
                  allocationMode === 'split'
                    ? 'bg-[#FF9900] text-black font-extrabold'
                    : 'bg-[#141A22] text-gray-300 border border-[#2D3748] font-bold'
                }`}
              >
                SPLIT ACROSS SELECTED
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-gray-400">FLIGHT DURATION</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onStepDuration(-1)}
                  className="px-2 py-0.5 bg-[#1A222D] hover:bg-[#2D3748] text-white font-bold"
                >
                  -
                </button>
                <span className="text-xs font-extrabold text-[#81D8D0] w-16 text-center">
                  {flightDays} DAY{flightDays > 1 ? 'S' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => onStepDuration(1)}
                  className="px-2 py-0.5 bg-[#1A222D] hover:bg-[#2D3748] text-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Itemized Order Ledger Summary */}
          <div className="border border-[#1E2530] bg-[#050709] p-2 space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">DAILY COMBINED BURN:</span>
              <span className="font-extrabold text-white">
                {fmtUsd(dailyBurnUsd)} ({fmtUgx(dailyBurnUsd)})
              </span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-400">PROJECTED IMPRESSIONS:</span>
              <span className="font-extrabold text-[#0ABAB5]">
                {totalReach.toLocaleString()} REACH
              </span>
            </div>
            <div className="flex justify-between text-xs pt-1 border-t border-[#1E2530]">
              <span className="text-[#FF9900] font-extrabold">
                TOTAL CAMPAIGN COMMITMENT:
              </span>
              <span className="font-extrabold text-[#00E676]">
                {fmtUsd(totalCommitmentUsd)} ({fmtUgx(totalCommitmentUsd)})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={lockdownMode}
              onClick={onExecuteDispatch}
              className={`py-2 px-3 font-extrabold text-xs tracking-wider ${
                lockdownMode
                  ? 'bg-[#2D3748] text-gray-500 cursor-not-allowed'
                  : 'bg-[#00E676] hover:bg-[#00C853] text-black'
              }`}
            >
              EXECUTE DISPATCH
            </button>
            <button
              type="button"
              disabled={lockdownMode}
              onClick={onAllocateEscrow}
              className={`py-2 px-3 font-extrabold text-xs tracking-wider ${
                lockdownMode
                  ? 'bg-[#2D3748] text-gray-500 cursor-not-allowed'
                  : 'bg-[#996515] hover:bg-[#B3781B] text-white'
              }`}
            >
              LOCK IN ESCROW
            </button>
          </div>
        </div>
      </section>

      {/* Panel 4: Verified Footwear & Retail ROAS Benchmark Feed */}
      <section className="bb-grid-cell flex flex-col">
        <div className="bb-header-bar px-2.5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bb-key-tiffany">4</span>
            <span className="font-extrabold text-[#0ABAB5] tracking-wider">
              VERIFIED CASE TELEMETRY · SHOE &amp; RETAIL ROAS
            </span>
          </div>
          <span className="text-[10px] text-[#00E676] font-bold">AUDITED</span>
        </div>
        <div className="p-2.5 space-y-2 text-[11px]">
          <div className="p-2 bg-[#0D1218] border border-[#1E2530] flex items-center justify-between">
            <div>
              <div className="font-extrabold text-white">
                SHOE-CAM-204 · @nakaserokicks
              </div>
              <div className="text-gray-400 text-[10px]">
                Meta · IG · TikTok | Spend: UGX 925,000 ($250)
              </div>
            </div>
            <div className="text-right">
              <div className="text-[#00E676] font-extrabold">ROAS 4.80x</div>
              <div className="text-[#81D8D0] text-[10px]">340 PAIRS SOLD</div>
            </div>
          </div>
          <div className="p-2 bg-[#0D1218] border border-[#1E2530] flex items-center justify-between">
            <div>
              <div className="font-extrabold text-white">
                SHOE-CAM-319 · @kolololeather
              </div>
              <div className="text-gray-400 text-[10px]">
                Instagram · Facebook | Spend: UGX 666,000 ($180)
              </div>
            </div>
            <div className="text-right">
              <div className="text-[#00E676] font-extrabold">ROAS 5.20x</div>
              <div className="text-[#81D8D0] text-[10px]">265 PAIRS SOLD</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
});
