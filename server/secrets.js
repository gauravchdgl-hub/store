// Secret keys come from environment variables (Hostinger → Web app → Environment variables).
// If an env var is set it always wins over the value typed in the admin, and the admin
// only shows "set in environment". Secrets are never sent to the browser.
export const ENV_SECRETS = {
  stripe_secret: 'STRIPE_SECRET_KEY', stripe_webhook: 'STRIPE_WEBHOOK_SECRET',
  smtp_host: 'SMTP_HOST', smtp_port: 'SMTP_PORT', smtp_user: 'SMTP_USER', smtp_pass: 'SMTP_PASS', smtp_from: 'SMTP_FROM',
  meta_capi_token: 'META_CAPI_TOKEN', track17_key: 'TRACK17_KEY', tracking_push_secret: 'TRACKING_PUSH_SECRET',
  wa_token: 'WHATSAPP_TOKEN', wa_phone_id: 'WHATSAPP_PHONE_ID', wa_waba_id: 'WHATSAPP_WABA_ID', wa_verify_token: 'WHATSAPP_VERIFY_TOKEN', wa_app_secret: 'WHATSAPP_APP_SECRET',
  sms_provider: 'SMS_PROVIDER', twilio_sid: 'TWILIO_ACCOUNT_SID', twilio_token: 'TWILIO_AUTH_TOKEN', twilio_from: 'TWILIO_FROM',
  vonage_key: 'VONAGE_API_KEY', vonage_secret: 'VONAGE_API_SECRET', vonage_from: 'VONAGE_FROM', sms_http_url: 'SMS_HTTP_URL', sms_http_token: 'SMS_HTTP_TOKEN',
  ai_provider: 'AI_PROVIDER', ai_key: 'AI_API_KEY', ai_model: 'AI_MODEL', ai_base_url: 'AI_BASE_URL',
  api_app_key: 'APP_API_KEY',
  shipglobal_user: 'SHIPGLOBAL_EMAIL', shipglobal_pass: 'SHIPGLOBAL_PASSWORD',
  paypal_client_id: 'PAYPAL_CLIENT_ID', paypal_secret: 'PAYPAL_CLIENT_SECRET', paypal_webhook_id: 'PAYPAL_WEBHOOK_ID',
  cashfree_app_id: 'CASHFREE_APP_ID', cashfree_secret: 'CASHFREE_SECRET_KEY',
};
// these are never shown back in the admin (only "••••")
export const SECRET_KEYS = ['stripe_secret', 'stripe_webhook', 'meta_capi_token', 'smtp_pass', 'track17_key', 'tracking_push_secret',
  'wa_token', 'wa_app_secret', 'wa_verify_token', 'twilio_token', 'vonage_secret', 'sms_http_token', 'ai_key', 'api_app_key', 'shipglobal_pass', 'paypal_secret', 'cashfree_secret'];
export const fromEnv = () => Object.entries(ENV_SECRETS).filter(([, e]) => process.env[e]).map(([k]) => k);
export function applyEnv(S) { for (const [k, e] of Object.entries(ENV_SECRETS)) if (process.env[e]) S[k] = process.env[e]; return S; }
