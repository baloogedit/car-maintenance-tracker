import {isCommonPassword} from './common-password.util';

describe('isCommonPassword', () => {
  it('a listaban levo jelszot kis-nagybetutol fuggetlenul felismeri', () => {
    expect(isCommonPassword('password1234')).toBe(true);
    expect(isCommonPassword('Jelszo123456')).toBe(true);
    expect(isCommonPassword(' QWERTZUIOP123 ')).toBe(true);
  });

  it('az egy karakterbol allo jelszo is gyakorinak szamit', () => {
    expect(isCommonPassword('aaaaaaaaaaaa')).toBe(true);
  });

  it('egy szokatlan jelszot elfogad', () => {
    expect(isCommonPassword('lila-traktor-szerviz-2026')).toBe(false);
  });
});
