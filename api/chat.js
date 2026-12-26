// Vercel serverless AI proxy. Keys live ONLY in env vars. Tries each configured provider in turn.
const ALLOWED = ["messages","temperature","max_tokens","tools","tool_choice","response_format","top_p"];
const hits = new Map(); // best-effort limit, per server instance

function providers(env) {
  const groq = "https://api.groq.com/openai/v1/chat/completions";
  return [
    env.GROQ_API_KEY && [groq, env.GROQ_API_KEY, env.GROQ_MODEL || "openai/gpt-oss-120b"],
    env.GROQ_API_KEY && [groq, env.GROQ_API_KEY, "openai/gpt-oss-20b"],
    env.GEMINI_API_KEY && ["https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", env.GEMINI_API_KEY, env.GEMINI_MODEL || "gemini-3.8-flash"],
    env.OPENROUTER_API_KEY && ["https://openrouter.ai/api/v1/chat/completions", env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL || "openrouter/free"],
  ].filter(Boolean);
}

module.exports = async (req, res) => {
  const fail = (code, message) => res.status(code).json({ error: { message } });
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(405, "Method not allowed"); }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0];
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 20) return fail(429, "Rate limit: wait a minute.");
  hits.set(ip, [...recent, now]);

  const list = providers(process.env);
  if (!list.length) return fail(500, "No AI key set. Add GROQ_API_KEY, GEMINI_API_KEY or OPENROUTER_API_KEY in Vercel, then redeploy.");
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || !Array.isArray(body.messages)) return fail(400, "Body must include a messages array.");
  if (JSON.stringify(body).length > 60000) return fail(413, "Request too large.");

  const errors = [];
  for (const [url, key, model] of list) {
    const payload = { model };
    for (const k of ALLOWED) if (body[k] !== undefined) payload[k] = body[k];
    if (payload.max_tokens > 4000) payload.max_tokens = 4000;
    if (model.startsWith("openai/gpt-oss")) payload.reasoning_effort = "low";
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.choices?.[0]?.message) return res.status(200).json(data);
      errors.push(`${model}: ${data?.error?.message || r.status}`);
    } catch (e) {
      errors.push(`${model}: ${e.message}`);
    }
  }
  return fail(502, "All AI providers failed. " + errors.join(" | ").slice(0, 600));
};
