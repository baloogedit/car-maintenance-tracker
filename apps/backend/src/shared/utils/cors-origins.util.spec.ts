import {parseCorsOrigins} from './cors-origins.util';

describe('parseCorsOrigins', () => {
  it('ures vagy hianyzo ertek: barmely origin', () => {
    expect(parseCorsOrigins(undefined)).toBe(true);
    expect(parseCorsOrigins(' , ')).toBe(true);
  });

  it('vesszovel elvalasztott lista, szokozok nelkul', () => {
    expect(parseCorsOrigins('http://localhost:8081, https://app.pelda.ro')).toEqual([
      'http://localhost:8081',
      'https://app.pelda.ro',
    ]);
  });
});
