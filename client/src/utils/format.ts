const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
const longDate = new Intl.DateTimeFormat("en-PH", { dateStyle: "long" });
const dateTime = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short" });
const shortDate = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" });

export const formatFee = (amount: number) => (amount === 0 ? "Free" : peso.format(amount));
export const formatPeso = (amount: number) => peso.format(amount);
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => shortDate.format(new Date(iso));

/** For plain YYYY-MM-DD values. Adding a time keeps the browser from shifting the day. */
export const formatBirthDate = (date: string) => longDate.format(new Date(`${date}T00:00:00`));

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

export const fullName = (person: { firstName: string; middleName: string | null; lastName: string }) =>
  [person.firstName, person.middleName, person.lastName].filter(Boolean).join(" ");
