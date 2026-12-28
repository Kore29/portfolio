"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { sendEmailAction } from "@/app/actions/sendEmail";

const EMAIL = "marticastanorodriguez@gmail.com";
const WANTS = ["web", "app", "automation", "job", "other"] as const;

const BIG = "font-sans text-size-medium";
const FIELD =
  "bg-transparent rounded-none border-b border-zinc-300 dark:border-zinc-700 focus:border-black dark:focus:border-white outline-none transition-colors placeholder:text-zinc-500";
const LINK = "w-fit text-left hover:text-zinc-400 focus-visible:text-zinc-400 transition-colors cursor-pointer";

interface BlankProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  before: string;
}

/** Part of the sentence plus its blank. The line keeps its size: long text shrinks instead of moving things. */
function Blank({ before, value, ...props }: BlankProps) {
  return (
    <label className={`${BIG} flex flex-col md:flex-row md:gap-[0.25em]`}>
      <span className="shrink-0">{before}</span>
      <span className="[--room:calc(100vw-2rem)] md:[--room:calc(min(100vw,120rem)-6rem-10em)] box-content h-[1.4em] md:h-[1.25em] md:flex-1 min-w-0 border-b border-zinc-300 dark:border-zinc-700 focus-within:border-black dark:focus-within:border-white transition-colors">
        <input
          {...props}
          value={value}
          required
          // --room: about the width of the line. 0.6: average letter width. 16px: below that, iOS zooms in on focus.
          style={{ fontSize: `min(1em, max(16px, var(--room) / ${Math.max(value.length, 1) * 0.6}))` }}
          className="block w-full h-full bg-transparent outline-none placeholder:text-zinc-500"
        />
      </span>
    </label>
  );
}

export default function ContactForm() {
  const t = useTranslations("Contact");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [want, setWant] = useState<(typeof WANTS)[number]>();
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [status, setStatus] = useState("");
  const thanksRef = useRef<HTMLParagraphElement>(null);

  // The form disappears once sent: move focus to what replaces it.
  useEffect(() => {
    if (isSent) thanksRef.current?.focus();
  }, [isSent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("");

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus(t("missingToast"));
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await sendEmailAction({
        name: name.trim(),
        email: email.trim(),
        subject: want ? t(`wants.${want}`) : "",
        message: message.trim(),
      });

      if (result.mailtoUrl) {
        // Not sent yet: the visitor still has to send it from their mail app.
        window.location.href = result.mailtoUrl;
        setStatus(t("mailtoToast"));
      } else if (result.success) {
        setIsSent(true);
      } else {
        setStatus(t("errorToast"));
      }
    } catch (err) {
      console.error(err);
      setStatus(t("errorToast"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setIsCopied(true);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  if (isSent) {
    return (
      <div className="flex flex-col gap-12 text-zinc-900 dark:text-zinc-100">
        <p ref={thanksRef} tabIndex={-1} className={`${BIG} outline-none wrap-anywhere`}>
          {t("thanks", { name: name.trim() })}
          <br />
          {t("replyTo", { email: email.trim() })}
        </p>
        {/* Keeps what they wrote, so a wrong address is quick to fix. */}
        <button type="button" onClick={() => setIsSent(false)} className={`${LINK} text-size-small font-sans text-zinc-500`}>
          {t("again")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-12 md:gap-16 w-full text-zinc-900 dark:text-zinc-100">
      <div className={BIG}>
        <Blank
          before={t("intro")}
          id="contact-name"
          type="text"
          autoComplete="given-name"
          maxLength={60}
          aria-label={t("nameLabel")}
          placeholder={t("nameLabel")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <fieldset className="mt-4 md:mt-6">
          <legend className="float-left mr-[0.25em]">{t("want")}</legend>
          {WANTS.map((w, i) => (
            <label key={w} className="relative inline-block mr-[0.25em] cursor-pointer">
              <input type="radio" name="want" value={w} checked={want === w} onChange={() => setWant(w)} className="peer sr-only" />
              <span className="border-b border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 peer-checked:text-zinc-900 dark:peer-checked:text-zinc-100 peer-checked:border-black dark:peer-checked:border-white peer-focus-visible:text-zinc-900 dark:peer-focus-visible:text-zinc-100 transition-colors">
                {t(`wants.${w}`)}
              </span>
              {i < WANTS.length - 1 && <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700"> /</span>}
            </label>
          ))}
        </fieldset>
      </div>

      <div className="flex flex-col gap-2 font-sans">
        <label htmlFor="contact-message" className="text-size-small text-zinc-500">
          {t("messageLabel")}
        </label>
        {/* The hidden copy makes the textarea grow with the text. */}
        <div className="grid text-size-medium">
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-pre-wrap wrap-anywhere pb-3">
            {`${message} `}
          </span>
          <textarea
            id="contact-message"
            required
            rows={1}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={`${FIELD} col-start-1 row-start-1 w-full resize-none overflow-hidden pb-3`}
          />
        </div>
      </div>

      <Blank
        before={t("reply")}
        id="contact-email"
        type="email"
        pattern=".+@.+\..+"
        autoComplete="email"
        aria-label={t("emailLabel")}
        placeholder={t("emailHint")}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <div className="flex flex-col gap-4">
        <button type="submit" disabled={isSubmitting} className={`${BIG} ${LINK} disabled:text-zinc-400 disabled:cursor-default`}>
          {isSubmitting ? t("sendingButton") : `${t("sendButton")} →`}
        </button>
        <p role="status" className="text-size-small font-sans">
          {status}
        </p>
        <p className="text-size-small font-sans text-zinc-500">
          {t("direct")}{" "}
          <button
            type="button"
            onClick={copyEmail}
            className={`${LINK} text-zinc-900 dark:text-zinc-100 border-b border-zinc-300 dark:border-zinc-700`}
          >
            <span aria-live="polite">{isCopied ? t("copied") : t("copy")}</span>
          </button>
        </p>
      </div>
    </form>
  );
}
