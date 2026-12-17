// Cloudflare R2 (S3-compatible) storage for pictures.
// When R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET are set, every new picture is stored in R2
// and the database keeps only its record (name, type, size). URLs stay /files/<id>.<ext>: the server reads the picture
// from R2, resizes it for the width asked and Cloudflare caches the answer – so links never change.
// Without these variables pictures stay in the database as before.
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';

const env = () => ({
  account: process.env.R2_ACCOUNT_ID || '', key: process.env.R2_ACCESS_KEY_ID || '', secret: process.env.R2_SECRET_ACCESS_KEY || '',
  bucket: process.env.R2_BUCKET || '', endpoint: process.env.R2_ENDPOINT || '',   // R2_ENDPOINT only for other S3 services / tests
});
export const r2Enabled = () => { const e = env(); return !!(e.key && e.secret && e.bucket && (e.account || e.endpoint)); };

let client = null, clientFor = '';
function s3() {
  const e = env();
  const sig = `${e.account}|${e.key}|${e.endpoint}`;
  if (!client || clientFor !== sig) {
    client = new S3Client({
      region: 'auto', endpoint: e.endpoint || `https://${e.account}.r2.cloudflarestorage.com`, forcePathStyle: true,
      credentials: { accessKeyId: e.key, secretAccessKey: e.secret }, maxAttempts: 3,
    });
    clientFor = sig;
  }
  return client;
}
export const r2Key = (id, ext) => `files/${id}.${ext}`;
/** ready-made smaller copies kept next to each picture, so a public CDN address (R2_PUBLIC_URL) can serve them directly */
export const SIZE_W = [200, 400, 600, 800, 1200, 1600];
export const r2SizeKey = (id, w) => `files/${id}-w${w}.webp`;
export const r2AllKeys = (id, ext) => [r2Key(id, ext), ...SIZE_W.map((w) => r2SizeKey(id, w))];

export async function r2Put(key, data, mime) {
  await s3().send(new PutObjectCommand({ Bucket: env().bucket, Key: key, Body: data, ContentType: mime, CacheControl: 'public, max-age=31536000, immutable' }));
}
/** the picture, or null when it is not in the bucket */
export async function r2Get(key) {
  try {
    const r = await s3().send(new GetObjectCommand({ Bucket: env().bucket, Key: key }));
    return Buffer.from(await r.Body.transformToByteArray());
  } catch (e) {
    if (e?.name === 'NoSuchKey' || e?.$metadata?.httpStatusCode === 404) return null;
    throw e;
  }
}
export async function r2Delete(keys) {
  for (let i = 0; i < keys.length; i += 1000) {
    const part = keys.slice(i, i + 1000);
    if (part.length) await s3().send(new DeleteObjectsCommand({ Bucket: env().bucket, Delete: { Objects: part.map((Key) => ({ Key })), Quiet: true } }));
  }
}
/** quick check for the admin: write, read back and delete a tiny object */
export async function r2Test() {
  const key = `files/_test_${Date.now()}.txt`;
  await r2Put(key, Buffer.from('ok'), 'text/plain');
  const back = await r2Get(key);
  await r2Delete([key]);
  return back?.toString() === 'ok';
}
