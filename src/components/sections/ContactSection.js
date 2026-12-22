import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import emailjs from "@emailjs/browser";
import {
  FaBriefcase,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaCopy,
  FaEnvelope,
  FaExclamationCircle,
  FaGift,
  FaHeadset,
  FaLifeRing,
  FaPaperPlane,
  FaShieldAlt,
} from "react-icons/fa";
import { usePreferences } from "../../context/PreferencesContext";
import { trackEvent } from "../../utils/analytics";
import ScrollReveal from "../ScrollReveal";

export const CONTACT_EMAIL = "greetingshubh@gmail.com";

// EmailJS browser identifiers (non-secret public client config; override via REACT_APP_EMAILJS_* env vars).
// Ensure the EmailJS dashboard template routes:
// - To Email: greetingshubh@gmail.com (or {{to_email}})
// - Reply-To: {{reply_to}}
// - Subject: {{subject}}
// - Body: {{from_name}}, {{from_email}}, {{subject}}, {{message}} (or {{email_body}})
export const EMAILJS_CONFIG = {
  serviceId: process.env.REACT_APP_EMAILJS_SERVICE_ID || "service_l2guqeh",
  templateId: process.env.REACT_APP_EMAILJS_TEMPLATE_ID || "template_vj26xd4",
  publicKey: process.env.REACT_APP_EMAILJS_PUBLIC_KEY || "a3eKMYL1t-hj3jceN",
};

async function copyTextToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
}

const FAQS = [
  {
    q: "How do personalized wish links work?",
    a: "When you generate a wish on the Wishing page, your sender name, recipient name, festival, language, and optional message are encoded directly into the link. Anyone who opens it immediately sees your animated greeting.",
  },
  {
    q: "Is Shubh Greetings free to use?",
    a: "Yes! Browsing all festival categories, creating English or Hindi greetings, and sharing links via WhatsApp, Facebook, Telegram, or Copy Link are completely free with no account required.",
  },
  {
    q: "How can I share a greeting on Instagram?",
    a: "Because Instagram does not allow direct web share links, clicking the Instagram button uses your device share sheet when supported or copies your personalized message and greeting link so you can paste it into a DM or Story sticker.",
  },
  {
    q: "Do my selected themes stay saved?",
    a: "Yes. Your choice from our 8 color themes or System Default is stored locally in your browser so it persists whenever you refresh or return to the site.",
  },
  {
    q: "Can I suggest a new festival or greeting idea?",
    a: "Absolutely! Enter 'Festival Suggestion' as the subject in the contact form and send us your idea. We love expanding the collection for more celebrations.",
  },
];

