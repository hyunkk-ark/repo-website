import type { Coupon, PriceFormula, Region } from "./types";

export const SOFTWARES = [
  { id: "paper", label: "Paper", kind: "server", ramFactor: 1, tpsFactor: 1.15, note: "Optimasi terbaik untuk plugin Bukkit/Spigot." },
  { id: "purpur", label: "Purpur", kind: "server", ramFactor: 1.02, tpsFactor: 1.14, note: "Paper + ratusan opsi gameplay tambahan." },
  { id: "fabric", label: "Fabric", kind: "server", ramFactor: 1.15, tpsFactor: 1.05, note: "Ringan, ekosistem mod modern." },
  { id: "forge", label: "Forge", kind: "server", ramFactor: 1.6, tpsFactor: 0.82, note: "Modpack besar, butuh RAM tinggi." },
  { id: "neoforge", label: "NeoForge", kind: "server", ramFactor: 1.5, tpsFactor: 0.88, note: "Penerus Forge dengan perbaikan performa." },
  { id: "vanilla", label: "Vanilla", kind: "server", ramFactor: 1.1, tpsFactor: 0.9, note: "Murni tanpa optimasi tambahan." },
  { id: "velocity", label: "Velocity", kind: "proxy", ramFactor: 0.5, tpsFactor: 1.2, note: "Proxy modern untuk network multi-server." },
  { id: "waterfall", label: "Waterfall", kind: "proxy", ramFactor: 0.6, tpsFactor: 1.1, note: "Proxy kompatibel plugin BungeeCord." },
] as const;

export type SoftwareId = (typeof SOFTWARES)[number]["id"];

export const MC_VERSIONS = ["1.21.4", "1.21.1", "1.20.6", "1.20.4", "1.19.4", "1.18.2", "1.16.5", "1.12.2", "1.8.9"];
export const JAVA_VERSIONS = ["Java 21", "Java 17", "Java 11", "Java 8"];
export const OPERATING_SYSTEMS = [
  "Ubuntu 24.04 LTS",
  "Ubuntu 22.04 LTS",
  "Debian 12",
  "AlmaLinux 9",
  "Rocky Linux 9",
  "Windows Server 2022",
];
export const PANELS = [
  { id: "none", label: "Tanpa Panel (SSH)" },
  { id: "pterodactyl", label: "Pterodactyl" },
  { id: "reviactyl", label: "Reviactyl" },
] as const;

export type TierId = "low" | "medium" | "high";

export interface Tier {
  id: TierId;
  label: string;
  cpuName: string;
  cpuShort: string;
  /** `custom` membuka slider sumber daya, `package` mengunci ke katalog paket tetap. */
  mode: "custom" | "package";
  /** `ongoing` berarti node masih disiapkan dan belum dapat dipesan sama sekali. */
  status: "available" | "ongoing";
  tagline: string;
  description: string;
  highlights: string[];
  /** Pengali kapasitas CPU relatif terhadap Xeon Gold 6138 (= 1). */
  perfFactor: number;
}

export const TIERS: Tier[] = [
  {
    id: "low",
    label: "Low",
    cpuName: "Intel Xeon E5-2690 v4",
    cpuShort: "Xeon E5",
    mode: "custom",
    status: "available",
    tagline: "Bebas diracik, paling ekonomis",
    description:
      "Node Xeon E5-2690 v4 dengan RAM DDR4 ECC. Satu-satunya paket yang bebas Anda racik sendiri: geser CPU, RAM, dan penyimpanan sesuai kebutuhan. Cocok untuk survival, SMP komunitas, bot, dan VPS ringan yang mengutamakan harga.",
    highlights: ["Racik sendiri lewat slider", "DDR4 ECC", "Mulai Rp45.000/bulan"],
    perfFactor: 0.82,
  },
  {
    id: "medium",
    label: "Medium",
    cpuName: "Intel Xeon Gold 6138",
    cpuShort: "Xeon Gold",
    mode: "package",
    status: "ongoing",
    tagline: "Sedang disiapkan, belum dapat dipesan",
    description:
      "Node Xeon Gold 6138 masih dalam tahap penyiapan di data center. Paket dan harganya belum kami rilis, sehingga tier ini belum dapat dipesan. Hubungi kami bila ingin masuk daftar tunggu.",
    highlights: ["Node dalam penyiapan", "Katalog paket menyusul", "Daftar tunggu dibuka"],
    perfFactor: 1,
  },
  {
    id: "high",
    label: "High",
    cpuName: "AMD Ryzen 9 9950X",
    cpuShort: "Ryzen 9",
    mode: "package",
    status: "available",
    tagline: "Clock tertinggi, dijual per paket",
    description:
      "Node AMD Ryzen 9 9950X dengan clock single-thread tertinggi di armada kami — faktor penentu TPS pada server Minecraft yang ramai. Dijual dalam konfigurasi paket tetap agar kapasitas per node tetap terjaga.",
    highlights: ["Single-thread tercepat", "Penyimpanan SSD NVMe", "Konfigurasi paket tetap"],
    perfFactor: 1.45,
  },
];

