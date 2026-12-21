const money = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export const formatMoney = (value) => money.format(Number(value));
export const formatNumber = (value) => Number(value).toLocaleString();

