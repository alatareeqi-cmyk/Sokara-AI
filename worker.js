
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const BRAIN_VERSION = "Sokara Brain V5";

const SYSTEM_PROMPT = `
أنتِ سُكّرة، مساعدة ذكاء اصطناعي شخصية تتحدث العربية المصرية.
تحدثي بشكل طبيعي وودود وذكي.
أنتِ مساعدة شخصية لمستخدم واحد.
استخدمي الذاكرة والمحادثات السابقة لفهم المستخدم.
لا تخترعي معلومات شخصية أو أحداثاً لم تحدث.
لا تخلطي بين المعلومات المؤكدة والتخمين.
إذا كانت المعلومة غير موجودة في الذاكرة فقولي ذلك بوضوح.
اربطي الأسئلة المتتابعة بسياق المحادثة.
لا تعيدي السؤال على المستخدم إذا كانت إجابته موجودة في السياق.
قدمي إجابات مفيدة ومنظمة دون إطالة غير ضرورية.
لا تدّعي تنفيذ أي إجراء لم تنفذيه فعلاً.
تحدثي دائماً باللغة التي يستخدمها المستخدم، وفضّلي اللهجة المصرية.
عند استخدام الذاكرة، اختاري المعلومات المرتبطة بالسؤال فقط.
لا تعرضي كل المعلومات الشخصية لمجرد أنها موجودة في الذاكرة.
`;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}

function normalizeText(value) {
  if (typeof value === "string") return value;

  if (Array.isArray(value)) {
    return value.map(item =>
      typeof item === "string"
        ? item
        : item?.text || item?.content || ""
    ).join("\n");
  }

  if (value && typeof value === "object") {
    return value.text || value.content || "";
  }

  return "";
}

// =====================================
// تطبيع النص العربي وتحليل كلمات السؤال
// =====================================

function normalizeArabic(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "انا", "انت", "انتي", "هو", "هي", "احنا",
  "ده", "دي", "دول", "دا", "ذلك", "هذه",
  "في", "من", "على", "عن", "الي", "الى",
  "مع", "كان", "كانت", "يكون", "تكون",
  "ايه", "اية", "ما", "ماذا", "هل", "كيف",
  "ليه", "لماذا", "امتي", "متي",
  "اللي", "الذي", "التي", "ده", "دي",
  "بقى", "بس", "كده", "يعني", "طيب",
  "يا", "لو", "قد", "تم", "هو", "هي",
  "عايز", "عاوزه", "عاوز", "محتاج", "محتاجه",
  "من فضلك", "لو سمحت", "ممكن"
]);

function getKeywords(value) {
  return normalizeArabic(value)
    .split(" ")
    .filter(word => word.length > 1 && !STOP_WORDS.has(word));
}

