import { profile } from '../data/profile.js';

/*
 * With VITE_CONTACT_ENDPOINT set, the form posts to that address and success is only reported
 * after the service has answered that it accepted the message. Without it, the form hands the
 * message to the visitor's own email app and says so.
 */
export const endpoint = import.meta.env?.VITE_CONTACT_ENDPOINT || '';

export function composeMail({ name, email, subject, message }) {
  const body = `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
}

export async function sendMessage(values, url = endpoint) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(values),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`The form service answered ${response.status}`);
}
