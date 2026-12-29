import { describe, expect, it } from 'vitest';
import { hashPin, verifyPin } from '../pin';

describe('PIN security helper', () => {
  it('hashes and verifies a 4-digit PIN', async () => {
    const hashed = await hashPin('2911');
    expect(hashed).not.toBe('2911');
    expect(await verifyPin('2911', hashed)).toBe(true);
    expect(await verifyPin('0000', hashed)).toBe(false);
    expect(await verifyPin('29', hashed)).toBe(false);
  });

  it('allows access when no hash is configured', async () => {
    expect(await verifyPin('1234', null)).toBe(true);
  });
});
