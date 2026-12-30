const UNIT_LABELS: Record<string, string> = {
  confirm: 'Confirm unit',
  'confirm unit': 'Confirm unit',
  kg: '/ kg',
  pack: '/ pack',
  bottle: '/ bottle',
  can: '/ can',
  piece: '/ piece',
  container: '/ container',
  unit: '',
};

export function formatRiel(value: number): string {
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  return `${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  }).format(value)}៛`;
}

export function formatUnit(unit: string): string {
  if (unit in UNIT_LABELS) return UNIT_LABELS[unit];
  return `/ ${unit}`;
}
