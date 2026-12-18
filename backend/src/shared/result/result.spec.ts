import { combine, err, ok } from './result';

describe('Result (ROP)', () => {
  it('ok wraps value and maps', () => {
    const r = ok(2).map((n) => n * 3);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toBe(6);
  });

  it('err propagates through map and andThen', () => {
    const r = err('boom').map((n: number) => n * 2).andThen(() => ok(1));
    expect(r.err).toBe(true);
    if (r.err) expect(r.error).toBe('boom');
  });

  it('mapErr transforms error', () => {
    const r = err('bad').mapErr((e) => `x:${e}`);
    expect(r.err).toBe(true);
    if (r.err) expect(r.error).toBe('x:bad');
  });

  it('unwrap and unwrapOr behave correctly', () => {
    expect(ok(10).unwrap()).toBe(10);
    const bad: import('./result').Result<number, string> = err('e');
    expect(bad.unwrapOr(5)).toBe(5);
  });

  it('combine returns first error or all values', () => {
    const good = combine([ok(1), ok(2)]);
    expect(good.ok).toBe(true);
    if (good.ok) expect(good.value).toEqual([1, 2]);

    const bad = combine([ok(1), err('nope'), ok(3)]);
    expect(bad.err).toBe(true);
    if (bad.err) expect(bad.error).toBe('nope');
  });
});
