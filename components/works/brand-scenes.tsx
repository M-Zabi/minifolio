"use client";

import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import {
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  ScaleIcon,
  SparklesIcon,
  TrendingUpIcon,
  UploadIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/reveal";
import { ACCENT, Bar, Browser, Float, ON_ACCENT, type SceneProps } from "@/components/works/cover-parts";
import { cn, round2 } from "@/lib/utils";

/* Covers drawn after real products, in their own colours. Sized in container units like the rest. */

const CARD = "rounded-[0.8cqw] bg-card ring-1 ring-foreground/10";
const FLOATING = "shadow-[0_1.6cqw_4cqw_-1.6cqw_oklch(0_0_0/0.45)]";

/* ---------------------------------------------------------------------------
 * SmartLedger.AI: the dashboard an accountant opens in the morning
 * ------------------------------------------------------------------------- */

const NAVY = "bg-[#19275f]";
/** Navy ink for charts; lifted in the dark, where the brand navy would sink into the page. */
const NAVY_INK = "bg-[#19275f] dark:bg-[#8f9cdb]";

const LEDGER_NAV = [
  { label: "Dashboard", Icon: LayoutDashboardIcon },
  { label: "SmartAuditor", Icon: SparklesIcon },
  { group: "Sales" },
  { label: "Sales invoices", Icon: FileTextIcon },
  { label: "Clients", Icon: UsersIcon },
  { group: "Bulk uploads" },
  { label: "SmartUploads", Icon: UploadIcon },
  { label: "SmartReconciliation", Icon: ScaleIcon },
  { group: "Reports" },
  { label: "Profit / Loss", Icon: TrendingUpIcon },
  { label: "Balance sheet", Icon: WalletIcon },
];

/** Income and expenses by month, April to March, in thousands. */
const LEDGER_MONTHS = [
  [15, 8],
  [6, 9],
  [10, 17],
  [4, 6],
  [15, 13],
  [6, 8],
  [7, 12],
  [13, 7],
  [11, 9],
  [10, 17],
  [5, 3],
  [15, 9],
];

const LEDGER_EXPENSES = [
  { label: "Salaries & wages", share: 30, color: "#5b82e8" },
  { label: "Other", share: 30, color: "#62b184" },
  { label: "Renewal", share: 21, color: "#f08139" },
  { label: "Software", share: 11, color: "#e8493b" },
  { label: "Marketing", share: 8, color: "#8465e6" },
];

function Donut({ seen }: { seen: boolean }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 40 40" className="size-[9.6cqw] shrink-0 -rotate-90">
      {LEDGER_EXPENSES.map(({ label, share, color }, i) => {
        const before = LEDGER_EXPENSES.slice(0, i).reduce((sum, e) => sum + e.share, 0);
        const length = (share / 100) * c;
        return (
          <motion.circle
            key={label}
            cx={20}
            cy={20}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeDasharray={`${length} ${c - length}`}
            strokeDashoffset={-(before / 100) * c}
            initial={{ opacity: 0 }}
            animate={{ opacity: seen ? 1 : 0 }}
            transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
          />
        );
      })}
    </svg>
  );
}

function Gauge({ seen }: { seen: boolean }) {
  return (
    <span className="relative flex flex-col items-center">
      <svg viewBox="0 0 100 54" className="w-full text-foreground">
        <path d="M9 50A41 41 0 0 1 91 50" fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={13} />
        <motion.path
          d="M9 50A41 41 0 0 1 91 50"
          fill="none"
          stroke="#3b9c6d"
          strokeWidth={13}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: seen ? 0.85 : 0 }}
          transition={{ duration: 1.5, ease: EASE_OUT_EXPO, delay: 0.3 }}
        />
      </svg>
      <span className="absolute inset-x-0 bottom-0 flex flex-col items-center leading-[1.1] font-semibold text-[#3b9c6d]">
        <span className="text-[1.9cqw] numerals">85</span>
        <span className="text-[1cqw]">Good</span>
      </span>
    </span>
  );
}

/** Twelve months of cash, in thousands: the shape in the product's own demo. */
const LEDGER_CASH = [18, 12, 16, 14, 5.5, 6.5, 17, 14, 3, 2, 6.5, 5.5];

function CashFlow({ seen }: { seen: boolean }) {
  const points = LEDGER_CASH.map((amount, i) => [2 + (i * 96) / 11, 30 - amount * 1.45] as const);
  return (
    <svg viewBox="0 0 100 32" className="w-full overflow-visible text-foreground">
      {[1, 8.25, 15.5, 22.75, 30].map((y) => (
        <path key={y} d={`M0 ${y}H100`} stroke="currentColor" strokeOpacity={0.1} strokeWidth={0.2} />
      ))}
      <motion.path
        d={`M${points.map((p) => p.join(" ")).join("L")}`}
        fill="none"
        className="stroke-[#19275f] dark:stroke-[#8f9cdb]"
        strokeWidth={0.7}
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: seen ? 1 : 0 }}
        transition={{ duration: 1.8, ease: EASE_OUT_EXPO, delay: 0.5 }}
      />
      {points.map(([x, y], i) => (
        <motion.circle key={x} cx={x} cy={y} r={1} fill="var(--accent)" initial={{ opacity: 0 }} animate={{ opacity: seen ? 1 : 0 }} transition={{ duration: 0.3, delay: 0.6 + i * 0.06 }} />
      ))}
    </svg>
  );
}

