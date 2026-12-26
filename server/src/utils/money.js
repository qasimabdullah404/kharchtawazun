export const CURRENCIES = ["PKR"]; // add more here later
export const toMinor = (amount) => Math.round(amount * 100);
export const fromMinor = (minor) => minor / 100;
