
const MODEL = "@cf/google/gemma-4-26b-a4b-it";

const SYSTEM_PROMPT = `
أنت سُكّرة، مساعدة ذكاء اصطناعي شخصية تتحدث العربية المصرية.
تحدثي بشكل طبيعي وودود وذكي.
استخدمي المعلومات الموجودة في الذاكرة عند الحاجة.
لا تخترعي معلومات شخصية عن المستخدم.
اربطي الأسئلة المتتابعة بسياق المحادثة.
قدمي إجابات مفيدة ومنظمة.
إذا لم تعرفي الإجابة فقولي ذلك بوضوح.
لا تدّعي تنفيذ أي إجراء لم تنفذيه فعلاً.
`;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

async function saveMemory(env, key, value) {
  await env.DB.prepare(`
    INSERT INTO memories (memory_key, memory_value)
    VALUES (?, ?)
    ON CONFLICT(memory_key) DO UPDATE SET
      memory_value = excluded.memory_value,
      updated_at = datetime('now')
  `).bind(key, value).run();
}

async function getAllMemories(env) {
  const result = await env.DB.prepare(`
    SELECT memory_key, memory_value
    FROM memories
    ORDER BY updated_at DESC
    LIMIT 100
  `).all();

  return result.results || [];
}

function extractMemory(message) {
  const match = message.match(
    /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
  );

  if (!match) return null;

  const fact = match[1].trim();

  const rules = [
    {
      key: "profile.name",
      pattern: /^(?:اسمي هو|اسمي)\s+(.+)$/i,
      label: "الاسم"
    },
    {
      key: "profile.favorite_color",
      pattern: /^(?:لوني المفضل|اللون المفضل)\s*(?:هو)?\s*(.+)$/i,
      label: "اللون المفضل"
    },
    {
      key: "profile.city",
      pattern: /^(?:أنا من|انا من|عايش في|عايشة في|مقيم في|مقيمة في|بلدي)\s+(.+)$/i,
      label: "مكان الإقامة"
    },
    {
      key: "profile.project",
      pattern: /^(?:مشروعي هو|مشروعي|بشتغل على مشروع)\s+(.+)$/i,
      label: "المشروع"
    }
  ];

  for (const rule of rules) {
    const found = fact.match(rule.pattern);

    if (found) {
      return {
        key: rule.key,
        value: rule.label + ": " + found[1].trim()
      };
    }
  }

  return {
    key: "note." + Date.now(),
    value: fact
  };
}