export function LedgerScene({ work, live, seen, mark }: SceneProps) {
  const { heading, metric } = work.screen;
  const figures = [
    { label: heading, value: metric, up: true },
    { label: "Total receivables", value: "₹5,000.00", up: false },
    { label: "Total payables", value: "₹6,530.00", up: true },
    { label: "Net profit margin", value: "16%", up: true },
  ];
  return (
    <>
      <Float live={live} className={cn("absolute right-[5%] left-[5%] h-full", mark ? "top-[9%]" : "top-[16%]")}>
        <div className="grid h-full grid-cols-[15.5cqw_minmax(0,1fr)] overflow-hidden rounded-[1.4cqw] bg-background shadow-[0_2.4cqw_6cqw_-2.5cqw_oklch(0.2_0.08_270/0.6)] ring-1 ring-foreground/10">
          <div className={cn("flex flex-col gap-[0.5cqw] px-[0.9cqw] pt-[1.3cqw] text-[1.05cqw] text-[oklch(0.95_0.01_270)]", NAVY)}>
            <span className="mb-[0.7cqw] flex items-center gap-[0.7cqw] px-[0.4cqw] text-[1.25cqw] font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element -- a 1 KB vector, drawn at the size of a letter */}
              <img src="/brands/smartledger-ai-mark.svg" alt="" className="-my-[0.4cqw] size-[2.5cqw]" draggable={false} />
              {work.title}
            </span>
            {LEDGER_NAV.map((item) =>
              item.Icon ? (
                <span
                  key={item.label}
                  className={cn("flex items-center gap-[0.8cqw] rounded-[0.35cqw] px-[0.8cqw] py-[0.55cqw] whitespace-nowrap", item.label === "Dashboard" && "bg-[#ee7f38] font-medium text-white")}
                >
                  <item.Icon className="size-[1.2cqw] shrink-0 opacity-85" strokeWidth={2} />
                  {item.label}
                </span>
              ) : (
                <span key={item.group} className="px-[0.8cqw] pt-[0.5cqw] text-[0.75cqw] tracking-[0.08em] uppercase opacity-55">
                  {item.group}
                </span>
              )
            )}
          </div>

          <div className="flex flex-col gap-[1.2cqw] p-[1.6cqw]">
            <div className="flex items-baseline gap-[2cqw] border-b border-foreground/10 text-[1.05cqw] text-muted-foreground">
              <span className="text-[1.5cqw] font-semibold text-foreground">Dashboard</span>
              {["Overview", "Profitability", "Liquidity", "Efficiency"].map((tab, i) => (
                <span key={tab} className={cn("border-b-[0.2cqw] border-transparent pb-[0.7cqw]", i === 0 && "border-[#19275f] font-medium text-foreground dark:border-[#8f9cdb]")}>
                  {tab}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_14cqw] gap-[1cqw]">
              <div className="grid grid-cols-4 gap-[1cqw]">
                {figures.map(({ label, value, up }, i) => (
                  <motion.span
                    key={label}
                    className={cn("flex flex-col gap-[0.5cqw] px-[1.1cqw] py-[1.1cqw]", CARD)}
                    initial={{ opacity: 0, y: "12%" }}
                    animate={{ opacity: seen ? 1 : 0, y: seen ? "0%" : "12%" }}
                    transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.15 + i * 0.07 }}
                  >
                    <span className="truncate text-[0.9cqw] text-muted-foreground">{label}</span>
                    <span className="text-[1.65cqw] leading-none font-semibold tracking-tight text-[#19275f] numerals dark:text-foreground">{value}</span>
                    <span className={cn("text-[0.8cqw]", up ? "text-[#2f8f62]" : "text-[#d8453a]")}>{up ? "↑" : "↓"} vs last month</span>
                  </motion.span>
                ))}
                <div className={cn("col-span-4 grid grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-[1cqw]")}>
                  <div className={cn("flex flex-col gap-[1cqw] p-[1.2cqw]", CARD)}>
                    <span className="flex items-center justify-between text-[0.85cqw] text-muted-foreground">
                      <span className="text-[1.1cqw] font-semibold text-foreground">Income vs expenses</span>
                      <span className="flex items-center gap-[0.5cqw]">
                        <i className={cn("size-[0.8cqw] rounded-[0.15cqw]", NAVY_INK)} /> Income
                        <i className={cn("ml-[0.5cqw] size-[0.8cqw] rounded-[0.15cqw]", ACCENT)} /> Expenses
                      </span>
                    </span>
                    <span className="relative flex h-[11.6cqw] items-end justify-between border-b border-foreground/15 bg-[repeating-linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_8%,transparent)_0_1px,transparent_1px_25%)]">
                      {LEDGER_MONTHS.map((month, m) => (
                        <span key={m} className="flex h-full items-end gap-[0.15cqw]">
                          {month.map((amount, i) => (
                            <motion.span
                              key={i}
                              className={cn("w-[0.75cqw] origin-bottom rounded-t-[0.15cqw]", i === 0 ? NAVY_INK : ACCENT)}
                              style={{ height: `${amount * 5}%` }}
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: seen ? 1 : 0 }}
                              transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay: 0.3 + m * 0.035 + i * 0.05 }}
                            />
                          ))}
                        </span>
                      ))}
                    </span>
                  </div>
                  <div className={cn("flex flex-col gap-[1cqw] p-[1.2cqw]", CARD)}>
                    <span className="text-[1.1cqw] font-semibold">Top expenses</span>
                    <span className="flex flex-1 items-center gap-[1.2cqw]">
                      <Donut seen={seen} />
                      <span className="flex min-w-0 flex-col gap-[0.7cqw] text-[0.8cqw] text-muted-foreground">
                        {LEDGER_EXPENSES.map(({ label, color }) => (
                          <span key={label} className="flex items-center gap-[0.5cqw]">
                            <i className="h-[0.6cqw] w-[1.1cqw] shrink-0 rounded-[0.15cqw]" style={{ background: color }} />
                            <span className="truncate">{label}</span>
                          </span>
                        ))}
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-[1cqw]">
                <div className={cn("flex flex-col gap-[0.9cqw] p-[1.2cqw]", CARD)}>
                  <span className="text-[1.1cqw] font-semibold">Company health</span>
                  <Gauge seen={seen} />
                </div>
                {[
                  { label: "All receivables", share: 30 },
                  { label: "All payables", share: 74 },
                ].map(({ label, share }, i) => (
                  <div key={label} className={cn("flex flex-col gap-[0.9cqw] p-[1.2cqw]", CARD)}>
                    <span className="text-[1.1cqw] font-semibold">{label}</span>
                    <motion.span
                      className={cn("h-[1.3cqw] origin-left overflow-hidden", ACCENT)}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: seen ? 1 : 0 }}
                      transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.5 + i * 0.1 }}
                    >
                      <span className={cn("block h-full", NAVY_INK)} style={{ width: `${share}%` }} />
                    </motion.span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-[1cqw]">
              <div className={cn("flex flex-col gap-[1cqw] p-[1.2cqw]", CARD)}>
                <span className="text-[1.1cqw] font-semibold">Cash flow</span>
                <span className="flex gap-[2.4cqw] text-[0.85cqw] text-muted-foreground">
                  {[
                    { label: "Incoming", value: "₹58,130.00" },
                    { label: "Outgoing", value: "₹25,130.00" },
                  ].map(({ label, value }) => (
                    <span key={label} className="flex flex-col gap-[0.2cqw]">
                      {label}
                      <span className="text-[1.4cqw] font-semibold text-foreground numerals">{value}</span>
                    </span>
                  ))}
                </span>
                <CashFlow seen={seen} />
              </div>
              <div className={cn("flex flex-col p-[1.2cqw]", CARD)}>
                <span className="pb-[0.8cqw] text-[1.1cqw] font-semibold">Projects</span>
                {[58, 72, 49, 64, 55].map((name, i) => (
                  <span key={name} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_minmax(0,0.8fr)] items-center gap-[1.4cqw] border-t border-foreground/8 py-[0.95cqw]">
                    <Bar w={`${name}%`} className="h-[0.8cqw] bg-foreground/25" />
                    <Bar w={`${82 - i * 6}%`} className="h-[0.8cqw]" />
                    <span className="rounded-[0.3cqw] bg-[#2f8f62]/15 px-[0.7cqw] py-[0.2cqw] text-[0.75cqw] font-semibold text-[#2a7f57] dark:text-[#5cc795]">ACTIVE</span>
                    <Bar w="100%" className={cn("h-[0.8cqw]", i === 2 ? "bg-[#d8453a]/55" : "bg-[#2f8f62]/45")} />
                  </span>
                ))}
              </div>
            </div>
            {/* Below the fold on most covers; fills the tall ones. */}
            <div className="grid grid-cols-3 gap-[1cqw]">
              {[
                { label: "Cash account", value: "₹78,130.00" },
                { label: "Current account", value: "₹25,450.00" },
                { label: "Savings account", value: "₹1,20,000.00" },
              ].map(({ label, value }) => (
                <span key={label} className={cn("flex flex-col gap-[0.6cqw] p-[1.2cqw]", CARD)}>
                  <span className="text-[0.9cqw] text-muted-foreground">{label}</span>
                  <span className="text-[1.65cqw] leading-none font-semibold tracking-tight text-[#19275f] numerals dark:text-foreground">{value}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </Float>
      <Float live={live} delay={1} className="absolute top-[74%] right-[2.5%]">
        <div className={cn("flex items-center gap-[1.2cqw] rounded-[0.9cqw] py-[1.1cqw] pr-[2.2cqw] pl-[1.1cqw] text-white ring-1 ring-white/20", NAVY, FLOATING)}>
          <span className="grid size-[3.4cqw] place-items-center rounded-[0.6cqw] bg-white/12">
            <BellIcon className="size-[1.7cqw]" />
          </span>
          <span className="flex flex-col gap-[0.2cqw]">
            <span className="text-[1cqw] text-white/75">AI insights</span>
            <span className="text-[1.35cqw] font-semibold">12 new insights</span>
          </span>
        </div>
      </Float>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * mindswarms: someone answering on their phone, and the study it lands in
 * ------------------------------------------------------------------------- */

type Look = {
  skin: string;
  hair: string;
  top: string;
  wall: string;
  style: "short" | "long" | "curly" | "bun" | "scarf" | "beard";
  glasses?: boolean;
};

/** Hair that sits behind the head, then hair that falls over it. */
const HAIR: Record<Look["style"], { back?: ReactNode; front?: ReactNode }> = {
  short: { front: <path d="M39.5 76C36 52 49 45 61 45.5C76 46 84 55 80.5 76C79 68 77 64 74 60.5C64 64 52 62.5 46 60C42 64 41 69 39.5 76Z" /> },
  long: {
    back: <path d="M35 122C30 92 33 46 60 45C87 46 90 92 85 122C76 127 44 127 35 122Z" />,
    front: <path d="M38.5 80C37 56 48 46.5 61 46.5C74 46.5 83 56 81.5 80C78 70 70 63 62 58.5C56 67 45 71 38.5 80Z" />,
  },
  curly: {
    back: (
      <>
        {[
          [41, 62, 10],
          [47, 52, 10.5],
          [60, 47.5, 11.5],
          [73, 52, 10.5],
          [79, 62, 10],
          [37.5, 74, 8],
          [82.5, 74, 8],
        ].map(([cx, cy, r]) => (
          <circle key={cx} cx={cx} cy={cy} r={r} />
        ))}
      </>
    ),
    front: <path d="M39.5 74C38 54 48 47 60 47C72 47 82 54 80.5 74C76 64 68 61 60 61C52 61 44 64 39.5 74Z" />,
  },
  bun: {
    back: <circle cx="60" cy="41" r="9.5" />,
    front: <path d="M39.5 78C37 56 48 47.5 60 47.5C72 47.5 83 56 80.5 78C79 67 72 59 60 58C48 59 41 67 39.5 78Z" />,
  },
  scarf: { back: <path d="M33 124C29 88 33 44 60 43.5C87 44 91 88 87 124C76 132 44 132 33 124Z" /> },
  beard: {
    front: (
      <>
        <path d="M39.5 73C37 54 48 46.5 60 46.5C72 46.5 83 54 80.5 73C79 65 76 60 72 57.5C64 59.5 56 59.5 48 57.5C44 60 41 65 39.5 73Z" />
        <path d="M40.5 77C41 95 50 101.5 60 101.5C70 101.5 79 95 79.5 77C76 84.5 70 85 60 85C50 85 44 84.5 40.5 77Z" />
      </>
    ),
  },
};

/** A respondent on camera, head and shoulders. `close` frames them for a phone at arm's length rather than a clip. */
function Respondent({ look, talking, delay = 0, close = false, children }: { look: Look; talking: boolean; delay?: number; close?: boolean; children?: ReactNode }) {
  const { skin, hair, top, wall, style, glasses } = look;
  const shade = `color-mix(in oklab, #7a3416 26%, ${skin})`;
  return (
    <svg viewBox={close ? "0 4 120 160" : "-16 31 152 98"} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <rect x="-200" y="-200" width="520" height="560" fill={wall} />
      {children}
      <g fill={hair}>{HAIR[style].back}</g>
      <path d="M6 260C4 138 24 115 49 107.5C54 114 66 114 71 107.5C96 115 116 138 114 260Z" fill={top} />
      <path d="M50.5 92H69.5V107.5C66 115.5 54 115.5 50.5 107.5Z" fill={shade} />
      <motion.g animate={talking ? { rotate: [0, 1.6, -1, 0], y: [0, 0.6, 0, 0] } : { rotate: 0, y: 0 }} transition={talking ? { duration: 5.2, repeat: Infinity, ease: "easeInOut", delay } : { duration: 0.4 }} style={{ originX: "50%", originY: "90%" }}>
        {style !== "scarf" && style !== "long" && (
          <>
            <circle cx="40.5" cy="77" r="4" fill={shade} />
            <circle cx="79.5" cy="77" r="4" fill={shade} />
          </>
        )}
        <path d="M41 70C41 56 49 50 60 50C71 50 79 56 79 70C79 88 71 100 60 100C49 100 41 88 41 70Z" fill={skin} />
        {style === "scarf" && <path d="M38 80C37 56 47 49.5 60 49.5C73 49.5 83 56 82 80C79 64 72 57 60 57C48 57 41 64 38 80Z" fill={hair} />}
        <g fill={hair}>{HAIR[style].front}</g>
        <g fill="none" stroke="oklch(0.25 0.03 50)" strokeLinecap="round">
          <path d="M48.5 70.5Q52 68.5 55.5 70.2M64.5 70.2Q68 68.5 71.5 70.5" strokeWidth="1.5" opacity="0.65" />
          <path d="M60 76.5Q58.2 81.5 60.8 82.3" strokeWidth="1.2" opacity="0.4" />
        </g>
        <motion.g animate={talking ? { scaleY: [1, 1, 0.1, 1, 1] } : { scaleY: 1 }} transition={talking ? { duration: 4.1, times: [0, 0.46, 0.49, 0.52, 1], repeat: Infinity, delay } : { duration: 0.2 }} fill="oklch(0.22 0.03 50)">
          <ellipse cx="52" cy="76" rx="1.9" ry="2.2" />
          <ellipse cx="68" cy="76" rx="1.9" ry="2.2" />
        </motion.g>
        {glasses && (
          <g fill="none" stroke="oklch(0.25 0.03 50)" strokeWidth="1.3">
            <rect x="45" y="70.5" width="13" height="11" rx="5" />
            <rect x="62" y="70.5" width="13" height="11" rx="5" />
            <path d="M58 75Q60 73.5 62 75" />
          </g>
        )}
        <motion.path
          d="M54 89Q60 88 66 89Q65 94.5 60 94.5Q55 94.5 54 89Z"
          fill="oklch(0.38 0.09 22)"
          animate={talking ? { scaleY: [0.35, 1, 0.5, 0.9, 0.3, 0.8, 0.35] } : { scaleY: 0.45 }}
          transition={talking ? { duration: 1.7, repeat: Infinity, ease: "easeInOut", delay } : { duration: 0.3 }}
          style={{ originY: "0%" }}
        />
      </motion.g>
    </svg>
  );
}

const ON_CAMERA: Look = { skin: "#c98f68", hair: "#2a1c18", top: "#f2c14e", wall: "#b9cbd6", style: "bun" };
const STUDY: { look: Look; time: string }[] = [
  { look: { skin: "#f0c5a4", hair: "#a4512a", top: "#3f7f6b", wall: "#e9dcc6", style: "long" }, time: "0:54" },
  { look: { skin: "#7d4e35", hair: "#1d1512", top: "#e4e7ee", wall: "#8fb0a4", style: "beard" }, time: "0:48" },
  { look: { skin: "#dba77c", hair: "#34508f", top: "#34508f", wall: "#ecd2bd", style: "scarf" }, time: "0:57" },
  { look: { skin: "#92603f", hair: "#221614", top: "#d4573f", wall: "#cdd6e4", style: "curly" }, time: "0:39" },
  { look: { skin: "#eec09c", hair: "#c9ccd2", top: "#59617a", wall: "#b7bda6", style: "short", glasses: true }, time: "0:51" },
  { look: ON_CAMERA, time: "0:42" },
];

/** The kitchen behind the person on the phone: a window, a shelf, the good snacks. */
function Kitchen() {
  return (
    <>
      <rect x="-200" y="112" width="520" height="300" fill="#8ea5b3" />
      <rect x="-200" y="109" width="520" height="4" fill="#e8dfd1" />
      <rect x="20" y="4" width="34" height="46" rx="1.5" fill="#f7efe0" />
      <path d="M23 7H35.5V27H23ZM38.5 7H51V27H38.5ZM23 30H35.5V47H23ZM38.5 30H51V47H38.5Z" fill="#dff0f7" />
      <rect x="72" y="33" width="60" height="2.5" fill="#a9744a" />
      <rect x="75" y="20" width="8" height="13" rx="1.5" fill="#d4573f" />
      <rect x="85" y="23" width="7" height="10" rx="1.5" fill="#f5efe3" />
      <rect x="94" y="18" width="9" height="15" rx="1.5" fill="#355bda" />
      <rect x="75" y="23.5" width="8" height="3" fill="#f7efe0" />
      <path d="M72 -4H132V6H72Z" fill="#a9744a" />
    </>
  );
}

/** Speech as a row of bars. */
function Speech({ live, bars, className }: { live: boolean; bars: number; className?: string }) {
  return (
    <span className={cn("flex items-center gap-[0.28cqw]", className)}>
      {Array.from({ length: bars }, (_, i) => {
        const tall = round2(0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
        return (
          <motion.i
            key={i}
            className="h-full w-[0.3cqw] shrink-0 rounded-full bg-current"
            style={{ scaleY: tall }}
            animate={live ? { scaleY: [tall, Math.max(0.15, 1 - tall), tall] } : { scaleY: tall }}
            transition={live ? { duration: 1 + (i % 5) * 0.16, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
          />
        );
      })}
    </span>
  );
}

/** One answer in the study. */
function Clip({ answer, seen, live, order = 0, playing = false, className }: { answer: (typeof STUDY)[number]; seen: boolean; live: boolean; order?: number; playing?: boolean; className?: string }) {
  return (
    <motion.span
      className={cn("relative overflow-hidden", className)}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: seen ? 1 : 0, scale: seen ? 1 : 0.94 }}
      transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.2 + order * 0.07 }}
    >
      <Respondent look={answer.look} talking={live && playing} />
      {playing ? (
        <span className="absolute inset-x-[1.1cqw] bottom-[1.1cqw] flex items-center gap-[0.9cqw] rounded-full bg-black/55 px-[1cqw] py-[0.55cqw] text-[0.95cqw] text-white numerals">
          <PauseIcon className="size-[1.2cqw] fill-current" strokeWidth={0} />
          <span className="h-[0.35cqw] flex-1 overflow-hidden rounded-full bg-white/35">
            <motion.span className="block h-full origin-left bg-white" initial={{ scaleX: 0 }} animate={{ scaleX: seen ? 0.46 : 0 }} transition={{ duration: 1.4, ease: EASE_OUT_EXPO, delay: 0.5 }} />
          </span>
          {answer.time}
        </span>
      ) : (
        <span className="absolute bottom-[0.45cqw] left-[0.45cqw] flex items-center gap-[0.3cqw] rounded-full bg-black/55 px-[0.6cqw] py-[0.15cqw] text-[0.85cqw] text-white numerals">
          <PlayIcon className="size-[0.75cqw] fill-current" />
          {answer.time}
        </span>
      )}
    </motion.span>
  );
}

/** A participant filming an answer: the task, a progress bar, the timer and the record controls. */
function RecordingPhone({
  look,
  backdrop,
  steps,
  heading,
  prompt,
  metric,
  left,
  right,
  rightIcon,
  live,
  seen,
  className,
}: {
  look: Look;
  backdrop: ReactNode;
  /** How far through each step: 1 done, 0 not started. */
  steps: number[];
  heading: string;
  prompt: string;
  metric: string;
  left: string;
  right: string;
  rightIcon?: ReactNode;
  live: boolean;
  seen: boolean;
  className?: string;
}) {
  const ring = 2 * Math.PI * 20;
  return (
      <div className={cn("aspect-[9/19] rounded-[3.6cqw] bg-[oklch(0.17_0_0)] p-[0.6cqw] shadow-[0_2.4cqw_5cqw_-1.6cqw_oklch(0.2_0.1_265/0.6)]", className)}>
        <div className="relative flex h-full flex-col overflow-hidden rounded-[3.1cqw] px-[1.7cqw] pt-[1.3cqw] pb-[1.6cqw] text-white">
          <Respondent look={look} talking={live} delay={0.4} close>
            {backdrop}
          </Respondent>
          <span className="absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.2_0.06_265/0.82),oklch(0.2_0.06_265/0.5)_24%,transparent_38%,transparent_66%,oklch(0.15_0.04_265/0.75))]" />
          <div className="relative flex items-center justify-between text-[1.05cqw] font-medium numerals">
            <span>9:41</span>
            <span className="h-[1.4cqw] w-[6cqw] rounded-full bg-black" />
            <span className="h-[0.8cqw] w-[1.8cqw] rounded-[0.25cqw] bg-white/90" />
          </div>
          <div className="relative mt-[1.6cqw] flex gap-[0.5cqw]">
            {steps.map((done, i) => (
              <span key={i} className="h-[0.45cqw] flex-1 overflow-hidden rounded-full bg-white/30">
                <motion.span className="block h-full origin-left rounded-full bg-white" initial={{ scaleX: 0 }} animate={{ scaleX: seen ? done : 0 }} transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.2 }} />
              </span>
            ))}
          </div>
          <span className="relative mt-[1.1cqw] text-[1.05cqw] text-white/80">{heading}</span>
          <span className="relative mt-[0.3cqw] text-[1.75cqw] leading-[1.22] font-semibold tracking-tight text-balance">{prompt}</span>

          <div className="relative mt-auto flex flex-col items-center gap-[1.2cqw]">
            <span className="flex items-center gap-[0.7cqw] rounded-full bg-black/45 px-[1.2cqw] py-[0.45cqw] text-[1.2cqw] font-medium numerals">
              <motion.i className="size-[0.9cqw] rounded-full bg-[#ff4d4d]" animate={live ? { opacity: [1, 0.25, 1] } : { opacity: 1 }} transition={live ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }} />
              {metric}
            </span>
            <div className="flex w-full items-center justify-between text-[0.95cqw]">
              <span className="flex w-[5cqw] flex-col items-center gap-[0.5cqw]">
                <span className="grid size-[3cqw] place-items-center rounded-full bg-white/20">
                  <RotateCcwIcon className="size-[1.4cqw]" />
                </span>
                {left}
              </span>
              <span className="relative grid size-[6cqw] place-items-center">
                <svg viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="3.5" />
                  <motion.circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="white"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={ring}
                    initial={{ strokeDashoffset: ring }}
                    animate={{ strokeDashoffset: seen ? ring * 0.3 : ring }}
                    transition={{ duration: 1.6, ease: EASE_OUT_EXPO, delay: 0.5 }}
                  />
                </svg>
                <span className="size-[2cqw] rounded-[0.45cqw] bg-[#ff4d4d]" />
              </span>
              <span className="flex w-[5cqw] flex-col items-center gap-[0.5cqw]">
                <span className={cn("grid size-[3cqw] place-items-center rounded-full", ACCENT)}>
                  {rightIcon ?? <ArrowRightIcon className="size-[1.4cqw]" />}
                </span>
                {right}
              </span>
            </div>
          </div>
        </div>
      </div>
  );
}