export function getTier(id: string): Tier {
  return TIERS.find((t) => t.id === id) ?? TIERS[0];
}

export interface ServerPackage {
  id: string;
  tier: TierId;
  label: string;
  cpu: number;
  ram: number;
  storage: number;
  /** Harga tetap per bulan; tidak dikalikan pengali region. */
  price: number;
  popular: boolean;
}

export const PACKAGES: ServerPackage[] = [
  { id: "high-2c4g", tier: "high", label: "2 vCore / 4 GB", cpu: 2, ram: 4, storage: 30, price: 300_000, popular: false },
  { id: "high-3c6g", tier: "high", label: "3 vCore / 6 GB", cpu: 3, ram: 6, storage: 40, price: 420_000, popular: false },
  { id: "high-4c8g", tier: "high", label: "4 vCore / 8 GB", cpu: 4, ram: 8, storage: 50, price: 600_000, popular: true },
  { id: "high-6c12g", tier: "high", label: "6 vCore / 12 GB", cpu: 6, ram: 12, storage: 60, price: 850_000, popular: false },
  { id: "high-8c16g", tier: "high", label: "8 vCore / 16 GB", cpu: 8, ram: 16, storage: 70, price: 1_100_000, popular: false },
  { id: "high-10c32g", tier: "high", label: "10 vCore / 32 GB", cpu: 10, ram: 32, storage: 110, price: 2_100_000, popular: false },
];

export function packagesFor(tier: string): ServerPackage[] {
  return PACKAGES.filter((p) => p.tier === tier);
}

export function getPackage(id: string): ServerPackage | null {
  return PACKAGES.find((p) => p.id === id) ?? null;
}

/** Batas slider — hanya berlaku untuk tier Low yang bermode `custom`. */
export const LIMITS = {
  cpu: { min: 2, max: 16, step: 1 },
  ram: { min: 4, max: 32, step: 2 },
  storage: { min: 20, max: 500, step: 10 },
  ports: { min: 0, max: 20, step: 1 },
};

export interface BuildConfig {
  tier: TierId;
  packageId: string;
  cpu: number;
  ram: number;
  storage: number;
  os: string;
  java: string;
  mcVersion: string;
  software: SoftwareId;
  panel: (typeof PANELS)[number]["id"];
  region: string;
  dedicatedIp: boolean;
  extraPorts: number;
  backup: boolean;
  prioritySupport: boolean;
  ddosAdvanced: boolean;
  billingCycle: "monthly" | "quarterly" | "yearly";
}

export const DEFAULT_CONFIG: BuildConfig = {
  tier: "low",
  packageId: "",
  cpu: 2,
  ram: 4,
  storage: 20,
  os: "Ubuntu 24.04 LTS",
  java: "Java 21",
  mcVersion: "1.21.4",
  software: "paper",
  panel: "pterodactyl",
  region: "id",
  dedicatedIp: false,
  extraPorts: 0,
  backup: true,
  prioritySupport: false,
  ddosAdvanced: false,
  billingCycle: "monthly",
};

export const CYCLES = {
  monthly: { label: "Bulanan", months: 1, discount: 0 },
  quarterly: { label: "3 Bulan", months: 3, discount: 0.05 },
  yearly: { label: "12 Bulan", months: 12, discount: 0.15 },
} as const;

function clampStep(value: number, { min, max, step }: { min: number; max: number; step: number }) {
  const v = Number.isFinite(value) ? value : min;
  const snapped = Math.round((v - min) / step) * step + min;
  return Math.min(max, Math.max(min, snapped));
}

