const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

const decimalFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatInr(value: number) {
  return currencyFormatter.format(value);
}

export function formatNumber(value: number) {
  return decimalFormatter.format(value);
}

export function formatPercent(value: number) {
  return `${decimalFormatter.format(value)}%`;
}

export function formatCompactIndian(value: number) {
  if (Math.abs(value) >= 10000000) {
    return `${decimalFormatter.format(value / 10000000)}Cr`;
  }

  if (Math.abs(value) >= 100000) {
    return `${decimalFormatter.format(value / 100000)}L`;
  }

  if (Math.abs(value) >= 1000) {
    return `${decimalFormatter.format(value / 1000)}K`;
  }

  return integerFormatter.format(value);
}

export function formatCrore(value: number) {
  return `${decimalFormatter.format(value)} Cr`;
}

export function formatRatio(value: number) {
  return decimalFormatter.format(value);
}