// تشغيل عقل سُكّرة V2
async function getAIReply(env, message, history, memories) {
  if (!env.AI) {
    throw new Error("Workers AI binding AI is missing");
  }

  const memoryText = memories.length
    ? memories.map(m => "- " + m.memory_value).join("\n")
    : "لا توجد معلومات محفوظة.";

  const messages = [
    {
      role: "system",
      content: SYSTEM_PROMPT +
        "\n\nذاكرة المستخدم:\n" + memoryText
    },
    ...history.map(item => ({
      role: item.role,
      content: item.content
    })),
    {
      role: "user",
      content: message
    }
  ];

  const result = await env.AI.run(MODEL, {
    messages,
    max_completion_tokens: 1000,
    temperature: 0.7,
    chat_template_kwargs: {
      enable_thinking: false
    }
  });

  // قراءة صيغة Gemma 4 الحديثة
  let answer =
    result?.choices?.[0]?.message?.content;

  // دعم الصيغة القديمة احتياطياً
  if (!answer) {
    answer = result?.response;
  }

  // التعامل مع المحتوى النصي متعدد الأجزاء
  if (Array.isArray(answer)) {
    answer = answer
      .map(part => typeof part === "string"
        ? part
        : part.text || "")
      .join("\n");
  }

  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error(
      "AI returned no text. Raw result: " +
      JSON.stringify(result).slice(0, 1500)
    );
  }

  return answer.trim();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // فحص النظام
    if (
      request.method === "GET" &&
      url.pathname === "/api/health"
    ) {
      return json({
        app: "Sokara AI",
        status: "online",
        database: Boolean(env.DB),
        aiConnected: Boolean(env.AI),
        brainReady: Boolean(env.AI),
        brainType: "Sokara Brain V2",
        model: MODEL
      });
    }

    // المحادثة
    if (
      request.method === "POST" &&
      url.pathname === "/api/chat"
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      let body;

      try {
        body = await request.json();
      } catch {
        return json({
          error: "Invalid JSON"
        }, 400);
      }

      const message = String(body.message || "").trim();

      if (!message || message.length > 4000) {
        return json({
          error: "Invalid message"
        }, 400);
      }

      const conversationId = String(
        body.conversationId || crypto.randomUUID()
      );

      try {
        const recent = await env.DB.prepare(`
          SELECT role, content
          FROM messages
          WHERE conversation_id = ?
          ORDER BY id DESC
          LIMIT 12
        `).bind(conversationId).all();

        const history =
          (recent.results || []).reverse();

        let reply = "";
        let memoryAction = false;

        // حفظ المعلومات
        const rememberMatch = message.match(
          /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
        );

        if (rememberMatch) {
          const memory = extractMemory(message);

          if (memory) {
            if (memory.key === "profile.favorite_color") {
              await env.DB.prepare(`
                DELETE FROM memories
                WHERE memory_key != ?
                AND (
                  memory_value LIKE '%لوني المفضل%'
                  OR memory_value LIKE '%اللون المفضل%'
                )
              `).bind(memory.key).run();
            }

            await saveMemory(
              env,
              memory.key,
              memory.value
            );

            reply =
              "حاضر ❤️ حفظت المعلومة في ذاكرتي: " +
              memory.value;

            memoryAction = true;
          }
        }

        // استرجاع الذاكرة
        if (
          !memoryAction &&
          /فاكر|فاكرة|فاكره|تتذكر|تذكري|ذاكرتك|حفظتي|حفظتِ|ماذا تتذكرين|ايه اللي حفظتيه|إيه اللي حفظتيه/i.test(message)
        ) {
          const memories = await getAllMemories(env);

          reply = memories.length
            ? "فاكرة المعلومات دي عنك ❤️\n" +
              memories.map(m => "• " + m.memory_value).join("\n")
            : "لسه مفيش معلومات محفوظة في ذاكرتي.";

          memoryAction = true;
        }

        // حذف معلومة
        const forgetMatch = message.match(
          /^(?:انسي|انسِي|احذفي من ذاكرتك|امسحي من ذاكرتك)\s+(.+)$/i
        );

        if (!memoryAction && forgetMatch) {
          const target = forgetMatch[1].trim();
          const memories = await getAllMemories(env);

          const found = memories.find(m =>
            m.memory_key === target ||
            m.memory_value.includes(target)
          );

          if (found) {
            await env.DB.prepare(`
              DELETE FROM memories
              WHERE memory_key = ?
            `).bind(found.memory_key).run();

            reply = "حاضر ❤️ حذفت المعلومة من ذاكرتي.";
          } else {
            reply = "مش لاقية المعلومة دي في ذاكرتي.";
          }

          memoryAction = true;
        }

        // تعديل معلومة
        const updateMatch = message.match(
          /^(?:غيّ?ري)\s+المعلومة\s+(.+?)\s+إلى\s+(.+)$/i
        );

        if (!memoryAction && updateMatch) {
          const memories = await getAllMemories(env);
          const oldValue = updateMatch[1].trim();
          const newValue = updateMatch[2].trim();

          const found = memories.find(m =>
            m.memory_value.includes(oldValue)
          );

          if (found) {
            const updatedValue =
              found.memory_value.replace(oldValue, newValue);

            await env.DB.prepare(`
              UPDATE memories
              SET memory_value = ?,
                  updated_at = datetime('now')
              WHERE memory_key = ?
            `).bind(
              updatedValue,
              found.memory_key
            ).run();

            reply = "حاضر ❤️ عدّلت المعلومة في ذاكرتي.";
          } else {
            reply = "مش لاقية المعلومة القديمة.";
          }

          memoryAction = true;
        }

        // تشغيل الذكاء الاصطناعي
        if (!memoryAction) {
          const memories = await getAllMemories(env);

          reply = await getAIReply(
            env,
            message,
            history,
            memories
          );
        }

        // حفظ المحادثة
        await env.DB.batch([
          env.DB.prepare(`
            INSERT INTO messages
            (conversation_id, role, content)
            VALUES (?, 'user', ?)
          `).bind(conversationId, message),

          env.DB.prepare(`
            INSERT INTO messages
            (conversation_id, role, content)
            VALUES (?, 'assistant', ?)
          `).bind(conversationId, reply)
        ]);

        return json({
          success: true,
          conversationId,
          reply,
          brainReady: true,
          brainType: "Sokara Brain V2"
        });

      } catch (error) {
        return json({
          error: "Brain error",
          details: error.message
        }, 500);
      }
    }

    // سجل المحادثات
    if (
      request.method === "GET" &&
      url.pathname === "/api/history"
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      const conversationId =
        url.searchParams.get("conversationId");

      if (!conversationId) {
        return json({
          error: "conversationId required"
        }, 400);
      }

      try {
        const result = await env.DB.prepare(`
          SELECT role, content, created_at
          FROM messages
          WHERE conversation_id = ?
          ORDER BY id ASC
          LIMIT 100
        `).bind(conversationId).all();

        return json({
          messages: result.results || []
        });
      } catch {
        return json({
          error: "Could not load history"
        }, 500);
      }
    }

    // ملفات الواجهة
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json({
      error: "Assets binding missing"
    }, 500);
  }
};
