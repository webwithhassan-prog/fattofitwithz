/**
 * /checkout?program=fat-loss&months=2&ebooks=desi-weightloss-recipes,healthy-desserts  (old links: &ebook=1 = the first e-book)
 * Order summary + the few details we need before payment (name, email, WhatsApp, password).
 * Everything else (health, food, measurements) she fills in later in her Personal Wellness Profile.
 * Logged-in members only confirm their WhatsApp number.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { RegionProvider } from "@/components/pricing/RegionProvider";
import { getEbooks, getExchangeRates, getPaymentSettings, getPriceTable, getProgram, getRegions } from "@/lib/content";
import { getCurrentMember } from "@/lib/auth/session.server";
import { buildMetadata } from "@/lib/seo";
import { isStripeTestMode } from "@/lib/stripe.server";
import { paymentMode } from "@/lib/checkout.server";

export const metadata = buildMetadata({ title: "Checkout", path: "/checkout", noIndex: true });

type PageProps = { searchParams: Promise<{ program?: string; months?: string; ebook?: string; ebooks?: string; cancelled?: string; pay?: string }> };

export default async function CheckoutPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const program = await getProgram(query.program ?? "");
  if (!program) notFound();

  const requested = Number(query.months);
  const duration = program.durations.find((d) => d.months === requested) ?? program.durations[0];
  const [ebooks, regions, table, rates, member, mode, payments] = await Promise.all([
    getEbooks(),
    getRegions(),
    getPriceTable(),
    getExchangeRates(),
    getCurrentMember(),
    paymentMode(),
    getPaymentSettings(),
  ]);

  return (
    <RegionProvider regions={regions} table={table} rates={rates}>
      <section className="section bg-gradient-to-b from-blush to-bg">
        <div className="container-site max-w-[960px]">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
            <Link href="/programs" className="hover:text-brand-dark">Programs</Link> /{" "}
            <Link href={`/programs/${program.slug}`} className="hover:text-brand-dark">{program.name}</Link> /{" "}
            <span aria-current="page" className="text-ink">Checkout</span>
          </nav>
          <h1 className="mb-8 text-[clamp(32px,5vw,48px)]">
            Almost <span className="script">there</span>
          </h1>
          <CheckoutForm
            program={{ slug: program.slug, name: program.name, focus: program.focus, ownPrices: program.ownPrices }}
            months={duration.months}
            durationLabel={duration.label}
            ebooks={ebooks.map(({ slug, title, cover }) => ({ slug, title, cover }))}
            startWithEbooks={query.ebooks ? query.ebooks.split(",") : query.ebook === "1" && ebooks[0] ? [ebooks[0].slug] : []}
            member={member ? { email: member.email, fullName: member.fullName ?? "", phone: member.phone ?? "" } : null}
            cancelled={query.cancelled === "1"}
            startPayWith={query.pay === "bank" ? "bank" : "card"}
            paymentMode={mode}
            payMethods={{
              bank: { enabled: payments.bank.enabled, bankName: payments.bank.bankName, logo: payments.bank.logo },
              wallet: { enabled: payments.wallet.enabled, logos: payments.wallet.logos },
            }}
            testMode={isStripeTestMode()}
          />
        </div>
      </section>
    </RegionProvider>
  );
}
