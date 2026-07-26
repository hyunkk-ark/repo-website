import type { NextRequest } from "next/server";
import { assertSameOrigin, fail, handleError, limited, ok, parseJson } from "@/lib/api";
import { id, read, write } from "@/lib/db";
import {
  computeQuote,
  formatIDR,
  getPackage,
  getTier,
  normalizeConfig,
  CYCLES,
  PANELS,
  SOFTWARES,
} from "@/lib/pricing";
import { orderSchema } from "@/lib/validation";
import { getSession } from "@/lib/auth";
import type { Order } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildWhatsAppMessage(order: Order, monthly: number, cycleLabel: string): string {
  const c = order.config;
  const software = SOFTWARES.find((s) => s.id === c.software)?.label ?? String(c.software);
  const panel = PANELS.find((p) => p.id === c.panel)?.label ?? String(c.panel);
  const tier = getTier(String(c.tier));

  return [
    "*PESANAN WANGSTORE*",
    `ID Pesanan  : ${order.id}`,
    "",
    `Nama        : ${order.customer.name}`,
    `Email       : ${order.customer.email}`,
    `WhatsApp    : ${order.customer.whatsapp}`,
    `Nama Server : ${order.serverName}`,
    "",
    "*SPESIFIKASI*",
    `Paket       : ${tier.label} — ${tier.cpuName}`,
    `CPU         : ${c.cpu} vCore`,
    `RAM         : ${c.ram} GB`,
    `Penyimpanan : ${c.storage} GB`,
    `Region      : ${c.region}`,
    `OS          : ${c.os}`,
    `Software    : ${software}`,
    `Minecraft   : ${c.mcVersion}`,
    `Java        : ${c.java}`,
    `Panel       : ${panel}`,
    "",
    "*ADD-ON*",
    `Dedicated IP: ${c.dedicatedIp ? "Ya" : "Tidak"}`,
    `Port ekstra : ${c.extraPorts}`,
    `Backup      : ${c.backup ? "Ya" : "Tidak"}`,
    `Priority    : ${c.prioritySupport ? "Ya" : "Tidak"}`,
    `DDoS Adv.   : ${c.ddosAdvanced ? "Ya" : "Tidak"}`,
    "",
    "*BIAYA*",
    `Siklus      : ${cycleLabel}`,
    `Per bulan   : ${formatIDR(monthly)}`,
    `Subtotal    : ${formatIDR(order.subtotal)}`,
    order.coupon ? `Kupon ${order.coupon} : -${formatIDR(order.discount)}` : "",
    `TOTAL       : ${formatIDR(order.total)}`,
    "",
    order.notes ? `Catatan: ${order.notes}` : "",
    "",
    "*PERSETUJUAN*",
    "Saya telah membaca dan menyetujui Terms of Service serta Refund Policy WangStore,",
    "termasuk bahwa pembelian ini bersifat final dan tidak dapat dikembalikan.",
    "Kompensasi hanya berlaku bila kegagalan berasal dari pihak WangStore.",
    "",
    "Mohon konfirmasi metode pembayaran. Terima kasih!",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function POST(req: NextRequest) {
  try {
    assertSameOrigin(req);
    const blocked = limited(req, "orders", 8, 60_000);
    if (blocked) return blocked;

    const body = orderSchema.parse(await parseJson(req));
    const db = await read();

    if (db.settings.maintenance) {
      return fail("Pemesanan sementara ditutup karena pemeliharaan.", 503);
    }

    const config = normalizeConfig(body.config as never);

    // Penjagaan tier di sisi server. Tanpa ini, pesanan tier yang belum rilis
    // lolos tanpa harga paket dan menghasilkan total Rp0 — pembatasan di UI
    // saja tidak cukup karena payload bisa dikirim langsung ke API.
    const tier = getTier(config.tier);
    if (tier.status === "ongoing") {
      return fail(
        `Paket ${tier.label} (${tier.cpuName}) belum tersedia untuk dipesan karena node masih dalam penyiapan. Silakan pilih paket Low atau High, atau hubungi kami untuk masuk daftar tunggu.`,
        409,
      );
    }
    // `normalizeConfig` sengaja jatuh ke paket pertama bila `packageId` kosong
    // (nilai default). Namun id yang terisi tetapi tidak dikenal menandakan
    // payload keliru atau dimanipulasi, sehingga ditolak alih-alih diam-diam
    // diganti dengan paket lain berharga berbeda.
    const requestedPackageId = String(body.config.packageId ?? "");
    if (tier.mode === "package" && requestedPackageId && !getPackage(requestedPackageId)) {
      return fail(`Paket "${requestedPackageId}" tidak tersedia pada tier ${tier.label}.`, 422);
    }
    if (tier.mode === "package" && !getPackage(config.packageId)) {
      return fail(`Tier ${tier.label} belum memiliki katalog paket yang dapat dipesan.`, 422);
    }

    const region = db.regions.find((r) => r.id === config.region && r.enabled);
    if (!region) return fail("Region tidak tersedia.", 422);

    const coupon = body.coupon ? db.coupons.find((c) => c.code === body.coupon) ?? null : null;
    const quote = computeQuote(config, db.priceFormula, db.regions, coupon);

    const order: Order = {
      id: id("ord"),
      createdAt: new Date().toISOString(),
      status: "NEW",
      customer: { name: body.name, whatsapp: body.whatsapp, email: body.email },
      serverName: body.serverName,
      notes: body.notes,
      coupon: quote.couponApplied,
      config: config as unknown as Record<string, string | number | boolean>,
      subtotal: quote.subtotal,
      discount: quote.couponDiscount,
      total: quote.total,
    };

    await write((d) => {
      d.orders.unshift(order);
      if (quote.couponApplied) {
        const c = d.coupons.find((x) => x.code === quote.couponApplied);
        if (c) c.uses += 1;
      }
      d.audit.unshift({
        id: id("log"),
        at: order.createdAt,
        actor: body.email,
        action: "ORDER_CREATED",
        target: order.id,
      });
    });

    const message = buildWhatsAppMessage(order, quote.monthly, CYCLES[config.billingCycle].label);
    const whatsappUrl = `https://wa.me/${db.settings.social.whatsapp}?text=${encodeURIComponent(message)}`;

    return ok({ orderId: order.id, total: order.total, whatsappUrl, couponError: quote.couponError });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const db = await read();
    const email = req.nextUrl.searchParams.get("email")?.toLowerCase().trim();

    if (session) return ok({ orders: db.orders });
    if (!email) return fail("Parameter email wajib diisi.", 400);

    const blocked = limited(req, "orders-lookup", 20, 60_000);
    if (blocked) return blocked;

    return ok({ orders: db.orders.filter((o) => o.customer.email.toLowerCase() === email) });
  } catch (error) {
    return handleError(error);
  }
}
