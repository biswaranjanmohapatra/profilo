/** Checks the contact form. Returns { field: message } for every field that needs attention. */
export function validateMessage({ name = '', email = '', subject = '', message = '' }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Enter your name, so I know who is writing.';
  if (!email.trim()) errors.email = 'Enter your email address, so I can reply.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'This address looks incomplete. It needs an @ and a domain, like name@example.com.';
  if (!subject.trim()) errors.subject = 'Add a subject, a few words are enough.';
  if (message.trim().length < 10) errors.message = message.trim() ? 'Write a little more, at least 10 characters.' : 'Write your message.';
  return errors;
}
