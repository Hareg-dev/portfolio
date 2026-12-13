import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Mail,
  Send,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

interface ContactSectionProps {
  onOpenCv: () => void;
}

type DeliveryState =
  | { status: 'idle' }
  | { status: 'sending' }
  | { status: 'sent'; channel: 'server' | 'formsubmit' | 'mailto_ready' };

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenCv }) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [delivery, setDelivery] = useState<DeliveryState>({ status: 'idle' });
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setError('Please enter your name, email address, and a brief message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so Abel can reply.');
      return;
    }

    setError('');
    setDelivery({ status: 'sending' });

    // 1. Try Vercel /api/contact serverless endpoint first (uses RESEND_API_KEY when set)
    try {
      const apiRes = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          company: company.trim(),
          email: trimmedEmail,
          message: trimmedMessage,
        }),
      });

      if (apiRes.ok) {
        const data = (await apiRes.json()) as { ok?: boolean; delivered?: boolean };
        if (data.ok && data.delivered) {
          setDelivery({ status: 'sent', channel: 'server' });
          return;
        }
      }
    } catch {
      // Proceed to FormSubmit direct email forwarding
    }

    // 2. Forward directly to getachewab890@gmail.com via FormSubmit AJAX
    try {
      const fsRes = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(PROFILE.email)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            company: company.trim() || 'Not specified',
            email: trimmedEmail,
            message: trimmedMessage,
            _replyto: trimmedEmail,
            _subject: `AI Engineering Internship Inquiry from ${trimmedName}${
              company.trim() ? ` (${company.trim()})` : ''
            }`,
            _template: 'table',
          }),
        },
      );

      if (fsRes.ok) {
        const fsJson = (await fsRes.json()) as { success?: string | boolean };
        if (fsJson.success === 'true' || fsJson.success === true) {
          setDelivery({ status: 'sent', channel: 'formsubmit' });
          return;
        }
      }
    } catch {
      // Fallback to direct mailto handoff
    }

    setDelivery({ status: 'sent', channel: 'mailto_ready' });
  };

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    `AI Engineering Internship Opportunity${company ? ` — ${company}` : ''}`,
  )}&body=${encodeURIComponent(
    `Hi Abel,\n\n${
      message ||
      'We reviewed your portfolio and would like to connect about an AI Engineering Internship opportunity.'
    }\n\nBest,\n${name || ''}${company ? `\n${company}` : ''}${
      email ? `\nReply to: ${email}` : ''
    }`,
  )}`;

  const resetForm = () => {
    setDelivery({ status: 'idle' });
    setName('');
    setCompany('');
    setEmail('');
    setMessage('');
  };

  return (
    <section id="contact" className="mx-auto max-w-[1360px] px-6 py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Direct Profiles & CV Actions */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <p className="font-mono text-xs text-[#F59E0B]">
              Internship Outreach &amp; Profiles
            </p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#F4F4F6]">
              Let’s Connect About an Internship
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#9CA3AF]">
              If you think I would be a strong fit to join your team as an AI Engineering
              Intern, I will give my very best—contributing immediately while learning
              from your engineering standards.
            </p>

            <div className="mt-8 space-y-3">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#12141A] px-5 py-4 hover:border-[#F59E0B]/50 transition-colors"
              >
                <div>
                  <div className="font-mono text-xs text-[#9CA3AF]">GitHub</div>
                  <div className="mt-0.5 text-sm font-medium text-[#F4F4F6]">
                    {PROFILE.githubHandle}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[#9CA3AF]" />
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#12141A] px-5 py-4 hover:border-[#F59E0B]/50 transition-colors"
              >
                <div>
                  <div className="font-mono text-xs text-[#9CA3AF]">LinkedIn</div>
                  <div className="mt-0.5 text-sm font-medium text-[#F4F4F6]">
                    {PROFILE.linkedinHandle}
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 text-[#9CA3AF]" />
              </a>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#12141A] px-5 py-4">
                <div className="min-w-0">
                  <div className="font-mono text-xs text-[#9CA3AF]">
                    Direct Email · {PROFILE.phone} · {PROFILE.location}
                  </div>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="mt-0.5 block truncate text-sm font-medium text-[#F4F4F6] hover:text-[#FBBF24] transition-colors"
                  >
                    {PROFILE.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ml-3 inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#171A21] px-3 py-1.5 text-xs font-medium text-[#D1D5DB] hover:text-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3.5 text-sm font-semibold text-[#FBBF24] hover:bg-[#F59E0B]/20 transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-4 w-4" />
              <span>Preview CV</span>
            </button>
            <a
              href={PROFILE.cvPdfUrl}
              download="Abel_Getachew_CV.pdf"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#12141A] px-4 py-3.5 text-sm font-semibold text-[#F4F4F6] hover:border-[#F59E0B]/50 hover:text-[#FBBF24] transition-colors whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Download CV (PDF)</span>
            </a>
          </div>
        </div>

        {/* Right: Email-Forwarding Contact Form */}
        <div className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#12141A] p-7 md:p-9">
          {delivery.status !== 'sent' ? (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="border-b border-white/[0.08] pb-4">
                <h3 className="font-display text-xl font-semibold text-[#F4F4F6]">
                  Send an Internship Message
                </h3>
                <p className="mt-1 text-xs text-[#9CA3AF]">
                  Messages sent here forward directly to{' '}
                  <span className="font-mono text-[#D1D5DB]">{PROFILE.email}</span> with
                  your reply address attached.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#D1D5DB]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Engineering Lead / Recruiter"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0D] px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder-[#6B7280] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-company"
                    className="block text-xs font-medium text-[#D1D5DB]"
                  >
                    Team / Organization (Optional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company or AI Team"
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0D] px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder-[#6B7280] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0D] px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder-[#6B7280] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  Internship Details or Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your AI/backend team, internship timeline, or next steps..."
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#090A0D] px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder-[#6B7280] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3AF] hover:text-[#F4F4F6] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Open in Email App</span>
                </a>

                <button
                  type="submit"
                  disabled={delivery.status === 'sending'}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#090A0D] hover:bg-[#FBBF24] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {delivery.status === 'sending'
                      ? 'Forwarding to Email...'
                      : 'Send Message'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <div className="flex h-full flex-col justify-center py-8">
              <div className="font-mono text-xs text-emerald-400">
                {delivery.channel === 'mailto_ready'
                  ? 'Email Draft Ready'
                  : 'Forwarded to Inbox'}
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F4F6]">
                Thank you for reaching out, {name}.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D1D5DB]">
                {delivery.channel === 'server' && (
                  <>
                    Your message has been delivered directly to{' '}
                    <span className="font-mono text-[#FBBF24]">{PROFILE.email}</span>{' '}
                    with your reply address ({email}).
                  </>
                )}
                {delivery.channel === 'formsubmit' && (
                  <>
                    Your message has been forwarded to{' '}
                    <span className="font-mono text-[#FBBF24]">{PROFILE.email}</span>.
                    You can also open your email client below if you’d like a local
                    copy in your sent folder.
                  </>
                )}
                {delivery.channel === 'mailto_ready' && (
                  <>
                    Direct background forwarding is unavailable in this network
                    environment. Click below to send your pre-filled message straight
                    to <span className="font-mono text-[#FBBF24]">{PROFILE.email}</span>{' '}
                    via your email app.
                  </>
                )}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#090A0D] hover:bg-[#FBBF24] transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>Open Email Client</span>
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-white/10 bg-[#171A21] px-4 py-2.5 text-sm font-medium text-[#D1D5DB] hover:text-[#F4F4F6] transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
