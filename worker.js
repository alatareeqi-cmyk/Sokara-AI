
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const json = (data, status = 200) =>
      Response.json(data, { status });

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        app: "Sokara AI",
        status: "online",
        database: Boolean(env.DB),
        brainReady: false
      });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      if (!env.DB) {
        return json({ error: "Database not connected" }, 503);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      const message = String(body.message || "").trim();

      if (!message || message.length > 4000) {
        return json({ error: "Message is required (max 4000 characters)" }, 400);
      }

      const conversationId =
        String(body.conversationId || crypto.randomUUID());

      try {
        await env.DB.prepare(`
          INSERT INTO messages
          (conversation_id, role, content)
          VALUES (?, 'user', ?)
        `).bind(conversationId, message).run();

        return json({
          success: true,
          conversationId,
          received: true,
          brainReady: false,
          reply: null,
          message: "تم حفظ رسالتك. محرك الذكاء الاصطناعي لم يُربط بعد."
        });
      } catch {
        return json({ error: "Could not save message" }, 500);
      }
    }

    if (url.pathname === "/api/history" && request.method === "GET") {
      if (!env.DB) {
        return json({ error: "Database not connected" }, 503);
      }

      const conversationId = url.searchParams.get("conversationId");

      if (!conversationId) {
        return json({ error: "conversationId is required" }, 400);
      }

      try {
        const result = await env.DB.prepare(`
          SELECT role, content, created_at
          FROM messages
          WHERE conversation_id = ?
          ORDER BY id ASC
          LIMIT 100
        `).bind(conversationId).all();

        return json({ messages: result.results });
      } catch {
        return json({ error: "Could not load history" }, 500);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({ error: "Assets binding is missing" }, 500);
  }
};
