// EmailJS credentials. These three values are PUBLIC by design (they ship in the
// browser bundle), so it is safe to store them as plain Vite env vars.
// See .env.example and README for the 5-minute setup.
export const emailjsConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || '',
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '',
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '',
};

export const emailjsReady = Boolean(
  emailjsConfig.serviceId && emailjsConfig.templateId && emailjsConfig.publicKey
);
