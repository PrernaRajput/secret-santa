import { describe, expect, it } from 'vitest';
import { participantFormSchema, wishlistUrlSchema } from '../addressParser';

describe('optional Amazon wishlist link', () => {
  const form = {
    name: 'Test Participant',
    address: {
      line1: '12 Test Street', line2: '', landmark: '', city: 'Delhi',
      state: 'Delhi', postalCode: '110001', phone: '9999999999',
    },
    hobbies: ['Reading'],
  };

  it('allows existing profiles and submissions without a wishlist', () => {
    expect(participantFormSchema.safeParse(form).success).toBe(true);
    expect(participantFormSchema.parse({ ...form, amazonWishlistUrl: '  ' }).amazonWishlistUrl).toBe('');
  });

  it('preserves and trims a shareable wishlist URL', () => {
    const url = 'https://www.amazon.in/hz/wishlist/ls/EXAMPLE?ref_=wl_share';
    expect(participantFormSchema.parse({ ...form, amazonWishlistUrl: ` ${url} ` }).amazonWishlistUrl).toBe(url);
  });

  it.each([
    'not a link', 'www.amazon.in/hz/wishlist/ls/EXAMPLE', 'https://',
    'javascript:alert(1)', 'data:text/html,test', 'ftp://amazon.in/list',
    'https:amazon.in/list', 'https://amazon.in/my list',
    'https://user:password@amazon.in/list', `https://amazon.in/${'a'.repeat(2048)}`,
  ])('rejects malformed or unsafe URL: %s', (url) => {
    expect(wishlistUrlSchema.safeParse(url).success).toBe(false);
  });
});
