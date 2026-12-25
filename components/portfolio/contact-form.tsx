"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Clock, Loader2, Lock, Send } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MAX_MESSAGE_LENGTH,
  contactMessageSchema,
  type ContactMessageInput,
} from "@/lib/validation/contact-message";

import { submitContactMessage } from "./contact-actions";

const FIELD_CLASS =
  "h-11 rounded-lg border-line bg-background/60 px-3.5 text-sm transition-colors hover:border-foreground/25 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/30";

export function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageSchema),
  });

  const messageLength = useWatch({ control, name: "message" })?.length ?? 0;

  function onSubmit(data: ContactMessageInput) {
    setFormError(null);

    startTransition(async () => {
      const result = await submitContactMessage(data, honeypot);

      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (message) {
            setError(field as keyof ContactMessageInput, { message });
          }
        }
        return;
      }

      if (result.formError) {
        setFormError(result.formError);
        return;
      }

      setSuccess(true);
      reset();
    });
  }

  return (
    <div className="rounded-xl border border-line bg-card/80 p-6 shadow-[0_24px_60px_-30px] shadow-primary/30 backdrop-blur-sm sm:p-8">
      {success ? (
        <div role="status" className="flex flex-col items-center py-10 text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" aria-hidden />
          </span>
          <h3 className="mb-1.5 text-lg font-semibold text-foreground">Message sent</h3>
          <p className="mb-6 max-w-[34ch] text-sm text-muted-foreground">
            Thanks for reaching out — I&apos;ll get back to you within 1–2 business days.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setSuccess(false)}
          >
            Send another message
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Send a message</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Project, role, or just a question — all welcome.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden />
              replies in 1–2 days
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            {/* Honeypot: hidden from sighted users and off the tab order; bots that fill every field trip it. Kept as plain state rather than react-hook-form/zod, since it's not real form data. */}
            <div className="absolute left-[-9999px]" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input
                id="company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="contact-name" label="Name" error={errors.name?.message}>
                <Input
                  id="contact-name"
                  autoComplete="name"
                  placeholder="Juan dela Cruz"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className={FIELD_CLASS}
                  {...register("name")}
                />
              </Field>
              <Field id="contact-email" label="Email" error={errors.email?.message}>
                <Input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@gmail.com"
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className={FIELD_CLASS}
                  {...register("email")}
                />
              </Field>
            </div>

            <Field
              id="contact-message"
              label="Message"
              error={errors.message?.message}
              aside={
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    messageLength > MAX_MESSAGE_LENGTH ? "text-destructive" : "text-muted-foreground"
                  }`}
                >
                  {messageLength}/{MAX_MESSAGE_LENGTH}
                </span>
              }
            >
              <Textarea
                id="contact-message"
                rows={6}
                placeholder="Tell me a bit about what you're working on, timeline, and how I can help…"
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={`${FIELD_CLASS} h-auto min-h-36 resize-y py-3 leading-relaxed`}
                {...register("message")}
              />
            </Field>

            {formError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {formError}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5" aria-hidden />
                Your details are only used to reply to you.
              </p>
              <Button
                type="submit"
                disabled={isPending}
                size="lg"
                className="px-6"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Sending…
                  </>
                ) : (
                  <>
                    Send message
                    <Send
                      className="h-4 w-4 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5 motion-reduce:group-hover/button:translate-0"
                      aria-hidden
                    />
                  </>
                )}
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

function Field({
  id,
  label,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </Label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}