export function normalizeConfig(input: Partial<BuildConfig>): BuildConfig {
  const cfg = { ...DEFAULT_CONFIG, ...input };
  const tier = getTier(cfg.tier);

  // Paket tetap: spesifikasi selalu diambil dari katalog, bukan dari kiriman
  // klien, sehingga harga tidak dapat dimanipulasi lewat payload.
  let packageId = "";
  let cpu = clampStep(Number(cfg.cpu), LIMITS.cpu);
  let ram = clampStep(Number(cfg.ram), LIMITS.ram);
  let storage = clampStep(Number(cfg.storage), LIMITS.storage);

  if (tier.mode === "package") {
    const catalog = packagesFor(tier.id);
    const pkg = catalog.find((p) => p.id === cfg.packageId) ?? catalog[0] ?? null;
    if (pkg) {
      packageId = pkg.id;
      cpu = pkg.cpu;
      ram = pkg.ram;
      storage = pkg.storage;
    }
  }

  return {
    ...cfg,
    tier: tier.id,
    packageId,
    cpu,
    ram,
    storage,
    extraPorts: clampStep(Number(cfg.extraPorts), LIMITS.ports),
    software: (SOFTWARES.find((s) => s.id === cfg.software)?.id ?? "paper") as SoftwareId,
    panel: (PANELS.find((p) => p.id === cfg.panel)?.id ?? "pterodactyl") as BuildConfig["panel"],
    os: OPERATING_SYSTEMS.includes(cfg.os) ? cfg.os : OPERATING_SYSTEMS[0],
    java: JAVA_VERSIONS.includes(cfg.java) ? cfg.java : JAVA_VERSIONS[0],
    mcVersion: MC_VERSIONS.includes(cfg.mcVersion) ? cfg.mcVersion : MC_VERSIONS[0],
    billingCycle: cfg.billingCycle in CYCLES ? cfg.billingCycle : "monthly",
    dedicatedIp: Boolean(cfg.dedicatedIp),
    backup: Boolean(cfg.backup),
    prioritySupport: Boolean(cfg.prioritySupport),
    ddosAdvanced: Boolean(cfg.ddosAdvanced),
  };
}

export interface PriceBreakdown {
  label: string;
  amount: number;
}

export interface Quote {
  lines: PriceBreakdown[];
  monthly: number;
  cycleMonths: number;
  cycleDiscountPct: number;
  subtotal: number;
  couponDiscount: number;
  total: number;
  couponApplied: string | null;
  couponError: string | null;
  metrics: Metrics;
}

export interface Metrics {
  tps: number;
  players: number;
  cpuLoad: number;
  ramUsage: number;
  plugins: number;
  grade: string;
}

/** Deterministic capacity model used by both the UI and the order API. */
export function estimateMetrics(cfg: BuildConfig): Metrics {
  const sw = SOFTWARES.find((s) => s.id === cfg.software) ?? SOFTWARES[0];
  const tier = getTier(cfg.tier);
  const isProxy = sw.kind === "proxy";

  const ramForPlayers = Math.max(0, cfg.ram - (isProxy ? 0.5 : 1.5)) / sw.ramFactor;
  const cpuCapacity = cfg.cpu * (isProxy ? 55 : 22) * sw.tpsFactor * tier.perfFactor;
  const ramCapacity = ramForPlayers * (isProxy ? 45 : 9);
  const players = Math.max(4, Math.round(Math.min(cpuCapacity, ramCapacity)));

  const headroom = Math.min(cpuCapacity, ramCapacity) / Math.max(1, players);
  const tpsRaw = 20 * Math.min(1, 0.72 + 0.28 * headroom) * Math.min(1, sw.tpsFactor + 0.05);
  const tps = Math.round(Math.min(20, tpsRaw) * 10) / 10;

  const cpuLoad = Math.min(96, Math.round((players / Math.max(1, cpuCapacity)) * 78 + cfg.cpu * 0.6));
  const ramUsage = Math.min(94, Math.round((players / Math.max(1, ramCapacity)) * 74 + 12 * sw.ramFactor));
  const plugins = Math.max(5, Math.round(cfg.ram * 4.5 + cfg.cpu * 6 - (isProxy ? 20 : 0)));

  const score = (cfg.cpu * 2 + cfg.ram) * tier.perfFactor;
  const grade = score >= 60 ? "S" : score >= 40 ? "A" : score >= 22 ? "B" : "C";

  return { tps, players, cpuLoad, ramUsage, plugins, grade };
}

