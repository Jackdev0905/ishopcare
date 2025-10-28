import * as crypto from 'crypto';

export class PhoneUtils {
  private static getEncryptionKey(): Buffer {
    const key = process.env.PHONE_ENCRYPTION_KEY;
    if (!key) {
      throw new Error('PHONE_ENCRYPTION_KEY environment variable is not set');
    }
    
    if (key.length === 64) {
      return Buffer.from(key, 'hex');
    }
    
    const keyBuffer = Buffer.from(key, 'utf8');
    if (keyBuffer.length !== 32) {
      throw new Error('PHONE_ENCRYPTION_KEY must be 32 bytes. Use a 64-character hex string or a 32-character UTF8 string.');
    }
    
    return keyBuffer;
  }

  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly IV_LENGTH = 16;
  private static readonly SALT_LENGTH = 64;
  private static readonly TAG_LENGTH = 16;
  private static readonly TAG_POSITION = this.SALT_LENGTH + this.IV_LENGTH;
  private static readonly ENC_POSITION = this.TAG_POSITION + this.TAG_LENGTH;

  static validatePhoneNumber(phone: string): boolean {
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Korean phone number validation
    const patterns = [
      /^010\d{8}$/, 
      /^01[016789]\d{7,8}$/, 
      /^02\d{7,8}$/, 
      /^0[3-6][1-5]\d{6,7}$/, 
      /^0504\d{7}$/,
    ];

    return patterns.some(pattern => pattern.test(cleanPhone));
  }

  static encryptPhone(phone: string): string {
    const key = this.getEncryptionKey();
    const cleanPhone = phone.replace(/\D/g, '');
    const salt = crypto.randomBytes(this.SALT_LENGTH);
    const iv = crypto.randomBytes(this.IV_LENGTH);
    
    const derivedKey = crypto.scryptSync(key, salt, 32);
    const cipher = crypto.createCipheriv(this.ALGORITHM, derivedKey, iv);
    
    const encrypted = Buffer.concat([
      cipher.update(cleanPhone, 'utf8'),
      cipher.final()
    ]);
    
    const tag = cipher.getAuthTag();
    
    return Buffer.concat([salt, iv, tag, encrypted]).toString('base64');
  }

  static decryptPhone(encryptedPhone: string): string {
    const key = this.getEncryptionKey();
    const buffer = Buffer.from(encryptedPhone, 'base64');
    
    const salt = buffer.subarray(0, this.SALT_LENGTH);
    const iv = buffer.subarray(this.SALT_LENGTH, this.TAG_POSITION);
    const tag = buffer.subarray(this.TAG_POSITION, this.ENC_POSITION);
    const encrypted = buffer.subarray(this.ENC_POSITION);
    
    const derivedKey = crypto.scryptSync(key, salt, 32);
    const decipher = crypto.createDecipheriv(this.ALGORITHM, derivedKey, iv);
    decipher.setAuthTag(tag);
    
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);
    
    return decrypted.toString('utf8');
  }

  static getLastFourDigits(phone: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    return cleanPhone.slice(-4);
  }

  // Test method to verify encryption/decryption works
  static testEncryption(): boolean {
    try {
      const testPhone = '01012345678';
      const encrypted = this.encryptPhone(testPhone);
      const decrypted = this.decryptPhone(encrypted);
      return testPhone === decrypted;
    } catch (error) {
      console.error('Encryption test failed:', error);
      return false;
    }
  }
}