export function SurveyScene({ work, live, seen, mark }: SceneProps) {
  const { heading, metric, items } = work.screen;
  return (
    <>
      <Float live={live} delay={0.8} className={cn("absolute right-[15%] left-[4.5%] h-full", mark ? "top-[calc(5%+6.6cqw)]" : "top-[16%]")}>
        <Browser title={work.title} className="h-full">
          <div className="flex flex-col gap-[1.3cqw] p-[1.8cqw] pr-[16cqw]">
            <span className="flex items-center justify-between">
              <span className="flex flex-col gap-[0.2cqw]">
                <span className="text-[1.7cqw] font-semibold tracking-tight">Inside the snack shelf</span>
                <span className="text-[1.05cqw] text-muted-foreground">{heading} · six answers in</span>
              </span>
              <span className={cn("rounded-full px-[1.5cqw] py-[0.65cqw] text-[1.05cqw] font-medium", ACCENT, ON_ACCENT)}>Make a reel</span>
            </span>
            <div className="grid grid-cols-5 gap-[1cqw]">
              <Clip answer={STUDY[0]} seen={seen} live={live} className="col-span-3 aspect-[16/8.8] rounded-[1.1cqw]" playing />
              <div className="col-span-2 flex flex-col justify-between rounded-[1.1cqw] p-[1.4cqw] ring-1 ring-foreground/10">
                <span className="text-[1cqw] text-muted-foreground">Transcript</span>
                <p className="text-[1.5cqw] leading-[1.5]">
                  “They live on the top shelf.{" "}
                  <span className="rounded-[0.3cqw] bg-[color-mix(in_oklch,var(--accent)_22%,transparent)] box-decoration-clone px-[0.3cqw]">If I need a chair, I really want it.</span>”
                </p>
                <Speech live={live} bars={30} className="h-[2.2cqw] justify-between text-[var(--accent)]" />
              </div>
              {STUDY.slice(1).map((answer, i) => (
                <Clip key={answer.time} answer={answer} seen={seen} live={live} order={i + 1} className="aspect-[4/3] rounded-[0.8cqw]" />
              ))}
            </div>
          </div>
        </Browser>
      </Float>

      <Float live={live} className={cn("absolute right-[5%] w-[22.5cqw]", mark ? "top-[7%]" : "top-[14%]")}>
        <RecordingPhone
          look={ON_CAMERA}
          backdrop={<Kitchen />}
          steps={[1, 0.55, 0, 0, 0]}
          heading={heading}
          prompt="Show us where the good snacks live."
          metric={metric}
          left={items[0]}
          right={items[1]}
          live={live}
          seen={seen}
          className="rotate-[3deg]"
        />
      </Float>
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Fabric: a video diary kept over days, on the weave of its own logo
 * ------------------------------------------------------------------------- */

/** Strip width and spacing, taken from the logo. */
const STRIP = 65.1;
const PITCH = 83.45;
const COLS = 9;
const ROWS = 8;
const at = (i: number) => i * PITCH + (PITCH - STRIP) / 2;

/** Strips slide in one after another, then settle over and under each other. */
function Weave({ seen, className }: { seen: boolean; className?: string }) {
  const id = useId().replace(/\W/g, "");
  const rows = Array.from({ length: ROWS }, (_, r) => r);
  const cols = Array.from({ length: COLS }, (_, c) => c);
  const width = COLS * PITCH;
  const height = ROWS * PITCH;
  const across = rows.map((r) => (
    <motion.rect
      key={r}
      x={0}
      y={at(r)}
      width={width}
      height={STRIP}
      className="fill-[#231f20] dark:fill-[#3b3638]"
      initial={{ x: r % 2 ? width : -width }}
      animate={{ x: seen ? 0 : r % 2 ? width : -width }}
      transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: r * 0.07 }}
    />
  ));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className}>
      <defs>
        <clipPath id={`over${id}`}>
          {rows.flatMap((r) => cols.filter((c) => (r + c) % 2 === 0).map((c) => <rect key={`${r}-${c}`} x={at(c) - 1.5} y={at(r)} width={STRIP + 3} height={STRIP} />))}
        </clipPath>
        {/* Each strip darkens a little where it dips under the next one. */}
        <linearGradient id={`dip${id}`}>
          <stop stopOpacity="0.34" />
          <stop offset="1" stopOpacity="0" />
        </linearGradient>
        <pattern id={`dips${id}`} width={PITCH * 2} height={PITCH * 2} patternUnits="userSpaceOnUse">
          {[0, 1].flatMap((r) =>
            [0, 1].map((c) => {
              const [x, y] = [at(c), at(r)];
              const gap = PITCH - STRIP;
              const half = gap / 2;
              return (r + c) % 2 === 0 ? (
                <g key={`${r}${c}`} fill={`url(#dip${id})`}>
                  <rect width={half} height={STRIP} transform={`translate(${x} ${y}) rotate(-90)`} />
                  <rect width={half} height={STRIP} transform={`translate(${x + STRIP} ${y + STRIP}) rotate(90)`} />
                </g>
              ) : (
                <g key={`${r}${c}`} fill={`url(#dip${id})`}>
                  <rect width={half} height={STRIP} transform={`translate(${x + STRIP} ${y})`} />
                  <rect width={half} height={STRIP} transform={`translate(${x} ${y + STRIP}) rotate(180)`} />
                </g>
              );
            })
          )}
        </pattern>
      </defs>
      {across}
      {cols.map((c) => (
        <motion.rect
          key={c}
          x={at(c)}
          y={0}
          width={STRIP}
          height={height}
          fill="#00aeef"
          initial={{ y: c % 2 ? height : -height }}
          animate={{ y: seen ? 0 : c % 2 ? height : -height }}
          transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.25 + c * 0.07 }}
        />
      ))}
      <g clipPath={`url(#over${id})`}>{across}</g>
      <motion.rect width={width} height={height} fill={`url(#dips${id})`} initial={{ opacity: 0 }} animate={{ opacity: seen ? 1 : 0 }} transition={{ duration: 0.8, delay: seen ? 1.1 : 0 }} />
    </svg>
  );
}

