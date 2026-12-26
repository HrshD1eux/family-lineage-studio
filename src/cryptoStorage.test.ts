import { describe, expect, it } from 'vitest';
import { decryptProject, encryptProject } from './cryptoStorage';
import { createInitialProject } from './sampleData';

describe('cryptoStorage', () => {
  it('encrypts and decrypts a FamilyProject round-trip with AES-256-GCM', async () => {
    const project = createInitialProject();
    project.surname = 'Verma';
    project.paternal.primary.name = 'Shri Mohan Verma';

    const encrypted = await encryptProject(project, 'correct-horse-battery-staple');
    const envelope = JSON.parse(encrypted);
    expect(envelope.format).toBe('FTREE1');
    expect(envelope.alg).toBe('AES-256-GCM');
    expect(envelope.kdf).toBe('PBKDF2-SHA256');
    expect(encrypted).not.toContain('Mohan Verma');

    const decrypted = await decryptProject(encrypted, 'correct-horse-battery-staple');
    expect(decrypted.surname).toBe('Verma');
    expect(decrypted.paternal.primary.name).toBe('Shri Mohan Verma');
  });

  it('rejects wrong passphrases, tampered envelopes, and invalid formats', async () => {
    const project = createInitialProject();
    const encrypted = await encryptProject(project, 'strong-passphrase-123');

    await expect(decryptProject(encrypted, 'wrong-passphrase')).rejects.toThrow();
    await expect(decryptProject(JSON.stringify({ format: 'OTHER' }), 'strong-passphrase-123')).rejects.toThrow(
      'Not a valid encrypted .ftree file.'
    );

    const parsed = JSON.parse(encrypted);
    parsed.iv = 'AAAA'; // invalid 3-byte IV
    await expect(decryptProject(JSON.stringify(parsed), 'strong-passphrase-123')).rejects.toThrow(
      'Corrupted .ftree cryptographic envelope.'
    );
  });
});
