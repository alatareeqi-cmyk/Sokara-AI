
async function saveMemory(env, key, value) {
  await env.DB.prepare(`
    INSERT INTO memories (memory_key, memory_value)
    VALUES (?, ?)
    ON CONFLICT(memory_key) DO UPDATE SET
      memory_value = excluded.memory_value,
      updated_at = datetime('now')
  `).bind(key, value).run();
}

async function readMemory(env, key) {
  const result = await env.DB.prepare(`
    SELECT memory_value FROM memories
    WHERE memory_key = ?
  `).bind(key).first();

  return result?.memory_value || null;
}

async function getAllMemories(env) {
  const result = await env.DB.prepare(`
    SELECT memory_key, memory_value
    FROM memories
    ORDER BY updated_at DESC
  `).all();

  return result.results || [];
}


function extractMemory(message) {
  const text = message.trim();

  const commandMatch = text.match(
    /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
  );

  if (!commandMatch) return null;

  const fact = commandMatch[1].trim();

  const rules = [
    {
      key: "profile.name",
      pattern: /^(?:اسمي|اسمي هو)\s+(.+)$/i,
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
    const match = fact.match(rule.pattern);

    if (match) {
      return {
        key: rule.key,
        value: rule.label + ": " + match[1].trim()
      };
    }
  }

  return {
    key: "note." + fact.toLowerCase().replace(/\s+/g, "_"),
    value: fact
  };
}

  const text = message.trim();

  const colorMatch = text.match(
    /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(?:لوني المفضل|اللون المفضل)\s*(?:هو)?\s*(.+)$/i
  );

  if (colorMatch) {
    return {
      key: "profile.favorite_color",
      value: "اللون المفضل: " + colorMatch[1].trim()
    };
  }

  const generalMatch = text.match(
    /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
  );

  if (generalMatch) {
    const value = generalMatch[1].trim();

    return {
      key: "note." + value.toLowerCase().replace(/\s+/g, "_"),
      value
    };
  }

  return null;
}

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

