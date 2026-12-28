import { describe, it, expect } from 'vitest';

describe('test vitest matchObject', () => {
  it('should work with extra property', async () => {
    const actual = { id: 'a', name: 'b', stacks: [] };
    const expected = { id: 'a', name: 'b' };
    
    expect(actual).toMatchObject(expected);
  });

  it('should work without stack', async () => {
    const actual = { id: 'a', name: 'b' };
    const expected = { id: 'a', name: 'b' };
    
    expect(actual).toMatchObject(expected);
  });
});
