import { formatCep, formatCpf, formatPhone, isValidCpf, onlyDigits } from './br-format';

describe('br-format', () => {
  it('onlyDigits tira a máscara e aceita null', () => {
    expect(onlyDigits('(11) 91234-5678')).toBe('11912345678');
    expect(onlyDigits(null)).toBe('');
  });

  it('formatCep', () => {
    expect(formatCep('01310100')).toBe('01310-100');
    expect(formatCep('0131')).toBe('0131');
    expect(formatCep('01310-1009999')).toBe('01310-100');
  });

  it('formatCpf vai montando a máscara enquanto digita', () => {
    expect(formatCpf('529')).toBe('529');
    expect(formatCpf('5299822')).toBe('529.982.2');
    expect(formatCpf('52998224725')).toBe('529.982.247-25');
  });

  it('formatPhone distingue celular (9 dígitos) de fixo (8 dígitos)', () => {
    expect(formatPhone('11912345678')).toBe('(11) 91234-5678');
    expect(formatPhone('1133334444')).toBe('(11) 3333-4444');
    expect(formatPhone('1')).toBe('(1');
    expect(formatPhone('')).toBe('');
  });

  it('isValidCpf confere os dígitos verificadores', () => {
    expect(isValidCpf('529.982.247-25')).toBeTrue();
    expect(isValidCpf('529.982.247-24')).toBeFalse();
    expect(isValidCpf('111.111.111-11')).toBeFalse();
    expect(isValidCpf('123')).toBeFalse();
  });
});