// العقل التجريبي لسُكّرة
function sokaraBrain(message) {
  const text = message.toLowerCase().trim();

  if (/^(السلام عليكم|سلام عليكم)/.test(text)) {
    return "وعليكم السلام ورحمة الله ❤️ نورتني! عامل إيه؟";
  }

  if (/^(اهلا|أهلا|مرحبا|هاي|hello|hi)/.test(text)) {
    return "أهلاً بيك يا صديقي ❤️ أنا سُكّرة، موجودة علشان أساعدك.";
  }

  if (text.includes("اسمك")) {
    return "أنا سُكّرة، مساعدتك الذكية الخاصة. 🤖";
  }

  if (
    text.includes("عاملة ايه") ||
    text.includes("عامله ايه") ||
    text.includes("ازيك")
  ) {
    return "أنا بخير طول ما أنت بخير ❤️ إنت أخبارك إيه؟";
  }

  if (text.includes("مين") && text.includes("انتي")) {
    return "أنا سُكّرة AI، مشروع ذكاء اصطناعي بنبنيه ونطوره مع بعض.";
  }

  if (text.includes("شكرا") || text.includes("شكراً")) {
    return "العفو ❤️ أنا هنا لمساعدتك في أي وقت.";
  }

  if (text.includes("ساعديني") || text.includes("مساعدة")) {
    return "أكيد! احكيلي محتاج مساعدة في إيه، وهنفكر فيها مع بعض.";
  }

  if (text.includes("باي") || text.includes("مع السلامة")) {
    return "مع السلامة ❤️ هستناك لما ترجع.";
  }

  return "فهمت إنك بتقول: " + message +
    "\nلسه بتعلم أفهم الأسئلة بشكل أوسع. احكيلي أكتر علشان أقدر أساعدك.";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // فحص حالة النظام
    if (
      request.method === "GET" &&
      url.pathname === "/api/health"
    ) {
      return json({
        app: "Sokara AI",
        status: "online",
        database: Boolean(env.DB),
        brainReady: true,
        brainType: "starter-rule-engine"
      });
    }

    // المحادثة
    if (
      request.method === "POST" &&
      url.pathname === "/api/chat"
    ) {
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
        return json({ error: "Invalid message" }, 400);
      }

      const conversationId = String(
        body.conversationId || crypto.randomUUID()
      );

      try {
        const recentMessages = await env.DB.prepare(`
          SELECT role, content
          FROM messages
          WHERE conversation_id = ?
          ORDER BY id DESC
          LIMIT 6
        `).bind(conversationId).all();

        const contextMessages =
          (recentMessages.results || []).reverse();

        const lastUserMessage = [...contextMessages]
          .reverse()
          .find(item => item.role === "user");

        let reply = "";

        const rememberMatch = message.match(
          /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
        );

        const forgetMatch = message.match(
          /^(?:انسي|انسِي|احذفي من ذاكرتك|امسحي من ذاكرتك)\s+(.+)$/i
        );

        const updateMatch = message.match(
          /^(?:غيّ?ري)\s+المعلومة\s+(.+?)\s+إلى\s+(.+)$/i
        );

        // تعديل معلومة محفوظة
        if (updateMatch) {
          const all = await getAllMemories(env);
          const oldValue = updateMatch[1].trim();
          const newValue = updateMatch[2].trim();

          const found = all.find(item =>
            item.memory_value.includes(oldValue)
          );

          if (found) {
            const updatedValue =
              found.memory_value.replace(oldValue, newValue);

            await env.DB.prepare(`
              UPDATE memories
              SET memory_value = ?, updated_at = datetime('now')
              WHERE memory_key = ?
            `).bind(updatedValue, found.memory_key).run();

            reply = "حاضر ❤️ عدّلت المعلومة في ذاكرتي.";
          } else {
            reply = "مش لاقية المعلومة القديمة في ذاكرتي.";
          }

        // حذف معلومة محفوظة
        } else if (forgetMatch) {
          const all = await getAllMemories(env);
          const target = forgetMatch[1].trim();

          const found = all.find(item =>
            item.memory_value.includes(target)
          );

          if (found) {
            await env.DB.prepare(`
              DELETE FROM memories
              WHERE memory_key = ?
            `).bind(found.memory_key).run();

            reply = "حاضر ❤️ نسيت المعلومة اللي طلبتها.";
          } else {
            reply = "مش لاقية المعلومة دي في ذاكرتي.";
          }

        // حفظ أو تحديث معلومة
        } else if (rememberMatch) {
          const memory = extractMemory(message);

          if (memory) {
            // إزالة السجلات القديمة الخاصة باللون فقط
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
              "حاضر ❤️ حدّثت المعلومة في ذاكرتي: " +
              memory.value;
          } else {
            reply =
              "قولي المعلومة بالطريقة دي: افتكري إن لوني المفضل أزرق.";
          }

        } else {
          const allMemories = await getAllMemories(env);

          const savedMemory = allMemories
            .map(item => item.memory_value)
            .join("، ");

          // استرجاع الذاكرة
          if (
            /فاكر|فاكرة|فاكره|تتذكر|تذكري|ذاكرتك|حفظتي|حفظتِ|ماذا تتذكرين|ايه اللي حفظتيه|إيه اللي حفظتيه/i.test(message)
            && savedMemory
          ) {
            reply = "فاكرة إنك قلتلي: " + savedMemory;

          } else {
            // فهم المتابعة داخل المحادثة
            const isFollowUp =
              /طب ليه|ليه|إزاي|ازاي|وضح|كمل|وبعدين|تقصد إيه|ماذا تقصد/i.test(message);

            if (isFollowUp && lastUserMessage) {
              const previous =
                lastUserMessage.content.toLowerCase();

              if (
                previous.includes("البرمجة") ||
                previous.includes("برمجة")
              ) {
                reply =
                  "ابدأ بالأساسيات ❤️ أنصحك تمشي بالترتيب ده:\n" +
                  "1- تعلم HTML لبناء صفحات الويب.\n" +
                  "2- تعلم CSS لتصميم الصفحات.\n" +
                  "3- تعلم JavaScript لإضافة التفاعل.\n" +
                  "4- نفّذ مشروع صغير بنفسك.\n" +
                  "وأنا أقدر أمشي معاك خطوة بخطوة.";
              } else {
                reply =
                  "فاكرة إننا كنا بنتكلم عن: " +
                  lastUserMessage.content +
                  "\nقولّي الجزء اللي عايز تكمل فيه، وأنا أساعدك ❤️";
              }
            } else {
              reply = sokaraBrain(message);
            }
          }
        }

        // حفظ الرسائل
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
          brainReady: true
        });

      } catch (error) {
        return json({
          error: "Server error",
          details: error.message
        }, 500);
      }
    }

    // سجل المحادثة
    if (
      request.method === "GET" &&
      url.pathname === "/api/history"
    ) {
      if (!env.DB) {
        return json({ error: "Database not connected" }, 503);
      }

      const conversationId =
        url.searchParams.get("conversationId");

      if (!conversationId) {
        return json(
          { error: "conversationId required" },
          400
        );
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
        return json(
          { error: "Could not load history" },
          500
        );
      }
    }

    // عرض ملفات الموقع
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return json(
      { error: "Assets binding missing" },
      500
    );
  }
};
