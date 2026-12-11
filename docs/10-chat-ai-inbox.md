# 10. Chat, AI assistant and Inbox

## What customers see
Every page has a chat bubble at the bottom right.

- **Greeting:** signed-in customers are greeted by name ("Hi Sachin! Namaste! 👋 …").
- **Quick buttons:** Track my order · Shipping · Returns · Talk to a person.
- **The store assistant answers straight away.** It can help with:
  - products, shown as cards with price and stock,
  - shipping to the customer's country,
  - returns, payment and your FAQ,
  - **order status**: their own orders when signed in, or for guests the order number + e-mail.

**Talk to a person**
- **Signed-in customers:** their name, e-mail and phone are attached to the chat automatically. Nothing to type.
- **Guests:** a short form asks for their name and an e-mail or phone / WhatsApp number, so your team can get back to them.
- After that, the chat waits for your team. You get a 🔔 alert and an e-mail.

## Admin → Inbox
- **Chats:** website chats and WhatsApp messages.
  - Filter by status: All, Waiting for team, Assistant, Closed. Search by name, e-mail, phone or text.
  - Each chat shows the customer's e-mail (click to mail), phone (click to call), a **WhatsApp** link, and their customer profile and orders.
  - **Reply** in the box. Website chat customers see the reply in the bubble and also get it by e-mail. WhatsApp customers get it on WhatsApp.
  - **Let the assistant answer** hands the chat back to the bot. **Close** ends it.
- **Contact form:** messages from `/pages/contact`, with a reply button.
- **Chat & AI settings:**
  - chat on/off, the bubble on every page, "Let the store assistant answer first", "Assistant also answers WhatsApp messages",
  - greeting,
  - **FAQ:** `Q:` on one line, `A:` on the next, an empty line between questions. The assistant uses these answers.
  - **AI provider, key and model**, with **Save & test AI**.

## AI providers
Without a key, the assistant still works with simple rules: FAQ, product search, order status, shipping and returns. With a key it understands any question, but it only uses your real store data (products, prices, stock, shipping, the customer's own orders, FAQ). It never invents prices.

| Provider | Key from | Model (leave empty for default) |
|---|---|---|
| Google Gemini | aistudio.google.com → Get API key | default `gemini-3.5-flash-lite` (fast and cheap) |
| OpenAI | platform.openai.com → API keys | default set in code |
| Anthropic (Claude) | console.anthropic.com → API keys | default `claude-haiku-5-5` |

Put the key in Hostinger as `AI_API_KEY` (and `AI_PROVIDER`, plus `AI_MODEL` if you want a specific model), or type it in the settings card.

**Save & test AI** sends a test question. If it fails, the real reason is shown, for example a wrong key, an unknown model, or quota used up. See [Troubleshooting](14-troubleshooting.md#ai-test-fails).

## WhatsApp inbox
Set up the WhatsApp webhook ([guide 6](06-notifications.md#4-incoming-messages-inbox)). Messages that customers send to your WhatsApp number then appear in the Inbox:
- The assistant answers them, if that is switched on.
- You can reply from the Inbox.
