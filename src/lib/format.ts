export function formatCurrency(value: number) {
  return `￥${value}`;
}

export function formatDateTime(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}
