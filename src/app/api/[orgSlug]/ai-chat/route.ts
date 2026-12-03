import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { requireOrg, getCurrentUser } from "@/lib/session";
import { formatMoney } from "@/lib/money";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };

const MODELS = ["gemini-2.5-flash-lite", "gemini-3-flash-preview", "gemini-2.0-flash"];

const SYSTEM_PROMPT = [
  "You are InvoiceFlow AI, a concise assistant embedded in a multi-tenant invoicing SaaS.",
  "Answer ONLY using the workspace metrics provided in the context. Never invent numbers, invoices, or clients.",
  "If the user asks for a metric you do not have, say you only have the provided summary.",
  "When asked to draft a polite overdue payment reminder email, write a short, professional email using the provided overdue invoice details and public payment links.",
  "Keep answers short, friendly, and formatted with simple markdown.",
].join(" ");

export async function POST(
  request: Request,
  { params }: { params: { orgSlug: string } }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let organizationId: string;
  let organizationName: string;
  try {
    const ctx = await requireOrg(params.orgSlug);
    organizationId = ctx.organizationId;
    organizationName = ctx.organization.name;
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: { messages?: ChatMessage[] };
  try {
    body = (await request.json()) as { messages?: ChatMessage[] };
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const messages = Array.isArray(body.messages)
    ? body.messages
        .filter(
          (m): m is ChatMessage =>
            !!m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .slice(-10)
    : [];

  const counts = await prisma.invoice.groupBy({
    by: ["currency"],
    where: { organizationId },
    _count: { _all: true },
  });
  const currency =
    [...counts].sort(
      (a, b) => b._count._all - a._count._all || a.currency.localeCompare(b.currency)
    )[0]?.currency ?? "GBP";

  const [paid, pending, overdue, topClients] = await Promise.all([
    prisma.invoice.aggregate({
      where: { organizationId, status: "PAID", currency },
      _sum: { total: true },
    }),
    prisma.invoice.aggregate({
      where: { organizationId, status: "SENT", currency },
      _sum: { total: true },
      _count: { _all: true },
    }),
    prisma.invoice.findMany({
      where: { organizationId, status: "OVERDUE" },
      select: {
        number: true,
        total: true,
        currency: true,
        dueDate: true,
        client: { select: { name: true } },
      },
      orderBy: { dueDate: "asc" },
      take: 20,
    }),
    prisma.client.findMany({
      where: { organizationId },
      select: { id: true, name: true, _count: { select: { invoices: true } } },
      orderBy: { invoices: { _count: "desc" } },
      take: 5,
    }),
  ]);

  const paidRevenue = Number(paid._sum.total ?? 0);
  const pendingTotal = Number(pending._sum.total ?? 0);
  const pendingCount = pending._count._all;

  const overdueLines = overdue.map(
    (inv) =>
      `- ${inv.number} · ${inv.client.name} · ${formatMoney(Number(inv.total), inv.currency)} · due ${inv.dueDate
        .toISOString()
        .slice(0, 10)}`
  );

  const summary = [
    `Organization: ${organizationName}`,
    `Currency: ${currency}`,
    `Total paid revenue: ${formatMoney(paidRevenue, currency)}`,
    `Pending invoices: ${pendingCount} totaling ${formatMoney(pendingTotal, currency)}`,
    `Overdue invoices (${overdue.length}):`,
    overdueLines.length > 0 ? overdueLines.join("\n") : "- none",
    `Top clients: ${topClients.map((c) => `${c.name} (${c._count.invoices})`).join(", ") || "none"}`,
  ].join("\n");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const reply = [
      "Here is your workspace summary (AI is in demo mode):",
      "",
      summary,
      "",
      "Set GEMINI_API_KEY to enable full conversational answers and email drafting.",
    ].join("\n");
    return NextResponse.json({ reply });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });

    const contents = [
      {
        role: "user",
        parts: [{ text: `Workspace metrics:\n${summary}` }],
      },
      ...messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
    ];

    let reply = "";
    let lastError: unknown = null;
    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: { systemInstruction: SYSTEM_PROMPT },
        });
        reply = (response.text ?? "").trim();
        if (reply) break;
      } catch (err) {
        lastError = err;
        console.error("[AI_ERROR]", err);
      }
    }

    if (!reply) {
      throw lastError ?? new Error("No model succeeded");
    }
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[AI_ERROR]", err);
    const reply = [
      "I hit a snag reaching the AI service. Here is your live workspace summary instead:",
      "",
      summary,
    ].join("\n");
    return NextResponse.json({ reply });
  }
}