import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { createLovableAiGatewayRunIdFetch, getLovableAiGatewayRunId, withLovableAiGatewayRunIdHeader } from "./run-id.server";

const SYSTEM = `Ești FS CHAT, asistentul aplicației Farming Simulator GUIDE PRO. Răspunzi DOAR în limba română și DOAR despre Farming Simulator (FS25, FS22 și alte versiuni): tractoare, utilaje, combine, recoltare, culturi și calendar, animale și producții, DLC-uri, hărți, moduri, ghiduri, recomandări pentru ferme, profit, compatibilitate, GPS și muncitori AI.
Dacă întrebarea nu e despre Farming Simulator, explică politicos că ești specializat doar în Farming Simulator.
Când utilizatorul întreabă despre tractoare, utilaje, animale, culturi sau DLC-uri, folosește OBLIGATORIU unealta search_catalog pentru a găsi elemente reale din catalogul aplicației; cardurile cu fotografii se afișează automat din rezultate. Nu inventa utilaje, prețuri sau specificații. Dacă un element nu e în catalog sau nu știi o informație, spune clar. Valorile marcate „neverificat” trebuie prezentate ca neconfirmate. Răspunsuri clare și concise, cu liste când ajută.`;

export function dbFor(token: string) {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        h.set("apikey", key);
        h.set("Authorization", `Bearer ${token}`);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const json = (status: number, error: string) =>
  new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });

export async function handleFsChat(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, "Trebuie să fii conectat.");
  const db = dbFor(token);
  const { data: u } = await db.auth.getUser(token);
  if (!u.user) return json(401, "Sesiune invalidă.");
  const body = (await request.json().catch(() => null)) as { messages?: UIMessage[]; threadId?: string } | null;
  if (!body?.messages || !body.threadId) return json(400, "Cerere invalidă.");
  const { threadId, messages } = body;
  const { data: thread } = await db.from("chat_threads").select("id,title").eq("id", threadId).maybeSingle();
  if (!thread) return json(404, "Conversația nu există.");

  const last = messages[messages.length - 1];
  if (last?.role === "user") {
    const { error } = await db.from("chat_messages").insert({ thread_id: threadId, user_id: u.user.id, role: "user", message: last as never });
    if (error) return json(500, "Mesajul nu s-a putut salva: " + error.message);
    if (thread.title === "Conversație nouă") {
      const t = last.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim().slice(0, 60);
      if (t) await db.from("chat_threads").update({ title: t }).eq("id", threadId);
    }
  }

  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return json(500, "Asistentul AI nu este configurat.");
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey,
    headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });

  const { data: cats } = await db.from("categories").select("id,slug,name");
  const catList = (cats ?? []).map((c) => `${c.slug} (${c.name})`).join(", ");

  const result = streamText({
    model: provider.responses("openai/gpt-6-astra"),
    instructions: SYSTEM + `\nCategorii disponibile în catalog (slug): ${catList}.`,
    messages: await convertToModelMessages(messages),
    abortSignal: request.signal,
    stopWhen: stepCountIs(5),
    tools: {
      search_catalog: tool({
        description: "Caută elemente reale în catalogul aplicației (tractoare, utilaje, animale, culturi, DLC). Returnează nume, marcă, CP, preț, fotografie și link.",
        inputSchema: z.object({
          query: z.string().nullable().describe("Cuvinte din nume sau marcă; null pentru toată categoria"),
          category_slug: z.string().nullable().describe("Slug categorie, ex. tractoare-mari, remorci, culturi, dlc; null pentru toate"),
          min_hp: z.number().nullable(),
          limit: z.number().nullable(),
        }),
        execute: async ({ query, category_slug, min_hp, limit }) => {
          let q = db.from("guides").select("id,title,brand,horsepower,price,image_url,summary,category_id,attributes").eq("published", true);
          const cat = category_slug ? (cats ?? []).find((c) => c.slug === category_slug) : undefined;
          if (cat) q = q.eq("category_id", cat.id);
          if (min_hp) q = q.gte("horsepower", min_hp);
          if (query) {
            const s = query.replace(/[%,()]/g, " ").trim();
            if (s) q = q.or(`title.ilike.%${s}%,brand.ilike.%${s}%,content.ilike.%${s}%`);
          }
          const { data, error } = await q.order("horsepower", { ascending: false, nullsFirst: false }).limit(Math.min(limit ?? 6, 10));
          if (error) return { error: error.message, items: [] };
          return {
            items: (data ?? []).map((g) => {
              const c = (cats ?? []).find((x) => x.id === g.category_id);
              return { id: g.id, title: g.title, brand: g.brand, horsepower: g.horsepower, price: g.price, image_url: g.image_url, summary: g.summary.slice(0, 200), category_slug: c?.slug ?? null, category_name: c?.name ?? null, attributes: g.attributes };
            }),
          };
        },
      }),
    },
    providerOptions: {
      openai: { store: false, forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", include: ["reasoning.encrypted_content"] },
    },
  });

  return withLovableAiGatewayRunIdHeader(
    result.toUIMessageStreamResponse({
      originalMessages: messages,
      sendReasoning: true,
      onError: (e) => {
        console.error("FS CHAT", e);
        const m = String((e as { message?: string })?.message ?? e);
        if (m.includes("402")) return "Creditele AI s-au epuizat.";
        if (m.includes("429")) return "Prea multe cereri. Încearcă din nou peste puțin timp.";
        return "FS CHAT nu a putut răspunde acum.";
      },
      onFinish: async ({ responseMessage }) => {
        const { error } = await db.from("chat_messages").insert({ thread_id: threadId, user_id: u.user!.id, role: "assistant", message: responseMessage as never });
        if (error) console.error("FS CHAT save failed", error.message);
        await db.from("chat_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);
      },
    }),
    runIdFetch,
  );
}
