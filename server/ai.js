// AI helper: one function, several providers. The key comes from env (AI_API_KEY) or the admin (kept on the server).
import { setting } from './store.js';

const DEFAULT_MODEL = { anthropic: 'claude-haiku-5-5', openai: 'gpt-4o-mini', gemini: 'gemini-3.5-flash-lite' };
export const aiReady = () => !!setting('ai_key') && setting('ai_enabled', '1') === '1';
export const aiProvider = () => (setting('ai_provider') || (String(setting('ai_key')).startsWith('sk-ant-') ? 'anthropic' : String(setting('ai_key')).startsWith('AIza') ? 'gemini' : 'openai')).toLowerCase();

/** messages: [{role:'user'|'assistant', content}] → reply text */
export async function aiChat(system, messages, { maxTokens = 600 } = {}) {
  const key = setting('ai_key');
  if (!key) throw new Error('No AI key');
  const provider = aiProvider();
  const model = setting('ai_model') || DEFAULT_MODEL[provider] || DEFAULT_MODEL.openai;
  const signal = AbortSignal.timeout(25000);
  if (provider === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`AI: ${j.error?.message || r.status}`);
    return (j.content || []).map((c) => c.text || '').join('').trim();
  }
  if (provider === 'gemini') {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, { method: 'POST', signal, headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: Math.max(maxTokens, 1024) } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`AI: ${j.error?.message || r.status}${r.status === 404 ? ` – model "${model}" not found; leave Model empty to use ${DEFAULT_MODEL.gemini}` : ''}`);
    return (j.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('').trim();
  }
  const base = setting('ai_base_url') || 'https://api.openai.com/v1';
  const r = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, { method: 'POST', signal, headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, ...messages] }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`AI: ${j.error?.message || r.status}`);
  return String(j.choices?.[0]?.message?.content || '').trim();
}
