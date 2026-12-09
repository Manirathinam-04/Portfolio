import { emailjsConfig, emailjsReady } from '../config/emailjs';

const COOLDOWN_MS = 30_000;
const LAST_KEY = 'contact:last-sent';

export class EmailError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // 'invalid' | 'cooldown' | 'not-configured' | 'network'
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns an object of field -> message. Empty object means valid. */
export function validate({ name, email, message }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Please enter a valid email address.';
  if (message.trim().length < 10) errors.message = 'Message should be at least 10 characters.';
  return errors;
}

/**
 * Sends the contact form through EmailJS (no backend needed, works on GitHub Pages).
 * Template variables expected in the EmailJS template:
 *   {{from_name}} {{from_email}} {{subject}} {{message}}  (+ set "Reply-To" to {{from_email}})
 */
export async function sendContactEmail(form) {
  if (form.company) return; // honeypot: bots fill hidden fields, humans never do

  if (Object.keys(validate(form)).length) throw new EmailError('invalid', 'Please check the highlighted fields.');

  const last = Number(localStorage.getItem(LAST_KEY) || 0);
  if (Date.now() - last < COOLDOWN_MS) {
    throw new EmailError('cooldown', 'Please wait a few seconds before sending another message.');
  }
  if (!emailjsReady) throw new EmailError('not-configured', 'Email service is not configured.');

  try {
    const { default: emailjs } = await import('@emailjs/browser');
    await emailjs.send(
      emailjsConfig.serviceId,
      emailjsConfig.templateId,
      {
        // names used by the EmailJS "Contact Us" template ({{name}}, {{email}}, {{title}}, {{message}})
        name: form.name.trim(),
        email: form.email.trim(),
        title: form.subject.trim() || `Portfolio enquiry from ${form.name.trim()}`,
        from_name: form.name.trim(),
        from_email: form.email.trim(),
        reply_to: form.email.trim(),
        subject: form.subject.trim() || `Portfolio enquiry from ${form.name.trim()}`,
        message: form.message.trim(),
        // separate fields so the email template can lay them out nicely
        project_type: form.details?.type || '-',
        budget_label: form.details?.budgetLabel || 'Budget',
        timeline_label: form.details?.timelineLabel || 'Timeline',
        description_label: form.details?.descLabel || 'Project description',
        headline: form.details?.job
          ? `${form.name.trim()} would like to talk about: ${form.details.type}`
          : `${form.name.trim()} wants: ${form.details?.type || 'a project'}`,
        budget: form.details?.budget || '-',
        timeline: form.details?.timeline || '-',
        company_name: form.details?.company || '-',
        description: (form.details?.description || form.message).trim(),
      },
      { publicKey: emailjsConfig.publicKey }
    );
    localStorage.setItem(LAST_KEY, String(Date.now()));
  } catch (err) {
    throw new EmailError('network', err?.text || 'Could not send your message. Please try again or email me directly.');
  }
}
