# Sokara AI removal notes

## What changed
- Removed the Cloudflare Workers AI binding from `wrangler.jsonc`.
- Removed model IDs, fallback model selection, and direct `env.AI.run(...)` calls.
- Replaced the shared inference function with an internal adapter placeholder that clearly reports that the independent brain is not connected.
- Disabled AI image editing/generation endpoints with an explicit 503 response.
- Updated model/brain status endpoints and documentation to report no provider.
- Disabled the scheduled AI initiative run until the independent brain is ready.

## What remains
- Arabic UI, static assets, D1 binding and schema files, authentication/session logic, permissions, memory storage, conversations, and non-AI routes.

## Expected temporary limitations
- Chat responses, agent reasoning, planning, code analysis, learning/quiz generation, phone-screen interpretation, proactive AI initiatives, and AI image generation/editing will not work until a model is connected through the internal adapter.
- This is a provider detachment, not a replacement model and not model training.

## Safety
No database ID, D1 schema, owner token, authentication middleware, session validation, or phone OS permission was intentionally changed.
