import { describe, expect, it } from "vitest";
import { handleTutor } from "../../../api/tutor";
import { createRemoteTutor } from "./remoteTutor";
import type { Passage, TutorEvent, TutorProvider } from "./types";

const body = JSON.stringify({ message: "What is a prime?", passages: [{ id: "a", title: "Primes", text: "Two factors." }] });
const post = () => new Request("http://x/api/tutor", { method: "POST", body, headers: { "x-forwarded-for": Math.random().toString() } });

describe("tutor function", () => {
  it("falls back to OpenRouter when Cohere fails, and reports 502 when all fail", async () => {
    const calls: string[] = [];
    const ok = async (url: string | URL | Request) => {
      calls.push(String(url));
      return String(url).includes("cohere") ? new Response("{}", { status: 500 }) : Response.json({ choices: [{ message: { content: "Two factors. [P1]" } }] });
    };
    const res = await handleTutor(post(), { COHERE_API_KEY: "k1", OPENROUTER_API_KEY: "k2" }, ok as typeof fetch);
    expect(await res.json()).toMatchObject({ text: "Two factors.", cited: ["a"], provider: "openrouter" });
    expect(calls).toHaveLength(2);
    const dead = async () => Response.json({ error: "expired" }, { status: 401 });
    expect((await handleTutor(post(), { COHERE_API_KEY: "k1", OPENROUTER_API_KEY: "k2" }, dead as typeof fetch)).status).toBe(502);
    expect((await handleTutor(post(), {})).status).toBe(503);
  });
  it("rejects oversized bodies", async () => {
    const big = new Request("http://x", { method: "POST", body: "x".repeat(9000) });
    expect((await handleTutor(big, { COHERE_API_KEY: "k" })).status).toBe(413);
  });
});

describe("remote tutor provider", () => {
  const passages: Passage[] = [{ id: "a", kind: "course-note", title: "Primes", text: "A prime has exactly two factors.", href: "/app/notes#a" },
    { id: "b", kind: "course-note", title: "Fractions", text: "Parts of a whole.", href: "/app/notes#b" },
    { id: "c", kind: "course-note", title: "Angles", text: "Measured in degrees.", href: "/app/notes#c" }];
  const local: TutorProvider = { id: "l", label: "l", grounded: true, async *answer() { yield { type: "token", value: "LOCAL" }; yield { type: "done", grounded: true }; } };
  const run = async (fetchImpl: typeof fetch) => {
    const t = createRemoteTutor({ local, loadPassages: async () => passages, chunkDelayMs: 0, fetchImpl });
    const out: TutorEvent[] = [];
    for await (const e of t.answer({ message: "prime number factors" })) out.push(e);
    return out;
  };
  it("uses the service answer and cites passages", async () => {
    const out = await run((async () => Response.json({ text: "Two factors.", cited: ["a"], grounded: true })) as typeof fetch);
    expect(out.map((e) => e.type)).toEqual(expect.arrayContaining(["token", "citation", "done"]));
    expect(out.some((e) => e.type === "token" && e.value === "LOCAL")).toBe(false);
  });
  it("falls back to the local engine on failure", async () => {
    const out = await run((async () => { throw new Error("offline"); }) as typeof fetch);
    expect(out[0]).toEqual({ type: "token", value: "LOCAL" });
  });
});
