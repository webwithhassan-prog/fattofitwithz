"use client";

/**
 * "Watch & learn" on the homepage: Zaineb's YouTube videos (admin > Homepage text > Videos).
 * A slider like the Programs one: 1 video (+ a peek of the next) on phones, 2 on tablets, 3 on computers;
 * swipe, arrows or dots to move. Each shows its YouTube picture with a play button; the real player loads only when tapped
 * (youtube-nocookie.com, so no YouTube cookies before she plays), which keeps the page fast.
 */
import Image from "next/image";
import { useState } from "react";
import { Play } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CarouselDots, SideArrows } from "@/components/ui/CarouselControls";
import { useCarousel } from "@/components/ui/useCarousel";

type Props = { videos: { id: string; title: string }[]; channelHref?: string };

export function VideoSection({ videos, channelHref }: Props) {
  const [playing, setPlaying] = useState<string | null>(null);
  const [viewportRef, c] = useCarousel();
  if (!videos.length) return null;

  return (
    <section className="section" id="videos" aria-label="Videos from Zaineb">
      <div className="container-site">
        <SectionHeading
          kicker="Watch & learn"
          title="Learn from"
          highlight="Zaineb"
          lead="Short talks on PCOS, your diet plan, inflammation and staying consistent."
        />
        <div className="relative">
          <SideArrows
            canPrev={c.canPrev}
            canNext={c.canNext}
            prev={c.prev}
            next={c.next}
            label="video"
          />
          <div
            ref={viewportRef}
            className="overflow-hidden"
            aria-roledescription="carousel"
            aria-label="Videos"
          >
            <ul className="-ml-4 flex py-2">
              {videos.map((v) => (
                <li
                  key={v.id}
                  className="min-w-0 flex-[0_0_88%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
                  aria-roledescription="slide"
                >
                  <div className="card h-full overflow-hidden">
                    <div className="relative aspect-video bg-ink">
                      {playing === v.id ? (
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`}
                          title={v.title}
                          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                          allowFullScreen
                          className="absolute inset-0 h-full w-full"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlaying(v.id)}
                          className="group absolute inset-0"
                          aria-label={`Play video: ${v.title}`}
                        >
                          <Image
                            src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                            className="object-cover transition duration-300 group-hover:scale-[1.03]"
                          />
                          <span className="absolute inset-0 grid place-items-center bg-ink/20 transition group-hover:bg-ink/30">
                            <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-ink shadow-lg">
                              <Play className="ml-0.5 h-6 w-6" />
                            </span>
                          </span>
                        </button>
                      )}
                    </div>
                    <p className="p-3.5 text-[15px] leading-snug font-semibold">
                      {v.title}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <CarouselDots count={c.snapCount} selected={c.selected} goTo={c.goTo} />
        {channelHref ? (
          <p className="mt-6 text-center">
            <a
              href={channelHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              More videos on YouTube
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
