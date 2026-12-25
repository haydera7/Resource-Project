export function normalizeBankText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeInstitutionKey(bankName: string): string {
  return normalizeBankText(bankName).toLowerCase();
}

export function normalizeAccountNumber(value: string): string {
  return normalizeBankText(value);
}

export function containsMarkup(value: string): boolean {
  return /[<>]/.test(value);
}
