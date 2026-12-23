export function maskContacts(text: string): string {
  return text.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, value => 'x'.repeat(value.length))
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, value => value.replace(/\S/g, 'x'));
}
