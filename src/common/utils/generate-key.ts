import * as crypto from 'crypto';

export function generateEncryptionKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

if (require.main === module) {
  const key = generateEncryptionKey();
  console.log('Generated encryption key:');
  console.log(`PHONE_ENCRYPTION_KEY=${key}`);
  console.log('\nCopy this to your .env file');
}