const INITIAL_FORM_VALUES = {
  form_name: "",
  from_email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getErrorDetail(error) {
  if (typeof error?.text === "string" && error.text.trim()) {
    return error.text.trim();
  }
  if (typeof error?.message === "string" && error.message.trim()) {
    return error.message.trim();
  }
  return "";
}

function isEmailAuthError(error) {
  const detail = getErrorDetail(error).toLowerCase();
  const status = error?.status;
  if (
    detail.includes("invalid_grant") ||
    detail.includes("invalid grant") ||
    detail.includes("reconnect your gmail") ||
    detail.includes("invalid_client") ||
    detail.includes("unauthorized") ||
    detail.includes("gmail_api") ||
    detail.includes("oauth")
  ) {
    return true;
  }
  return status === 401 || (status === 412 && detail.includes("gmail"));
}

export default function ContactSection({
  id = "contact",
  embedded = false,
  className = "",
}) {
  const { t } = usePreferences();
  const [formValues, setFormValues] = useState(INITIAL_FORM_VALUES);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [copyState, setCopyState] = useState("idle");
  const [openFaq, setOpenFaq] = useState(0);
  const submittingRef = useRef(false);
  const lastSubmitTsRef = useRef(0);
  const copyTimerRef = useRef(null);
  const formStartedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(CONTACT_EMAIL);
    setCopyState(ok ? "copied" : "error");
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
    }, 2500);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (!formStartedRef.current && value.trim()) {
      formStartedRef.current = true;
      trackEvent("contact_form_started");
    }
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const next = {};
    const trimmedName = formValues.form_name.trim();
    const trimmedEmail = formValues.from_email.trim();
    const trimmedSubject = formValues.subject.trim();
    const trimmedMessage = formValues.message.trim();

    if (!trimmedName) {
      next.form_name = t("errFullName");
    } else if (trimmedName.length > 100) {
      next.form_name = "Name must be 100 characters or fewer.";
    }
    if (!trimmedEmail) {
      next.from_email = t("errEmailRequired");
    } else if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > 120) {
      next.from_email = t("errEmailInvalid");
    }
    if (!trimmedSubject) {
      next.subject = t("errSubject");
    } else if (trimmedSubject.length > 150) {
      next.subject = "Subject must be 150 characters or fewer.";
    }
    if (!trimmedMessage) {
      next.message = "Please enter your message.";
    } else if (trimmedMessage.length < 10) {
      next.message = t("errMessageMin");
    } else if (trimmedMessage.length > 2000) {
      next.message = "Message must be 2000 characters or fewer.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    // Silent honeypot trap for automated spam bots
    if (honeypot.trim()) {
      setStatus({
        type: "success",
        text: t("contactSuccess"),
        showEmailFallback: false,
      });
      setFormValues(INITIAL_FORM_VALUES);
      setHoneypot("");
      return;
    }

    // Client-side cooldown (15s) to prevent accidental double-sends & quota abuse.
    // Note: Server-side rate limiting must still be enforced in EmailJS / hosting.
    const now = Date.now();
    if (lastSubmitTsRef.current && now - lastSubmitTsRef.current < 15000) {
      setStatus({
        type: "error",
        text: "Please wait a few seconds before sending another message.",
        showEmailFallback: false,
      });
      return;
    }

    setStatus(null);
    if (!validate()) return;

    if (
      !EMAILJS_CONFIG.serviceId ||
      !EMAILJS_CONFIG.templateId ||
      !EMAILJS_CONFIG.publicKey
    ) {
      setStatus({
        type: "error",
        text: "Email service is not configured right now. Please email us directly at",
        showEmailFallback: true,
      });
      return;
    }

    const trimmedName = formValues.form_name.trim();
    const trimmedEmail = formValues.from_email.trim();
    const trimmedSubject = formValues.subject.trim();
    const trimmedMessage = formValues.message.trim();

    const templateParams = {
      to_email: CONTACT_EMAIL,
      from_name: trimmedName,
      form_name: trimmedName,
      name: trimmedName,
      from_email: trimmedEmail,
      reply_to: trimmedEmail,
      subject: trimmedSubject,
      title: trimmedSubject,
      message: trimmedMessage,
      email_body: [
        `Name: ${trimmedName}`,
        `Email: ${trimmedEmail}`,
        `Subject: ${trimmedSubject}`,
        "",
        "Message:",
        trimmedMessage,
      ].join("\n"),
    };

    submittingRef.current = true;
    setSubmitting(true);
    trackEvent("contact_form_submitted");

    try {
      const response = await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        templateParams,
        { publicKey: EMAILJS_CONFIG.publicKey }
      );

      if (!response || response.status !== 200) {
        throw new Error(
          response?.text || "Email delivery service did not confirm delivery."
        );
      }

      trackEvent("contact_form_success");
      lastSubmitTsRef.current = Date.now();
      formStartedRef.current = false;
      setStatus({
        type: "success",
        text: t("contactSuccess"),
        showEmailFallback: false,
      });
      setFormValues(INITIAL_FORM_VALUES);
      setErrors({});
    } catch (error) {
      const detail = getErrorDetail(error);
      const isAuthError = isEmailAuthError(error);
      trackEvent("contact_form_error", {
        error_type: isAuthError ? "auth_error" : "send_error",
      });

      if (isAuthError) {
        // Log actionable owner diagnostic without exposing secrets or tokens.
        console.error(
          `[Shubh Greetings Contact] EmailJS Gmail authorization error (${error?.status || "auth"}). ` +
            `Reconnect ${CONTACT_EMAIL} for service "${EMAILJS_CONFIG.serviceId}" in the EmailJS dashboard.`
        );
        setStatus({
          type: "error",
          text:
            "Email delivery is currently unavailable due to a mail authorization error. " +
            "Your message was not sent or saved—please email us directly at",
          showEmailFallback: true,
        });
      } else {
        setStatus({
          type: "error",
          text: detail ? `${t("contactError")} (${detail})` : t("contactError"),
          showEmailFallback: true,
        });
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section
      id={id}
      className={`section home-band ${className}`}
      aria-labelledby={embedded ? "contact-section-heading" : undefined}
    >
      <div className="container">
        {embedded && (
          <ScrollReveal>
            <div className="section-header">
              <span className="section-eyebrow">Let&apos;s Connect</span>
              <h2 id="contact-section-heading" className="section-title">
                Contact Us
              </h2>
              <p className="section-subtitle">
                We would love to hear from you. Share your thoughts, questions,
                or festival suggestions anytime.
              </p>
            </div>
          </ScrollReveal>
        )}

        <div className="contact-layout">
          {/* Left: Contact Information Cards */}
          <ScrollReveal className="contact-col">
            <div className="contact-cards-grid">
              <div className="contact-info-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <FaEnvelope aria-hidden="true" />
                </span>
                <div className="contact-email-body">
                  <h3>{t("emailUsTitle")}</h3>
                  <p>{t("emailUsDesc")}</p>
                  <div className="contact-email-actions">
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="contact-email-link"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    <button
                      type="button"
                      className={`btn-copy-email${
                        copyState === "copied" ? " is-copied" : ""
                      }`}
                      onClick={handleCopyEmail}
                      aria-label={`Copy ${CONTACT_EMAIL} to clipboard`}
                    >
                      {copyState === "copied" ? (
                        <>
                          <FaCheck aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : copyState === "error" ? (
                        <>
                          <FaExclamationCircle aria-hidden="true" />
                          <span>Copy failed</span>
                        </>
                      ) : (
                        <>
                          <FaCopy aria-hidden="true" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </div>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copyState === "copied"
                      ? `${CONTACT_EMAIL} copied to clipboard.`
                      : copyState === "error"
                      ? `Could not copy ${CONTACT_EMAIL}.`
                      : ""}
                  </span>
                </div>
              </div>

              <div className="contact-info-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <FaHeadset aria-hidden="true" />
                </span>
                <div>
                  <h3>{t("getInTouchTitle")}</h3>
                  <p>{t("getInTouchDesc")}</p>
                </div>
              </div>

              <div className="contact-info-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <FaLifeRing aria-hidden="true" />
                </span>
                <div>
                  <h3>{t("supportTitle")}</h3>
                  <p>{t("supportDesc")}</p>
                </div>
              </div>

              <div className="contact-info-card">
                <span className="feature-icon" style={{ marginBottom: 0 }}>
                  <FaBriefcase aria-hidden="true" />
                </span>
                <div>
                  <h3>{t("businessTitle")}</h3>
                  <p>{t("businessDesc")}</p>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Contact Form */}
          <ScrollReveal delay={80} className="contact-col">
            <div className="surface-card contact-form-card">
              <h3 style={{ margin: "0 0 0.35rem", fontSize: "1.35rem" }}>
                {t("sendMessageTitle")}
              </h3>
              <p
                style={{
                  margin: "0 0 1.25rem",
                  fontSize: "0.88rem",
                  color: "var(--text-secondary)",
                }}
              >
                {t("sendMessageSubtitle")}
              </p>

              <form
                className="form-grid contact-form"
                onSubmit={handleSubmit}
                aria-busy={submitting}
                noValidate
              >
                {/* Invisible honeypot field to filter basic bots without impacting real users */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "-10000px",
                    width: "1px",
                    height: "1px",
                    overflow: "hidden",
                  }}
                >
                  <label htmlFor={`${id}-website`}>Website</label>
                  <input
                    id={`${id}-website`}
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                {status && (
                  <div
                    className={`alert-inline ${
                      status.type === "success"
                        ? "alert-success"
                        : "alert-error"
                    }`}
                    role={status.type === "error" ? "alert" : "status"}
                    aria-live="polite"
                  >
                    {status.type === "success" ? (
                      <FaCheckCircle aria-hidden="true" />
                    ) : (
                      <FaExclamationCircle aria-hidden="true" />
                    )}
                    <span>
                      {status.text}
                      {status.showEmailFallback && (
                        <>
                          {" "}
                          <a href={`mailto:${CONTACT_EMAIL}`}>
                            {CONTACT_EMAIL}
                          </a>
                        </>
                      )}
                    </span>
                  </div>
                )}

                <div className="form-row-2">
                  <div className="form-group">
                    <label
                      htmlFor={`${id}-name`}
                      className="form-label"
                    >
                      {t("fullNameLabel")}
                    </label>
                    <input
                      id={`${id}-name`}
                      type="text"
                      name="form_name"
                      autoComplete="name"
                      required
                      maxLength={100}
                      placeholder={t("fullNamePlaceholder")}
                      value={formValues.form_name}
                      onChange={handleChange}
                      readOnly={submitting}
                      aria-invalid={Boolean(errors.form_name)}
                      aria-describedby={
                        errors.form_name ? `${id}-name-error` : undefined
                      }
                      className={`form-control ${
                        errors.form_name ? "has-error" : ""
                      }`}
                    />
                    {errors.form_name && (
                      <p
                        id={`${id}-name-error`}
                        className="form-error"
                        role="alert"
                      >
                        {errors.form_name}
                      </p>
                    )}
                  </div>

                  <div className="form-group">
                    <label
                      htmlFor={`${id}-email`}
                      className="form-label"
                    >
                      {t("emailLabel")}
                    </label>
                    <input
                      id={`${id}-email`}
                      type="email"
                      name="from_email"
                      autoComplete="email"
                      required
                      maxLength={150}
                      placeholder={t("emailPlaceholder")}
                      value={formValues.from_email}
                      onChange={handleChange}
                      readOnly={submitting}
                      aria-invalid={Boolean(errors.from_email)}
                      aria-describedby={
                        errors.from_email ? `${id}-email-error` : undefined
                      }
                      className={`form-control ${
                        errors.from_email ? "has-error" : ""
                      }`}
                    />
                    {errors.from_email && (
                      <p
                        id={`${id}-email-error`}
                        className="form-error"
                        role="alert"
                      >
                        {errors.from_email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label
                    htmlFor={`${id}-subject`}
                    className="form-label"
                  >
                    {t("subjectLabel")}
                  </label>
                  <input
                    id={`${id}-subject`}
                    type="text"
                    name="subject"
                    required
                    maxLength={120}
                    placeholder={t("subjectPlaceholder")}
                    value={formValues.subject}
                    onChange={handleChange}
                    readOnly={submitting}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={
                      errors.subject ? `${id}-subject-error` : undefined
                    }
                    className={`form-control ${
                      errors.subject ? "has-error" : ""
                    }`}
                  />
                  {errors.subject && (
                    <p
                      id={`${id}-subject-error`}
                      className="form-error"
                      role="alert"
                    >
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div className="form-group contact-message-group">
                  <label
                    htmlFor={`${id}-message`}
                    className="form-label"
                  >
                    <span>{t("messageLabel")}</span>
                    <span className="form-label-opt">
                      {formValues.message.length}/2000
                    </span>
                  </label>
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    rows={5}
                    required
                    maxLength={2000}
                    placeholder={t("messagePlaceholder")}
                    value={formValues.message}
                    onChange={handleChange}
                    readOnly={submitting}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? `${id}-message-error` : undefined
                    }
                    className={`form-control contact-message-input ${
                      errors.message ? "has-error" : ""
                    }`}
                  />
                  {errors.message && (
                    <p
                      id={`${id}-message-error`}
                      className="form-error"
                      role="alert"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      <span>{t("sendingMessageBtn")}</span>
                    </>
                  ) : (
                    <>
                      <FaPaperPlane aria-hidden="true" />
                      <span>{t("sendMessageBtn")}</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </ScrollReveal>
        </div>

        {/* Expandable FAQ + Support Strip on standalone Contact page or below Contact band */}
        {!embedded && (
          <>
            <div style={{ marginTop: "3.5rem" }}>
              <ScrollReveal>
                <div className="section-header">
                  <span className="section-eyebrow">{t("faqEyebrow")}</span>
                  <h2 className="section-title">{t("faqTitle")}</h2>
                  <p className="section-subtitle">{t("faqSubtitle")}</p>
                </div>
              </ScrollReveal>

              <div className="faq-list">
                {FAQS.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={faq.q}
                      className={`faq-item ${isOpen ? "open" : ""}`}
                    >
                      <button
                        type="button"
                        className="faq-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      >
                        <span>{faq.q}</span>
                        <FaChevronDown
                          className="faq-chevron"
                          aria-hidden="true"
                        />
                      </button>
                      <div className="faq-content-wrap">
                        <div className="faq-content-inner">
                          <p className="faq-answer">{faq.a}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ScrollReveal delay={100}>
                <div className="support-strip">
                  <div className="support-strip-card">
                    <FaHeadset
                      size={22}
                      style={{ color: "var(--heading-accent)" }}
                      aria-hidden="true"
                    />
                    <h3>Friendly Support</h3>
                    <p>
                      Questions about wishes, links, or themes are always
                      welcome.
                    </p>
                  </div>
                  <div className="support-strip-card">
                    <FaShieldAlt
                      size={22}
                      style={{ color: "var(--heading-accent)" }}
                      aria-hidden="true"
                    />
                    <h3>Privacy Respecting</h3>
                    <p>Your inquiry is only used to reply to your message.</p>
                  </div>
                  <div className="support-strip-card">
                    <FaGift
                      size={22}
                      style={{ color: "var(--heading-accent)" }}
                      aria-hidden="true"
                    />
                    <h3>Open to Ideas</h3>
                    <p>
                      Suggest festivals or features you would love to celebrate.
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            <div style={{ marginTop: "3.5rem" }}>
              <ScrollReveal>
                <div className="cta-banner">
                  <div>
                    <h2>{t("ctaTitle")}</h2>
                    <p>{t("ctaSubtitle")}</p>
                  </div>
                  <Link to="/wishing" className="btn btn-gold">
                    <FaGift aria-hidden="true" />
                    <span>{t("ctaButton")}</span>
                  </Link>
                </div>
              </ScrollReveal>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