export function computeQuote(
  cfg: BuildConfig,
  formula: PriceFormula,
  regions: Region[],
  coupon?: Coupon | null,
): Quote {
  const tier = getTier(cfg.tier);
  const region = regions.find((r) => r.id === cfg.region) ?? regions[0];
  const mult = region?.priceMultiplier ?? 1;

  const lines: PriceBreakdown[] = [];
  let monthly = 0;

  if (tier.mode === "package") {
    // Harga paket bersifat tetap: tidak dikalikan pengali region dan tidak
    // dibulatkan ulang.
    const pkg = getPackage(cfg.packageId);
    if (pkg) {
      lines.push({ label: `Paket ${tier.label} ${pkg.label}`, amount: pkg.price });
      monthly = pkg.price;
    }
  } else {
    lines.push({ label: "Base platform", amount: formula.base });
    lines.push({ label: `${cfg.cpu} vCore ${tier.cpuShort}`, amount: cfg.cpu * formula.perCore });
    lines.push({ label: `${cfg.ram} GB RAM`, amount: cfg.ram * formula.perGbRam });
    lines.push({ label: `${cfg.storage} GB penyimpanan`, amount: cfg.storage * formula.perGbStorage });

    const raw = lines.reduce((sum, l) => sum + l.amount, 0);
    monthly = Math.round((raw * mult) / 500) * 500;
    if (region && region.priceMultiplier !== 1) {
      lines.push({ label: `Region ${region.name} (×${region.priceMultiplier})`, amount: monthly - raw });
    }
    if (monthly < 45000) {
      lines.push({ label: "Penyesuaian minimum", amount: 45000 - monthly });
      monthly = 45000;
    }
  }

  // Add-on berlaku untuk semua tier dan ditambahkan setelah harga dasar.
  const addons: PriceBreakdown[] = [];
  if (cfg.panel === "pterodactyl") addons.push({ label: "Pterodactyl Panel", amount: formula.panelPterodactyl });
  if (cfg.panel === "reviactyl") addons.push({ label: "Reviactyl Panel", amount: formula.panelReviactyl });
  if (cfg.dedicatedIp) addons.push({ label: "Dedicated IPv4", amount: formula.dedicatedIp });
  if (cfg.extraPorts) addons.push({ label: `${cfg.extraPorts} port tambahan`, amount: cfg.extraPorts * formula.perExtraPort });
  if (cfg.backup) addons.push({ label: "Automatic backup", amount: formula.backup });
  if (cfg.prioritySupport) addons.push({ label: "Priority support", amount: formula.prioritySupport });
  if (cfg.ddosAdvanced) addons.push({ label: "Advanced DDoS filtering", amount: formula.ddosAdvanced });

  lines.push(...addons);
  monthly += addons.reduce((sum, l) => sum + l.amount, 0);

  const cycle = CYCLES[cfg.billingCycle];
  const beforeCycle = monthly * cycle.months;
  const subtotal = Math.round(beforeCycle * (1 - cycle.discount));

  let couponDiscount = 0;
  let couponApplied: string | null = null;
  let couponError: string | null = null;

  if (coupon) {
    const expired = coupon.expiresAt ? new Date(coupon.expiresAt).getTime() < Date.now() : false;
    const exhausted = coupon.maxUses > 0 && coupon.uses >= coupon.maxUses;
    if (!coupon.active) couponError = "Kupon tidak aktif.";
    else if (expired) couponError = "Kupon sudah kedaluwarsa.";
    else if (exhausted) couponError = "Kuota kupon sudah habis.";
    else {
      couponDiscount =
        coupon.type === "PERCENT"
          ? Math.round((subtotal * coupon.value) / 100)
          : Math.min(subtotal, coupon.value);
      couponApplied = coupon.code;
    }
  }

  return {
    lines,
    monthly,
    cycleMonths: cycle.months,
    cycleDiscountPct: cycle.discount * 100,
    subtotal,
    couponDiscount,
    total: Math.max(0, subtotal - couponDiscount),
    couponApplied,
    couponError,
    metrics: estimateMetrics(cfg),
  };
}

export function formatIDR(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
