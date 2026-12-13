interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ContactPayload {
  name?: string;
  company?: string;
  email?: string;
  message?: string;
}

const TARGET_EMAIL = process.env.CONTACT_TO_EMAIL || 'getachewab890@gmail.com';

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  let parsedBody: ContactPayload = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as ContactPayload;
    } catch {
      res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as ContactPayload;
  }

  const name = sanitizeText(parsedBody.name, 120);
  const company = sanitizeText(parsedBody.company, 140);
  const email = sanitizeText(parsedBody.email, 160);
  const message = sanitizeText(parsedBody.message, 4000);

  if (!name || !email || !message) {
    res.status(400).json({
      ok: false,
      error: 'Name, email, and message are required.',
    });
    return;
  }

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!emailValid) {
    res.status(400).json({ ok: false, error: 'Invalid email address.' });
    return;
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    // Allow client-side FormSubmit forwarding fallback when RESEND_API_KEY is not configured
    res.status(200).json({ ok: true, delivered: false, reason: 'no_server_mailer' });
    return;
  }

  try {
    const subject = `Portfolio Inquiry from ${name}${company ? ` (${company})` : ''}`;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>',
        to: [TARGET_EMAIL],
        reply_to: email,
        subject,
        text: [
          `New message from your portfolio contact form`,
          ``,
          `Name: ${name}`,
          `Organization: ${company || 'Not specified'}`,
          `Reply-To: ${email}`,
          ``,
          `Message:`,
          message,
        ].join('\n'),
      }),
    });

    if (!response.ok) {
      res.status(200).json({ ok: true, delivered: false, reason: 'resend_error' });
      return;
    }

    res.status(200).json({ ok: true, delivered: true });
  } catch {
    res.status(200).json({ ok: true, delivered: false, reason: 'network_error' });
  }
}
