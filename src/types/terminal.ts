export type PlatformId =
  | 'meta'
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'linkedin'
  | 'x'
  | 'snapchat';

export interface AdNetwork {
  id: PlatformId;
  ticker: string;
  name: string;
  cpm: number;
  cpc: number;
  mult: number;
  chg: number;
  active: boolean;
}

export interface HandleNode {
  id: string;
  handle: string;
  platform: PlatformId;
  followersK: number;
  active: boolean;
  health: 'ONLINE' | 'THROTTLED' | 'QUARANTINED';
}

export interface SettlementTx {
  ref: string;
  node: string;
  method: string;
  usd: number;
  status: 'SETTLED' | 'IN FLIGHT' | 'FROZEN';
  timestamp: string;
}

export interface TreasuryState {
  walletUsd: number;
  escrowUsd: number;
  settledPayoutsUsd: number;
}

export type DefconLevel = 'DEFCON-5' | 'DEFCON-3' | 'DEFCON-2' | 'DEFCON-1';

export type SessionThreatStatus = 'CLEAN' | 'WATCH' | 'BLOCKED' | 'ISOLATED';

export interface SessionTraceEvent {
  time: string;
  type: 'ROUTE' | 'CLICK' | 'INPUT' | 'SCROLL' | 'API' | 'SECURITY' | 'DOM';
  detail: string;
  latencyMs?: number;
}

export interface VisitorSession {
  id: string;
  ip: string;
  geo: string;
  device: string;
  browser: string;
  route: string;
  intent: string;
  scrollDepth: number;
  dwellSec: number;
  fps: number;
  threat: SessionThreatStatus;
  isLocal?: boolean;
  trace: SessionTraceEvent[];
}

export interface MicroPacket {
  id: string;
  ts: string;
  tag: 'CLICK' | 'INPUT' | 'DOM' | 'NET' | 'SCROLL' | 'PERF' | 'ERROR' | 'ALERT' | 'SHIELD' | 'TELEMETRY' | 'KEY';
  detail: string;
  level: 'normal' | 'warn' | 'crit';
  x?: number;
  y?: number;
}

export interface AuditEntry {
  id: string;
  ts: string;
  msg: string;
  tone: 'info' | 'warn' | 'ok' | 'crit';
}

export interface EndpointProbe {
  id: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'WS';
  status: number;
  latencyMs: number;
  p95Ms: number;
  rps: number;
  errorRate: number;
  payloadKb: number;
  history: number[];
  health: 'NOMINAL' | 'DEGRADED' | 'CRITICAL';
}

export interface WatchdogRule {
  id: string;
  name: string;
  metric: 'CPM_CEILING' | 'LATENCY_MS' | 'RAGE_CLICKS' | 'BOT_RPS' | 'CONSOLE_ERR' | 'WALLET_DRAIN';
  operator: '>' | '>=' | '==';
  threshold: number;
  severity: 'DEFCON-1' | 'DEFCON-2' | 'DEFCON-3';
  autoAction: 'LOCK_ESCROW' | 'RATE_LIMIT' | 'CAP_BID' | 'ALERT_ONLY' | 'QUARANTINE_NODE';
  enabled: boolean;
  triggersCount: number;
  lastTriggered?: string;
}

export interface IncidentTicket {
  id: string;
  ts: string;
  title: string;
  severity: 'DEFCON-1' | 'DEFCON-2' | 'DEFCON-3';
  source: string;
  detail: string;
  autoActionTaken: string;
  status: 'ACTIVE' | 'NEUTRALIZED' | 'ACKNOWLEDGED';
  ruleId?: string;
}

export interface RadarBlip {
  id: string;
  angle: number;
  dist: number;
  hostile: boolean;
  label: string;
  sessionId?: string;
}

export interface HeatmapPoint {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  intensity: number;
  isRage?: boolean;
  ts: number;
}

export type PaymentRailStatus = 'ONLINE' | 'DEGRADED' | 'FROZEN';

export interface PaymentRail {
  id: string;
  name: string;
  currency: 'UGX' | 'USD';
  status: PaymentRailStatus;
  successRate: number;
  avgClearMs: number;
  dailyVolumeUsd: number;
  dailyLimitUsd: number;
  pendingCount: number;
  webhookOk: boolean;
}

export interface SupervisedPayment {
  ref: string;
  ts: string;
  payer: string;
  rail: string;
  type: 'TOPUP' | 'CAMPAIGN_SPEND' | 'ESCROW_LOCK' | 'CREATOR_PAYOUT' | 'REFUND';
  usd: number;
  riskScore: number; // 0..100
  flagReason?: string;
  status: 'VERIFIED' | 'IN_FLIGHT' | 'HELD_REVIEW' | 'FROZEN' | 'FLAGGED_FRAUD';
}

export interface PaymentLookout {
  id: string;
  name: string;
  description: string;
  armed: boolean;
  status: 'CLEAR' | 'ALERTING';
  hits: number;
  lastCheck: string;
}

export interface SocialAccountSupervision {
  id: string;
  handle: string;
  platform: PlatformId;
  followersK: number;
  active: boolean;
  health: 'ONLINE' | 'THROTTLED' | 'QUARANTINED';
  tokenExpiresHrs: number;
  twoFactorLocked: boolean;
  policyStrikes: number; // 0..3
  shadowbanRiskPct: number; // 0..100
  audienceAuthenticityPct: number; // 0..100
  rejectionRatePct: number;
  dailySpendCapUsd: number;
  dailySpentUsd: number;
  reachDeltaPct: number;
  billingLinked: boolean;
  lastAuditTs: string;
}

export interface SocialLookout {
  id: string;
  name: string;
  scope: string;
  armed: boolean;
  status: 'CLEAR' | 'TRIGGERED';
  hits: number;
}

export interface SocialMentionIntercept {
  id: string;
  ts: string;
  platform: PlatformId;
  author: string;
  targetHandle: string;
  snippet: string;
  category: 'IMPERSONATOR_SCAM' | 'HIGH_INTENT_LEAD' | 'COMPLAINT' | 'SPAM_BOT';
  resolved: boolean;
}

