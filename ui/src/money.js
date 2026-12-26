export const money = (amount, currency) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency }).format(
    amount,
  );
