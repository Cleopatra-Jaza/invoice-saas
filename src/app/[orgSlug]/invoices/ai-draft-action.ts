"use server";

import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";

export type AiDraftItem = { description: string; quantity: number; unitPrice: number };

export type AiDraftResult = {
  source: "ai" | "fallback";
  matchedClientId: string | null;
  currency: "USD" | "GBP" | "EUR";
  vatRate: number;
  notes: string;
  items: AiDraftItem[];
};

const draftSchema = z.object({
  matchedClientId: z.string().nullable(),
  currency: z.enum(["USD", "GBP", "EUR"]),
  vatRate: z.number().min(0).max(100),
  notes: z.string(),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1),
        quantity: z.number().positive(),
        unitPrice: z.number().min(0),
      })
    )
    .min(1),
});

type ClientLite = { id: string; name: string };

const MODELS = ["gemini-2.5-flash-lite", "gemini-3-flash-preview", "gemini-2.0-flash"];

function matchClient(clients: ClientLite[], text: string): string | null {
  const needle = text.trim().toLowerCase();
  if (!needle) return null;
  return (
    clients.find((c) => c.id.toLowerCase() === needle)?.id ??
    clients.find((c) => c.name.toLowerCase() === needle)?.id ??
    clients.find(
      (c) => c.name.toLowerCase().includes(needle) || needle.includes(c.name.toLowerCase())
    )?.id ??
    null
  );
}

function fallbackDraft(prompt: string, clients: ClientLite[]): AiDraftResult {
  const text = prompt.trim();
  let rest = text;
  let amount: number | undefined;

  const amountMatch = rest.match(
    /(?:[$£€]\s*|\b)(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/
  );
  if (amountMatch && amountMatch.index !== undefined) {
    const parsed = Number(amountMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsed)) {
      amount = parsed;
      rest = `${rest.slice(0, amountMatch.index)} ${rest.slice(
        amountMatch.index + amountMatch[0].length
      )}`;
    }
  }

  rest = rest.replace(/\s+/g, " ").replace(/^[\s\-–—]+|[\s\-–—]+$/g, "").trim();

  const parts = rest
    .split(/\s+[-–—]\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const clientText = parts.length >= 2 ? parts[0] : "";
  const description = parts.length >= 2 ? parts.slice(1).join(" - ") : parts[0] ?? "";

  const vatMatch = text.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
  const vatRate = vatMatch ? Math.min(100, Math.max(0, Number(vatMatch[1]))) : 20;

  return {
    source: "fallback",
    matchedClientId: matchClient(clients, clientText),
    currency: "GBP",
    vatRate,
    notes: "",
    items: [
      {
        description: description || "Invoice",
        quantity: 1,
        unitPrice: amount !== undefined && Number.isFinite(amount) ? amount : 0,
      },
    ],
  };
}

export async function generateInvoiceDraft(
  orgSlug: string,
  prompt: string
): Promise<AiDraftResult> {
  const { organizationId } = await requireOrg(orgSlug);

  const clients = await prisma.client.findMany({
    where: { organizationId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallbackDraft(prompt, clients);
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1beta" },
    });
    const clientList = clients.map((c) => `- ${c.id}: ${c.name}`).join("\n");
    const instruction = [
      "You extract structured invoice data from a short natural-language brief.",
      "Return ONLY JSON matching this shape:",
      '{"matchedClientId": string|null,"currency":"USD"|"GBP"|"EUR","vatRate":number,"notes":string,"items":[{"description":string,"quantity":number,"unitPrice":number}]}',
      "Rules:",
      "- matchedClientId must be one of the provided client ids, or null if none clearly matches.",
      "- Infer currency from the brief; default to GBP when unclear.",
      "- vatRate is a percentage number between 0 and 100; default 20 when unclear.",
      "- notes is a short summary or empty string.",
      "- items must contain at least one line item with positive quantity and non-negative unitPrice.",
      `Existing clients:\n${clientList || "(none)"}`,
      `Brief: ${prompt}`,
    ].join("\n");

    let raw = "";
    let lastError: unknown = null;
    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: instruction,
          config: { responseMimeType: "application/json" },
        });
        raw = (response.text ?? "").trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
        if (raw) break;
      } catch (err) {
        lastError = err;
        console.error("[AI_ERROR]", err);
      }
    }

    if (!raw) {
      throw lastError ?? new Error("No model succeeded");
    }

    const parsed = draftSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return fallbackDraft(prompt, clients);
    }

    const data = parsed.data;
    const matchedClientId =
      data.matchedClientId && clients.some((c) => c.id === data.matchedClientId)
        ? data.matchedClientId
        : matchClient(clients, data.matchedClientId ?? "");

    return {
      source: "ai",
      matchedClientId,
      currency: data.currency,
      vatRate: data.vatRate,
      notes: data.notes,
      items: data.items,
    };
  } catch (err) {
    console.error("[AI_ERROR]", err);
    return fallbackDraft(prompt, clients);
  }
}