import type { Storage } from "./vehicle";

export const contactLabels = {
  name: "Name",
  email: "Email",
  phone: "Phone",
  city: "Home city",
};
export type Contact = Record<keyof typeof contactLabels, string>;
export const emptyContact: Contact = {
  name: "",
  email: "",
  phone: "",
  city: "",
};
const key = "voltpilot.driver.v1";

export function contactError(fields: Contact) {
  const email = fields.email.trim();
  const phone = fields.phone.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Check your email address or leave it blank.";
  if (
    phone &&
    (!/^\+?[0-9 ().-]+$/.test(phone) ||
      !/^[0-9]{5,15}$/.test(phone.replace(/\D/g, "")))
  )
    return "Use 5–15 phone digits or leave the field blank.";
  return "";
}

export function contactStore(storage: Storage) {
  return {
    async read(): Promise<Contact | null> {
      const raw = await storage.getItem(key);
      if (raw === null) return null;
      const data = JSON.parse(raw);
      const fields = { ...emptyContact };
      for (const name of Object.keys(fields) as (keyof Contact)[]) {
        if (typeof data?.[name] !== "string")
          throw Error("Invalid driver details");
        fields[name] = data[name];
      }
      return fields;
    },
    async write(fields: Contact | null) {
      if (fields === null) return storage.removeItem(key);
      if (contactError(fields)) throw Error("Invalid driver details");
      const clean = { ...emptyContact };
      for (const name of Object.keys(clean) as (keyof Contact)[])
        clean[name] = fields[name].trim();
      if (!Object.values(clean).some(Boolean))
        throw Error("Empty driver details");
      await storage.setItem(key, JSON.stringify(clean));
    },
  };
}
