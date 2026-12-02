"use client";

/**
 * "How would you like to pay?" for clients in Pakistan when card payments are on:
 *   card  -> Stripe's secure card page
 *   bank  -> bank transfer / JazzCash / Easypaisa (her order page shows the details, the coach confirms it)
 * Sends the choice to the server as the form field "payWith". Outside Pakistan this isn't shown (card only).
 * Used by the checkout (CheckoutForm) and the e-book page (EbookBuy).
 */
import { Bank, Lock } from "@/components/ui/Icons";

export type PayWith = "card" | "bank";

type Props = { value: PayWith; onChange: (value: PayWith) => void };

const OPTIONS: { value: PayWith; title: string; text: string; Icon: typeof Lock }[] = [
  { value: "card", title: "Pay by card", text: "Debit or credit card, secure payment by Stripe", Icon: Lock },
  { value: "bank", title: "Bank transfer / JazzCash / Easypaisa", text: "We confirm your payment, then everything unlocks", Icon: Bank },
];

export function PayWithChoice({ value, onChange }: Props) {
  return (
    <fieldset className="mt-5">
      <legend className="field-label">How would you like to pay?</legend>
      <input type="hidden" name="payWith" value={value} />
      <div className="grid gap-2">
        {OPTIONS.map(({ value: option, title, text, Icon }) => (
          <label
            key={option}
            className={`flex cursor-pointer items-center gap-3 rounded-[12px] border-2 p-3 transition ${value === option ? "border-brand bg-blush" : "border-line bg-white hover:border-brand/60"}`}
          >
            <input type="radio" name="pay-with-choice" value={option} checked={value === option} onChange={() => onChange(option)} className="h-4.5 w-4.5 flex-none accent-[var(--color-brand-dark)]" />
            <Icon className="h-5 w-5 flex-none text-brand-dark" />
            <span className="text-sm leading-snug">
              <b className="block text-[15px] font-semibold">{title}</b>
              <span className="text-muted">{text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
