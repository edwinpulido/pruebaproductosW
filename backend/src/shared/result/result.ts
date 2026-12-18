export type Result<T, E = Error> = Ok<T, E> | Err<T, E>;

export class Ok<T, E = never> {
  readonly ok = true as const;
  readonly err = false as const;

  constructor(public readonly value: T) {}

  map<U>(fn: (value: T) => U): Result<U, E> {
    return ok(fn(this.value));
  }

  mapErr<F>(_fn: (error: E) => F): Result<T, F> {
    return ok(this.value);
  }

  andThen<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    return fn(this.value);
  }

  unwrap(): T {
    return this.value;
  }

  unwrapOr(_fallback: T): T {
    return this.value;
  }
}

export class Err<T = never, E = Error> {
  readonly ok = false as const;
  readonly err = true as const;

  constructor(public readonly error: E) {}

  map<U>(_fn: (value: T) => U): Result<U, E> {
    return err(this.error);
  }

  mapErr<F>(fn: (error: E) => F): Result<T, F> {
    return err(fn(this.error));
  }

  andThen<U>(_fn: (value: T) => Result<U, E>): Result<U, E> {
    return err(this.error);
  }

  unwrap(): never {
    throw this.error instanceof Error ? this.error : new Error(String(this.error));
  }

  unwrapOr(fallback: T): T {
    return fallback;
  }
}

export const ok = <T>(value: T): Ok<T, never> => new Ok(value);
export const err = <E>(error: E): Err<never, E> => new Err(error);

export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

export const combine = <T, E>(results: Result<T, E>[]): Result<T[], E> => {
  const values: T[] = [];
  for (const r of results) {
    if (r.err) return err(r.error);
    values.push(r.value);
  }
  return ok(values);
};
