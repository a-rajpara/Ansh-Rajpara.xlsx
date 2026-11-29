const fs = require('fs');
const { webcrypto } = require('crypto');

async function decrypt() {
  const raw = fs.readFileSync('payload.txt', 'utf8').trim();
  const d = Buffer.from(raw, 'base64');

  const keyMaterial = await webcrypto.subtle.importKey(
    'raw',
    new TextEncoder().encode('aboutsujay'),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const key = await webcrypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: d.slice(0, 16),
      iterations: 600000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const html = await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: d.slice(16, 28) },
    key,
    d.slice(28)
  );

  fs.writeFileSync(
    'index-unlocked.html',
    new TextDecoder().decode(html)
  );

  console.log('Success! Portfolio decrypted.');
}

decrypt().catch(console.error);