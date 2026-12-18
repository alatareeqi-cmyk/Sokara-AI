
# Sokara AI – سُكّرة

مساعد ذكاء اصطناعي شخصي باللغة العربية.

## Version
Sokara AI V2

## Features
- Arabic Egyptian AI assistant.
- Workers AI integration.
- Long-term memory using Cloudflare D1.
- Conversation history.
- Previous conversation context.
- Conversation library.
- Individual memory deletion.
- Voice input using browser speech recognition.
- Voice output using browser speech synthesis.
- Mobile-first Arabic interface.

## Project Files
- index.html: Main user interface.
- worker.js: AI backend and API.
- schema.sql: Database schema.
- wrangler.jsonc: Cloudflare configuration.
- .assetsignore: Static asset exclusions.
- sokara-avatar.png: Assistant avatar.
- sokara.png: Brand image.

## Cloudflare Bindings

### D1
Binding:
DB

Database:
Sokara-Memory

### Workers AI
Binding:
AI

### Static Assets
Binding:
ASSETS

## AI Model
@cf/google/gemma-4-26b-a4-it

## API Endpoints

GET /api/health

POST /api/chat

GET /api/history?conversationId=ID

GET /api/conversations

DELETE /api/conversations/ID

GET /api/memories

DELETE /api/memories/KEY

POST /api/memories/clear

## Deployment

Deploy through the connected Cloudflare Workers project.

Keep the existing D1 database and its data.

Do not recreate the database when updating the application.

## Important

The browser voice features depend on device and browser support.

Conversation and memory APIs currently require appropriate server-side access protection before exposing the service publicly.

Sokara AI V2 – Personal AI Assistant.
