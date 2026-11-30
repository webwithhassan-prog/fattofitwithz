/**
 * HOMEPAGE - approved Blossom design (docs/13-approved-design-decisions.md).
 * Sections, top to bottom:
 *   Hero carousel -> Trust strip -> Programs carousel -> Recommended carousel ->
 *   How it works -> Before/after -> Videos ("Watch & learn") -> Highlight cards -> FAQ
 *   (The founder photo slider was removed on 2026-11-24 at the client's request.)
 */
import Link from "next/link";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrustStrip } from "@/components/home/TrustStrip";
import { StepsSection } from "@/components/home/StepsSection";
import { WeightChange } from "@/components/home/WeightChange";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { HighlightBadges } from "@/components/home/HighlightBadges";
import { VideoSection } from "@/components/home/VideoSection";
import { Stars } from "@/components/ui/Stars";
import { FaqList } from "@/components/home/FaqList";
import { ProgramsCarousel } from "@/components/programs/ProgramsCarousel";
import { RecommendedCarousel } from "@/components/programs/RecommendedCarousel";
import { RegionProvider } from "@/components/pricing/RegionProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getFaqs,
  getGoals,
  getHeroBanners,
  getHomeVideos,
  getSettings,
  getHomeFaqs,
  getPagePhotos,
  getExchangeRates,
  getPriceTable,
  getPrograms,
  getRegions,
  whatsappLink,
} from "@/lib/content";
import { buildMetadata, faqSchema, founderSchema } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/",
  description:
    "Online nutrition and fitness coaching for women by nutritionist Zaineb Danish. Programs for fat loss, PCOS, thyroid and diabetes, built around desi food.",
});

export default async function HomePage() {
  const [hero, homeFaqs, allFaqs, programs, goals, regions, table, whatsappHref, pagePhotos, rates, videos, settings] = await Promise.all([
    getHeroBanners(),
    getHomeFaqs(),
    getFaqs(),
    getPrograms(),
    getGoals(),
    getRegions(),
    getPriceTable(),
    whatsappLink(),
    getPagePhotos(),
    getExchangeRates(),
    getHomeVideos(),
    getSettings(),
  ]);

  return (
    <>
      <JsonLd data={[await founderSchema(), faqSchema(homeFaqs)]} />

      <HeroCarousel banners={hero.banners} autoplayMs={hero.autoplayMs} whatsappHref={whatsappHref} />
      <TrustStrip />

      <RegionProvider regions={regions} table={table} rates={rates}>
        <section className="section" id="programs">
          <div className="container-site">
            <SectionHeading
              kicker="Programs"
              title="Choose your"
              highlight="program"
              lead="Every program includes a personalized diet plan on WhatsApp, recorded home workouts and regular follow-ups."
            />
            <ProgramsCarousel programs={programs} />
          </div>
        </section>

        <section className="section bg-blush" id="recommended">
          <div className="container-site">
            <SectionHeading
              kicker="Recommended for you"
              title="What's your"
              highlight="main goal?"
              lead="Pick one and we'll line up the programs that fit best."
            />
            <RecommendedCarousel goals={goals} programs={programs} />
          </div>
        </section>
      </RegionProvider>

      <StepsSection />

      <section className="section bg-blush" id="results">
        <div className="container-site grid items-center gap-[clamp(24px,5vw,64px)] md:grid-cols-2">
          <BeforeAfter before={pagePhotos.before.src} after={pagePhotos.after.src} beforeAlt={pagePhotos.before.alt} afterAlt={pagePhotos.after.alt} beforePosition={pagePhotos.before.position} afterPosition={pagePhotos.after.position} />
          <Reveal>
            <div className="gold-rule gold-rule-left">
              <span className="kicker">Real people. Real results.</span>
            </div>
            <h2 className="mt-3 text-[clamp(30px,4.4vw,46px)]">
              Transformations that <span className="script">inspire</span>
            </h2>
            <p className="lead mt-3.5">
              Drag the handle to compare. Every story on our testimonials page comes with the result and the program used.
            </p>
            <WeightChange beforeKg={pagePhotos.beforeKg} afterKg={pagePhotos.afterKg} className="mt-5 text-[26px]" />
            <p>
              <Stars size="h-[18px] w-[18px]" />
            </p>
            <p className="mt-2 text-xs text-muted">Individual results vary.</p>
            <Link href="/testimonials" className="btn btn-ghost mt-5">
              See all transformations
            </Link>
          </Reveal>
        </div>
      </section>

      <VideoSection videos={videos} channelHref={settings.social.youtube || undefined} />

      <HighlightBadges />

      <section className="section bg-blush" id="faq">
        <div className="container-site">
          <SectionHeading kicker="FAQ" title="Questions," highlight="answered" />
          <FaqList items={homeFaqs} />
          <p className="mt-8 text-center">
            <Link href="/faq" className="btn btn-ghost">
              Read all {allFaqs.length} FAQs
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
