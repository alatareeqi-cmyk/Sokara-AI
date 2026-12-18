
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        app: "Sokara AI",
        status: "online",
        database: Boolean(env.DB),
        brain: "not_trained_yet"
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.DB) {
        return json({
          error: "Database is not connected"
        }, 503);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      const message = String(body.message || "").trim();

      if (!message || message.length > 4000) {
        return json({
          error: "Message must be between 1 and 4000 characters"
        }, 400);
      }

      const conversationId =
        String(body.conversationId || crypto.randomUUID());

      try {
        await env.DB.prepare(`
          INSERT INTO messages
          (conversation_id, role, content, created_at)
          VALUES (?, 'user', ?, datetime('now'))
        `).bind(conversationId, message).run();

        return json({
          success: true,
          conversationId,
          received: true,
          brainReady: false,
          reply: "وصلتني رسالتك ❤️ عقل سُكّرة لسه تحت البناء والتدريب."
        });
      } catch (error) {
        return json({
          error: "Could not save message",
          details: error.message
        }, 500);
      }
    }

    return json({
      app: "Sokara AI",
      message: "Sokara server is running"
    });
  }
};
