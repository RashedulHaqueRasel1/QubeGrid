"use client";
import { useTheme } from "@/context/ThemeContext";
import { PhotoText } from "../HomeSections";
import { PageHead, Photo, StoreLink } from "../parts";

export function AboutPage() {
  const { about } = useTheme().settings;
  return (
    <>
      <PageHead title={about.heading} text={about.intro} />
      <div className="sf-wrap">
        <div className="sf-photo">
          <Photo src={about.image} alt="" eager className="aspect-[4/3] w-full @4xl:aspect-[21/9]" />
        </div>
      </div>
      {(about.storyHeading || about.storyText) && <PhotoText heading={about.storyHeading} text={about.storyText} image={about.storyImage} side="right" />}
      {about.values.length > 0 && (
        <section className="bg-(--surface)">
          <div className="sf-wrap sf-section">
            <h2 className="sf-h2">{about.valuesHeading}</h2>
            <dl className="mt-8 grid gap-8 @2xl:grid-cols-3 @4xl:gap-12">
              {about.values.map((v) => (
                <div key={v.id} className="border-t-2 border-(--primary) pt-4">
                  <dt className="text-lg font-semibold">{v.title}</dt>
                  <dd className="mt-1.5 text-(--muted)">{v.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}
      {(about.ctaHeading || about.buttonText) && (
        <section className="bg-(--primary) text-(--on-primary)">
          <div className="sf-wrap flex flex-col items-start justify-between gap-6 py-14 @2xl:flex-row @2xl:items-center">
            <h2 className="sf-h2">{about.ctaHeading}</h2>
            {about.buttonText && (
              <StoreLink to={about.buttonUrl} className="sf-btn shrink-0 border-current! bg-transparent! hover:bg-current/10!">
                {about.buttonText}
              </StoreLink>
            )}
          </div>
        </section>
      )}
    </>
  );
}
