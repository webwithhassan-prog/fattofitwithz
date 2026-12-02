"use client";

/**
 * Purchase box on a program page: duration, price in the visitor's region, optional e-books, and the
 * payment buttons right here (short and easy):
 *   card payments on  -> "Pay by card" goes STRAIGHT to Stripe's secure page (payProgramByCardAction);
 *                        Stripe asks for email, name and WhatsApp, the webhook starts her program.
 *                        In Pakistan a second button "Bank transfer / JazzCash / Easypaisa" goes to /checkout.
 *   card payments off -> "Join now" goes to /checkout (bank / JazzCash in Pakistan, WhatsApp elsewhere).
 */
import Link from "next/link";
import { useActionState, useState } from "react";
import { useClientValue } from "@/components/ui/hooks";
import { PriceTag } from "@/components/pricing/PriceTag";
import { RegionSelect } from "@/components/pricing/RegionSelect";
import { useRegion } from "@/components/pricing/RegionProvider";
import { payProgramByCardAction, type CheckoutFormState } from "@/app/(frontend)/(site)/checkout/actions";
import { Bank, Lock } from "@/components/ui/Icons";
import { durationLabel } from "@/lib/pricing";
import type { Program } from "@/lib/types";

type Props = {
  program: Program;
  /** "stripe": card payments are on; "manual": bank / JazzCash (Pakistan) or WhatsApp */
  paymentMode: "stripe" | "manual";
  /** Stripe test keys: shows the "no real money" note */
  testMode: boolean;
  /** E-books on sale, offered as optional add-ons at the lower "with a program" price */
  ebooks: { slug: string; title: string }[];
};

const START: CheckoutFormState = {};

export function ProgramPurchase({ program, paymentMode, testMode, ebooks }: Props) {
  const [state, formAction, pending] = useActionState(payProgramByCardAction, START);
  const { market, ready, price: priceFor, ebook: ebookPrices, money } = useRegion();
  const inPakistan = market.country === "PK";
  const cardOn = paymentMode === "stripe";

  // A program card can link here with ?months=4 to pre-select that duration.
  const monthsInUrl = useClientValue(() => Number(new URLSearchParams(window.location.search).get("months")), 0);
  const cancelled = useClientValue(() => new URLSearchParams(window.location.search).get("cancelled") === "1", false);
  const startMonths = program.durations.some((d) => d.months === monthsInUrl) ? monthsInUrl : program.durations[0].months;
  const [chosenMonths, setMonths] = useState<number | null>(null); // null until she clicks a duration
  const months = chosenMonths ?? startMonths;
  const duration = program.durations.find((d) => d.months === months) ?? program.durations[0];

  const [extra, setExtra] = useState<string[]>([]); // e-books she added
  const toggle = (slug: string, on: boolean) => setExtra((prev) => (on ? [...new Set([...prev, slug])] : prev.filter((s) => s !== slug)));
  const total = priceFor(months, program.ownPrices).amount + extra.length * ebookPrices.withPlan;
  const checkoutHref = `/checkout?program=${program.slug}&months=${months}${extra.length ? `&ebooks=${extra.join(",")}` : ""}`;

  return (
    <div className="card flex flex-col gap-4 p-6 md:sticky md:top-24">
      <RegionSelect />

      {program.durations.length > 1 ? (
        <div role="group" aria-label="Duration" className="inline-flex w-max gap-1 rounded-full bg-blush p-[3px]">
          {program.durations.map((d) => (
            <button
              key={d.months}
              type="button"
              aria-pressed={d.months === months}
              onClick={() => setMonths(d.months)}
              className="rounded-full px-4 py-1.5 text-sm text-muted aria-pressed:bg-brand aria-pressed:text-ink"
            >
              {durationLabel(d.months)}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-brand-dark">{durationLabel(duration.months, duration.isMinimum)}</p>
      )}

      <PriceTag months={months} own={program.ownPrices} />
      <p className="-mt-2 text-sm text-muted">One-time payment for {durationLabel(duration.months).toLowerCase()} of coaching.</p>

      {ebooks.length ? (
        <details className="rounded-[12px] border border-line px-3.5 py-2.5 text-sm">
          <summary className="cursor-pointer font-medium text-brand-dark">
            + Add a recipe e-book{ready ? ` (${money(ebookPrices.withPlan)} each with your program)` : ""}
          </summary>
          <div className="mt-2.5 grid gap-2">
            {ebooks.map((e) => (
              <label key={e.slug} className="flex cursor-pointer items-center gap-2.5">
                <input type="checkbox" checked={extra.includes(e.slug)} onChange={(ev) => toggle(e.slug, ev.target.checked)} className="h-4.5 w-4.5 flex-none accent-[var(--color-brand-dark)]" />
                {e.title}
              </label>
            ))}
          </div>
        </details>
      ) : null}

      {cancelled ? (
        <p role="status" className="rounded-lg bg-[#fcefd8] px-3 py-2 text-sm text-[#8a5300]">
          Payment was cancelled. No money was taken.
        </p>
      ) : null}

      {cardOn ? (
        <>
          <form action={formAction}>
            <input type="hidden" name="program" value={program.slug} />
            <input type="hidden" name="months" value={months} />
            <input type="hidden" name="country" value={market.country} />
            {extra.map((slug) => (
              <input key={slug} type="hidden" name="ebooks" value={slug} />
            ))}
            <button type="submit" className="btn w-full" disabled={pending || !ready}>
              <Lock className="h-4 w-4" />
              {pending ? "Opening secure payment…" : `Pay by card${ready ? ` · ${money(total)}` : ""}`}
            </button>
          </form>
          {inPakistan ? (
            <Link href={`${checkoutHref}&pay=bank`} className="btn btn-ghost w-full">
              <Bank className="h-4 w-4" /> Bank transfer / JazzCash / Easypaisa
            </Link>
          ) : null}
          {state.error ? (
            <p role="alert" className="text-sm text-brand-dark">
              {state.error}
            </p>
          ) : null}
          <p className="text-xs text-muted">Secure card payment by Stripe. Your program starts as soon as you pay.</p>
        </>
      ) : (
        <>
          <Link href={checkoutHref} className="btn w-full">
            Join now
          </Link>
          <p className="text-xs text-muted">
            {inPakistan ? "Pay by bank transfer or JazzCash / Easypaisa." : "We'll arrange your payment on WhatsApp."} Next: one short page (name, WhatsApp, email).
          </p>
        </>
      )}

      {cardOn && testMode ? (
        <p className="rounded-lg bg-blush px-3 py-2 text-xs text-muted">
          <b className="text-ink">Test mode:</b> payments use Stripe&apos;s test environment, so no real money is taken.
        </p>
      ) : null}
    </div>
  );
}