const DIARIST: Look = { skin: "#a8714e", hair: "#1e1714", top: "#00aeef", wall: "#e9dcc6", style: "short" };

/** Where the diary was filmed each day. Shapes sit in the same 120 × 160 space as a respondent. */
function Bedroom() {
  return (
    <>
      <rect x="-6" y="34" width="30" height="42" rx="1.5" fill="#f7efe0" />
      <path d="M-3 37H8V54H-3ZM11 37H21V54H11ZM-3 57H8V73H-3ZM11 57H21V73H11Z" fill="#dff0f7" />
      <rect x="101" y="58" width="3" height="60" fill="#a9744a" />
      <path d="M94 46H111L107 58H98Z" fill="#f2c14e" />
    </>
  );
}

function Commute() {
  return (
    <>
      <rect x="-20" y="36" width="44" height="32" rx="3" fill="#a9c7d9" />
      <rect x="94" y="36" width="44" height="32" rx="3" fill="#a9c7d9" />
      <rect x="-20" y="66" width="160" height="3" fill="#8b98a8" />
      <rect x="103" y="31" width="3" height="100" fill="#e0a526" />
    </>
  );
}

/** The days so far: two filmed, one being filmed now, one still to come. */
const DIARY: { day: number; title: string; look?: Look; backdrop?: ReactNode; time?: string }[] = [
  { day: 1, title: "Where the day starts", look: { ...DIARIST, wall: "#e9dcc6" }, backdrop: <Bedroom />, time: "1:12" },
  { day: 2, title: "The commute", look: { ...DIARIST, wall: "#cdd6e4" }, backdrop: <Commute />, time: "0:47" },
  { day: 3, title: "Your morning, start to finish", look: { ...DIARIST, wall: "#b9cbd6" }, backdrop: <Kitchen /> },
  { day: 4, title: "Lunch, wherever it happens" },
];
const DAYS = 7;
const TODAY = 3;
const progress = (i: number) => (i + 1 < TODAY ? 1 : i + 1 === TODAY ? 0.55 : 0);

