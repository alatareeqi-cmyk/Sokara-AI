import { getAIReply } from "./worker.js";
const questions = {
  javascript: "في JavaScript: ما ناتج const a={x:1}; const b=a; b.x=2; console.log(a.x)؟ أجيبي بالرقم فقط.",
  python: "في Python: ما ناتج print([x*x for x in range(3)])؟ أجيبي بالقائمة فقط."
};
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/evaluate") return new Response("Not found", {status:404});
    if (!env.EVAL_KEY || request.headers.get("Authorization") !== "Bearer " + env.EVAL_KEY) return new Response("Unauthorized", {status:401});
    let body; try { body = await request.json(); } catch { return new Response("Bad request",{status:400}); }
    const question = questions[body.case];
    if (!question) return new Response("Unknown test",{status:400});
    const isolated = {
      AI: env.AI,
      DB: { prepare: () => ({ all: async () => ({results:[]}) }) },
      ASSETS: { fetch: req => env.ASSETS.fetch(new Request(new URL(req.url).origin + "/encyclopedia.json")) }
    };
    try {
      const answer = await getAIReply(isolated, question, [], [], "");
      return Response.json({answer}, {headers:{"Cache-Control":"no-store"}});
    } catch { return new Response("Evaluation failed",{status:502}); }
  }
};