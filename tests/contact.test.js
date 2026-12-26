import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { profile } from '../src/data/profile.js';
import { composeMail, endpoint, sendMessage } from '../src/services/contact.js';
import { validateMessage } from '../src/utils/validate.js';

const good = { name: 'Asha Rao', email: 'asha@example.com', subject: 'Frontend role', message: 'We would like to talk to you about a role.' };
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

test('a complete message passes', () => {
  assert.deepEqual(validateMessage(good), {});
});

test('every empty field is named', () => {
  assert.deepEqual(Object.keys(validateMessage({})), ['name', 'email', 'subject', 'message']);
  assert.deepEqual(Object.keys(validateMessage({ name: ' ', email: ' ', subject: ' ', message: ' ' })), ['name', 'email', 'subject', 'message']);
});

test('addresses are checked without being fussy', () => {
  for (const email of ['a@b.co', 'first.last+tag@mail.example.org', ' asha@example.com ']) assert.equal(validateMessage({ ...good, email }).email, undefined, email);
  for (const email of ['asha', 'asha@', '@example.com', 'asha@example', 'a b@example.com', 'a@b@example.com']) assert.ok(validateMessage({ ...good, email }).email, email);
});

test('the email hand-over keeps every character', () => {
  const values = { ...good, subject: 'R&D: 100% remote?', message: 'Grüße & hello\nsecond line = "quoted"' };
  const url = new URL(composeMail(values));
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, profile.email);
  assert.equal(url.searchParams.get('subject'), values.subject);
  assert.equal(url.searchParams.get('body'), `${values.message}\n\n${good.name}\n${good.email}`);
});

test('without a form service the form knows it has none', () => {
  assert.equal(endpoint, '');
});

test('success is only reported when the service accepted the message', async () => {
  const seen = [];
  globalThis.fetch = async (url, options) => {
    seen.push([url, options]);
    return { ok: true, status: 200 };
  };
  await sendMessage(good, 'https://forms.example.com/x');
  assert.equal(seen[0][0], 'https://forms.example.com/x');
  assert.deepEqual(JSON.parse(seen[0][1].body), good);

  globalThis.fetch = async () => ({ ok: false, status: 500 });
  await assert.rejects(sendMessage(good, 'https://forms.example.com/x'), /500/);
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  await assert.rejects(sendMessage(good, 'https://forms.example.com/x'), /offline/);
});
