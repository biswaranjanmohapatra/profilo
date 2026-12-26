import { useRef, useState } from 'react';
import { CornerDownLeft } from 'lucide-react';
import { profile } from '../data/profile.js';
import { useCopy } from '../hooks/useCopy.js';
import { composeMail, endpoint, sendMessage } from '../services/contact.js';
import { validateMessage } from '../utils/validate.js';

const FIELDS = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', inputMode: 'email' },
  { name: 'subject', label: 'Subject' },
  { name: 'message', label: 'Message', rows: 5 },
];
const EMPTY = { name: '', email: '', subject: '', message: '' };

function Field({ name, label, rows, error, ...input }) {
  const Tag = rows ? 'textarea' : 'input';
  const note = `contact-${name}-error`;
  return (
    <div className="field" data-invalid={error ? true : undefined} data-field={name}>
      <label htmlFor={`contact-${name}`}>{label}</label>
      <Tag id={`contact-${name}`} name={name} rows={rows} required aria-invalid={error ? true : undefined} aria-describedby={error ? note : undefined} {...input} />
      {error && (
        <p id={note} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const form = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed | handed-over
  const [copied, copy] = useCopy();

  const change = ({ target: { name, value } }) => {
    const next = { ...values, [name]: value };
    setValues(next);
    // once a field has been marked, its message goes away as soon as the field is right
    if (errors[name]) setErrors({ ...errors, [name]: validateMessage(next)[name] });
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = validateMessage(values);
    setErrors(found);
    const first = FIELDS.find(({ name }) => found[name]);
    if (first) {
      form.current.elements[first.name].focus();
      return;
    }
    if (!endpoint) {
      window.location.href = composeMail(values);
      setStatus('handed-over');
      return;
    }
    setStatus('sending');
    try {
      await sendMessage(values);
      setStatus('sent');
      setValues(EMPTY);
    } catch {
      setStatus('failed');
    }
  };

  const wholeMessage = `To: ${profile.email}\nSubject: ${values.subject}\n\n${values.message}\n\n${values.name}\n${values.email}`;

  return (
    <form ref={form} className="contact__form" noValidate onSubmit={submit}>
      {FIELDS.map((field) => (
        <Field key={field.name} {...field} value={values[field.name]} error={errors[field.name]} onChange={change} />
      ))}
      <div className="contact__send">
        <button type="submit" className="returnkey" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send Message'}
          <CornerDownLeft aria-hidden="true" />
        </button>
        {!endpoint && <p>This opens your own email app with the message filled in. You send it from there.</p>}
      </div>
      <div className="contact__status" role="status">
        {status === 'sent' && <p>Your message was delivered. Thank you, I will reply by email.</p>}
        {status === 'failed' && (
          <p>
            Your message was not sent: the form service did not accept it. Your text is still here, so try again, or{' '}
            <a className="link" href={composeMail(values)}>
              send it by email
            </a>
            .
          </p>
        )}
        {status === 'handed-over' && (
          <p>
            Your email app should be open with the message ready. It is not sent until you press send there. Nothing opened? Then mail it to {profile.email} yourself.{' '}
            <button type="button" className="link" onClick={() => copy(wholeMessage)}>
              {copied === 'done' ? 'Message copied' : 'Copy the message'}
            </button>
          </p>
        )}
      </div>
    </form>
  );
}