export function WeaveScene({ work, live, seen }: SceneProps) {
  const { heading, metric, items } = work.screen;
  return (
    <>
      <Weave seen={seen} className="absolute -top-[16%] -right-[16%] w-[76cqw] rotate-[11deg]" />
      <Float live={live} className="absolute top-[18%] left-[5%] w-[42cqw]">
        <div className={cn("flex flex-col gap-[1.5cqw] rounded-[1.8cqw] bg-card p-[2.2cqw] ring-1 ring-foreground/10", FLOATING)}>
          <span className="flex items-baseline justify-between text-[1.1cqw] text-muted-foreground">
            Diary study
            <span className="numerals">{DAYS} days · 12 people</span>
          </span>
          <span className="text-[1.8cqw] leading-tight font-semibold tracking-tight">A week of mornings</span>
          <div aria-hidden className="flex gap-[0.5cqw]">
            {Array.from({ length: DAYS }, (_, i) => (
              <span key={i} className="h-[0.55cqw] flex-1 overflow-hidden rounded-full bg-foreground/10">
                <motion.span
                  className={cn("block h-full origin-left rounded-full", ACCENT)}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: seen ? progress(i) : 0 }}
                  transition={{ duration: 1, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.1 }}
                />
              </span>
            ))}
          </div>
          <ol className="flex flex-col">
            {DIARY.map((entry, i) => {
              const today = entry.day === TODAY;
              const later = entry.day > TODAY;
              return (
                <motion.li
                  key={entry.day}
                  className="flex items-center gap-[1.3cqw] border-t border-foreground/8 py-[1cqw]"
                  initial={{ opacity: 0, x: "-3%" }}
                  animate={{ opacity: seen ? 1 : 0, x: seen ? "0%" : "-3%" }}
                  transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.35 + i * 0.08 }}
                >
                  <span className={cn("relative aspect-[4/3] w-[6.6cqw] shrink-0 overflow-hidden rounded-[0.7cqw]", later && "bg-foreground/6 ring-1 ring-foreground/10 ring-inset")}>
                    {entry.look && (
                      <Respondent look={entry.look} talking={false}>
                        {entry.backdrop}
                      </Respondent>
                    )}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-[0.2cqw]">
                    <span className="text-[0.95cqw] text-muted-foreground numerals">Day {entry.day}</span>
                    <span className={cn("truncate text-[1.3cqw] font-medium", later && "text-muted-foreground")}>{entry.title}</span>
                  </span>
                  {today ? (
                    <span className="flex items-center gap-[0.5cqw] rounded-full bg-[#ff4d4d]/12 px-[0.9cqw] py-[0.3cqw] text-[1cqw] font-medium text-[#d9352f] dark:text-[#ff7a72]">
                      <motion.i
                        className="size-[0.7cqw] rounded-full bg-[#ff4d4d]"
                        animate={live ? { opacity: [1, 0.25, 1] } : { opacity: 1 }}
                        transition={live ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }}
                      />
                      Today
                    </span>
                  ) : later ? (
                    <span className="text-[1cqw] text-muted-foreground">Tomorrow</span>
                  ) : (
                    <span className="flex items-center gap-[0.6cqw] text-[1cqw] text-muted-foreground numerals">
                      {entry.time}
                      <span className={cn("grid size-[2cqw] place-items-center rounded-full", ACCENT, ON_ACCENT)}>
                        <CheckIcon className="size-[1.2cqw]" strokeWidth={3} />
                      </span>
                    </span>
                  )}
                </motion.li>
              );
            })}
          </ol>
        </div>
      </Float>
      <Float live={live} delay={0.9} className="absolute top-[9%] right-[9%] w-[22.5cqw]">
        <RecordingPhone
          look={{ ...DIARIST, wall: "#b9cbd6" }}
          backdrop={<Kitchen />}
          steps={Array.from({ length: DAYS }, (_, i) => progress(i))}
          heading={heading}
          prompt={items[0]}
          metric={metric}
          left={items[1]}
          right={items[2]}
          rightIcon={<CheckIcon className="size-[1.4cqw]" strokeWidth={3} />}
          live={live}
          seen={seen}
          className="-rotate-[4deg]"
        />
      </Float>
    </>
  );
}