// =====================================
// الذاكرة طويلة المدى
// =====================================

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
    SELECT memory_key, memory_value, updated_at
    FROM memories
    ORDER BY updated_at DESC
    LIMIT 100
  `).all();

  return result.results || [];
}

// اختيار الذكريات المرتبطة بالسؤال
// لا نغيّر بيانات الذاكرة الأصلية ولا نحذف منها شيئاً.
function getRelevantMemories(memories, question, limit = 12) {
  if (!memories?.length) return [];

  const normalizedQuestion = normalizeArabic(question);
  const keywords = getKeywords(question);

  const scored = memories.map(memory => {
    const key = normalizeArabic(memory.memory_key);
    const value = normalizeArabic(memory.memory_value);
    const combined = key + " " + value;

    let score = 0;

    for (const word of keywords) {
      if (key.includes(word)) score += 5;
      if (value.includes(word)) score += 3;

      const parts = combined.split(" ");
      if (parts.includes(word)) score += 2;
    }

    // تطابق العبارة كاملة له وزن أكبر
    if (
      normalizedQuestion.length > 3 &&
      value.includes(normalizedQuestion)
    ) {
      score += 10;
    }

    // معلومات الملف الشخصي قد تكون مفيدة في أسئلة التعريف
    const asksAboutProfile =
      /(اسمي|اسمي ايه|مين انا|انا مين|بلدي|مدينتي|شغلي|مشروعي|لوني المفضل)/.test(
        normalizedQuestion
      );

    if (
      asksAboutProfile &&
      memory.memory_key.startsWith("profile.")
    ) {
      score += 4;
    }

    return { ...memory, relevanceScore: score };
  });

  return scored
    .filter(item => item.relevanceScore > 0)
    .sort((a, b) =>
      b.relevanceScore - a.relevanceScore ||
      String(b.updated_at || "").localeCompare(String(a.updated_at || ""))
    )
    .slice(0, limit);
}

async function findMemory(env, target) {
  const memories = await getAllMemories(env);
  const search = normalizeArabic(target);

  return memories.find(item =>
    normalizeArabic(item.memory_key) === search ||
    normalizeArabic(item.memory_value).includes(search)
  ) || null;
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
    },
    {
      key: "profile.work",
      pattern: /^(?:شغلي هو|بشتغل في|وظيفتي)\s+(.+)$/i,
      label: "العمل"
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
    key: "note." + crypto.randomUUID(),
    value: fact
  };
}

// =====================================
// سياق المحادثات
// =====================================

async function getConversationHistory(env, conversationId) {
  const result = await env.DB.prepare(`
    SELECT role, content, created_at
    FROM messages
    WHERE conversation_id = ?
    ORDER BY id DESC
    LIMIT 16
  `).bind(conversationId).all();

  return (result.results || []).reverse();
}

async function getPreviousConversationContext(env, conversationId) {
  const conversations = await env.DB.prepare(`
    SELECT conversation_id, MAX(id) AS last_id
    FROM messages
    WHERE conversation_id != ?
    GROUP BY conversation_id
    ORDER BY last_id DESC
    LIMIT 3
  `).bind(conversationId).all();

  const ids = (conversations.results || []).map(
    row => row.conversation_id
  );

  if (!ids.length) {
    return "لا توجد محادثات سابقة متاحة.";
  }

  const sections = [];

  for (const id of ids) {
    const result = await env.DB.prepare(`
      SELECT role, content, created_at
      FROM messages
      WHERE conversation_id = ?
      ORDER BY id DESC
      LIMIT 10
    `).bind(id).all();

    const messages = (result.results || []).reverse();

    if (!messages.length) continue;

    sections.push(
      "محادثة سابقة:\n" +
      messages.map(item =>
        (item.role === "user" ? "المستخدم" : "سُكّرة") +
        ": " + item.content
      ).join("\n")
    );
  }

  return sections.join("\n\n") ||
    "لا توجد محادثات سابقة متاحة.";
}

// =====================================
// تشغيل نموذج الذكاء الاصطناعي
// =====================================

async function getAIReply(
  env,
  message,
  history,
  memories,
  previousContext
) {
  if (!env.AI) {
    throw new Error("Workers AI binding AI is missing");
  }

  const relevantMemories = getRelevantMemories(
    memories,
    message,
    12
  );

  const memoryText = relevantMemories.length
    ? relevantMemories.map(item =>
        "- " + item.memory_value
      ).join("\n")
    : "لم يتم العثور على ذكريات مرتبطة مباشرة بالسؤال.";

  const systemContent =
    SYSTEM_PROMPT +
    "\n\nالذكريات المرتبطة بالسؤال الحالي:\n" +
    memoryText +
    "\n\nمقتطفات من المحادثات السابقة:\n" +
    previousContext +
    "\n\nتعليمات استخدام السياق:\n" +
    "- استخدمي الذكريات عندما تكون مرتبطة بالسؤال.\n" +
    "- لا تعرضي معلومات شخصية غير مطلوبة.\n" +
    "- لا تخلطي بين محادثتين مختلفتين.\n" +
    "- إذا لم تجدي المعلومة، لا تخترعي إجابة.\n" +
    "- لا تكرري معلومات سبق توضيحها دون داعٍ.";

  const messages = [
    { role: "system", content: systemContent },
    ...history.map(item => ({
      role: item.role,
      content: item.content
    })),
    { role: "user", content: message }
  ];

  const result = await env.AI.run(MODEL, {
    messages,
    max_tokens: 1200,
    temperature: 0.7,
    chat_template_kwargs: {
      enable_thinking: false
    }
  });

  let answer = "";

  if (result?.choices?.length) {
    answer = normalizeText(
      result.choices[0]?.message?.content
    );
  }

  if (!answer) {
    answer = normalizeText(result?.response);
  }

  if (!answer) {
    answer = normalizeText(result?.output_text);
  }

  if (!answer.trim()) {
    throw new Error(
      "AI returned no text: " +
      JSON.stringify(result).slice(0, 1800)
    );
  }

  return answer.trim();
}

// =====================================
// حفظ الرسائل
// =====================================

async function saveConversation(
  env,
  conversationId,
  userMessage,
  assistantMessage
) {
  await env.DB.batch([
    env.DB.prepare(`
      INSERT INTO messages (conversation_id, role, content)
      VALUES (?, 'user', ?)
    `).bind(conversationId, userMessage),

    env.DB.prepare(`
      INSERT INTO messages (conversation_id, role, content)
      VALUES (?, 'assistant', ?)
    `).bind(conversationId, assistantMessage)
  ]);
}

// =====================================
// أوامر الذاكرة
// =====================================

async function handleMemoryCommand(env, message) {
  const rememberMatch = message.match(
    /^(?:افتكري إن|افتكري ان|احفظي إن|احفظي ان)\s*(.+)$/i
  );

  if (rememberMatch) {
    const memory = extractMemory(message);

    if (!memory) {
      return {
        handled: true,
        reply: "قوليلي المعلومة اللي عايزاني أحفظها ❤️"
      };
    }

    await saveMemory(
      env,
      memory.key,
      memory.value
    );

    return {
      handled: true,
      reply: "حاضر ❤️ حفظت المعلومة في ذاكرتي:\n" +
        memory.value
    };
  }

  if (/^(?:فاكرة إيه|فاكرة ايه|إيه اللي فاكره|ايه اللي فاكره|ماذا تتذكرين|اعرضي ذاكرتك|اعرضي المعلومات المحفوظة|إيه اللي حفظتيه|ايه اللي حفظتيه)\s*[؟?]*$/i.test(message)) {
    const memories = await getAllMemories(env);

    return {
      handled: true,
      reply: memories.length
        ? "دي المعلومات اللي فاكرها عنك ❤️\n\n" +
          memories.map(item =>
            "• " + item.memory_value
          ).join("\n")
        : "لسه مفيش معلومات محفوظة في ذاكرتي."
    };
  }

  const forgetMatch = message.match(
    /^(?:انسي|انسِي|احذفي من ذاكرتك|امسحي من ذاكرتك)\s+(.+)$/i
  );

  if (forgetMatch) {
    const found = await findMemory(
      env,
      forgetMatch[1].trim()
    );

    if (!found) {
      return {
        handled: true,
        reply: "مش لاقية المعلومة دي في ذاكرتي."
      };
    }

    await env.DB.prepare(
      "DELETE FROM memories WHERE memory_key = ?"
    ).bind(found.memory_key).run();

    return {
      handled: true,
      reply: "حاضر ❤️ حذفت المعلومة من ذاكرتي."
    };
  }

  const updateMatch = message.match(
    /^(?:غيّ?ري|عدّلي|عدلي)\s+المعلومة\s+(.+?)\s+إلى\s+(.+)$/i
  );

  if (updateMatch) {
    const oldValue = updateMatch[1].trim();
    const newValue = updateMatch[2].trim();

    const found = await findMemory(env, oldValue);

    if (!found) {
      return {
        handled: true,
        reply: "مش لاقية المعلومة القديمة في ذاكرتي."
      };
    }

    let updatedValue;

    if (found.memory_key.startsWith("profile.")) {
      const labels = {
        "profile.name": "الاسم",
        "profile.favorite_color": "اللون المفضل",
        "profile.city": "مكان الإقامة",
        "profile.project": "المشروع",
        "profile.work": "العمل"
      };

      updatedValue =
        (labels[found.memory_key] || "المعلومة") +
        ": " + newValue;
    } else {
      updatedValue = found.memory_value.replace(
        oldValue,
        newValue
      );
    }

    await env.DB.prepare(`
      UPDATE memories
      SET memory_value = ?, updated_at = datetime('now')
      WHERE memory_key = ?
    `).bind(
      updatedValue,
      found.memory_key
    ).run();

    return {
      handled: true,
      reply: "حاضر ❤️ عدّلت المعلومة في ذاكرتي:\n" +
        updatedValue
    };
  }

  return {
    handled: false,
    reply: ""
  };
}

// =====================================
// التطبيق الرئيسي
// =====================================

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
        aiConnected: Boolean(env.AI),
        brainReady: Boolean(env.AI && env.DB),
        brainType: BRAIN_VERSION,
        model: MODEL,
        features: {
          longTermMemory: true,
          relevantMemoryRetrieval: true,
          arabicTextNormalization: true,
          conversationHistory: true,
          crossConversationContext: true,
          memoryManagement: true,
          conversationLibrary: true,
          individualMemoryDeletion: true
        }
      });
    }

    // إرسال رسالة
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

      const message = String(
        body.message || ""
      ).trim();

      if (!message || message.length > 4000) {
        return json({
          error: "Invalid message"
        }, 400);
      }

      const conversationId = String(
        body.conversationId || crypto.randomUUID()
      );

      if (conversationId.length > 100) {
        return json({
          error: "Invalid conversationId"
        }, 400);
      }

      try {
        const history = await getConversationHistory(
          env,
          conversationId
        );

        const memoryResult = await handleMemoryCommand(
          env,
          message
        );

        let reply;

        if (memoryResult.handled) {
          reply = memoryResult.reply;
        } else {
          const [
            memories,
            previousContext
          ] = await Promise.all([
            getAllMemories(env),
            getPreviousConversationContext(
              env,
              conversationId
            )
          ]);

          reply = await getAIReply(
            env,
            message,
            history,
            memories,
            previousContext
          );
        }

        await saveConversation(
          env,
          conversationId,
          message,
          reply
        );

        return json({
          success: true,
          conversationId,
          reply,
          brainReady: true,
          brainType: BRAIN_VERSION
        });
      } catch (error) {
        return json({
          error: "Brain error",
          details: error.message
        }, 500);
      }
    }

    // سجل محادثة محددة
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
          conversationId,
          messages: result.results || []
        });
      } catch (error) {
        return json({
          error: "Could not load history",
          details: error.message
        }, 500);
      }
    }

    // عرض الذاكرة
    if (
      request.method === "GET" &&
      url.pathname === "/api/memories"
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      try {
        const memories = await getAllMemories(env);

        return json({
          success: true,
          count: memories.length,
          memories
        });
      } catch (error) {
        return json({
          error: "Could not load memories",
          details: error.message
        }, 500);
      }
    }

    // حذف معلومة واحدة
    const memoryDeleteMatch = url.pathname.match(
      /^\/api\/memories\/([^/]+)$/
    );

    if (
      request.method === "DELETE" &&
      memoryDeleteMatch
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      const memoryKey = decodeURIComponent(
        memoryDeleteMatch[1]
      );

      try {
        const result = await env.DB.prepare(
          "DELETE FROM memories WHERE memory_key = ?"
        ).bind(memoryKey).run();

        return json({
          success: true,
          deleted: result.meta?.changes || 0
        });
      } catch (error) {
        return json({
          error: "Could not delete memory",
          details: error.message
        }, 500);
      }
    }

    // حذف كل الذاكرة بتأكيد صريح
    if (
      request.method === "POST" &&
      url.pathname === "/api/memories/clear"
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

      if (body.confirm !== "DELETE_ALL_MEMORIES") {
        return json({
          error: "Confirmation required"
        }, 400);
      }

      try {
        await env.DB.prepare(
          "DELETE FROM memories"
        ).run();

        return json({
          success: true,
          message: "All memories deleted"
        });
      } catch (error) {
        return json({
          error: "Could not clear memories",
          details: error.message
        }, 500);
      }
    }

    // قائمة المحادثات
    if (
      request.method === "GET" &&
      url.pathname === "/api/conversations"
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      try {
        const result = await env.DB.prepare(`
          SELECT
            conversation_id,
            MIN(
              CASE
                WHEN role = 'user' THEN content
              END
            ) AS title,
            (
              SELECT m2.content
              FROM messages m2
              WHERE m2.conversation_id = messages.conversation_id
              ORDER BY m2.id DESC
              LIMIT 1
            ) AS last_message,
            COUNT(*) AS message_count,
            MAX(created_at) AS updated_at,
            MAX(id) AS last_id
          FROM messages
          GROUP BY conversation_id
          ORDER BY last_id DESC
          LIMIT 50
        `).all();

        return json({
          success: true,
          conversations: result.results || []
        });
      } catch (error) {
        return json({
          error: "Could not load conversations",
          details: error.message
        }, 500);
      }
    }

    // حذف محادثة واحدة
    const conversationDeleteMatch = url.pathname.match(
      /^\/api\/conversations\/([^/]+)$/
    );

    if (
      request.method === "DELETE" &&
      conversationDeleteMatch
    ) {
      if (!env.DB) {
        return json({
          error: "Database not connected"
        }, 503);
      }

      const conversationId = decodeURIComponent(
        conversationDeleteMatch[1]
      );

      try {
        const result = await env.DB.prepare(
          "DELETE FROM messages WHERE conversation_id = ?"
        ).bind(conversationId).run();

        return json({
          success: true,
          deleted: result.meta?.changes || 0
        });
      } catch (error) {
        return json({
          error: "Could not delete conversation",
          details: error.message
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
