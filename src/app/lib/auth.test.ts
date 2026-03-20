import { beforeEach, describe, expect, it } from 'vitest';
import { auth } from './auth';

describe('auth', () => {
  beforeEach(async () => {
    await auth.clear();
  });

  it('saves token and user into localStorage in browser mode', async () => {
    await auth.save({
      userId: 'user-1',
      email: 'test@example.com',
      access_token: 'token-123',
    });

    expect(await auth.token()).toBe('token-123');
    expect(await auth.user()).toEqual({
      userId: 'user-1',
      email: 'test@example.com',
    });
    expect(await auth.isLoggedIn()).toBe(true);
  });

  it('clears persisted auth state', async () => {
    await auth.save({
      userId: 'user-1',
      email: 'test@example.com',
      access_token: 'token-123',
    });

    await auth.clear();

    expect(await auth.token()).toBeNull();
    expect(await auth.user()).toBeNull();
    expect(await auth.isLoggedIn()).toBe(false);
  });
});
