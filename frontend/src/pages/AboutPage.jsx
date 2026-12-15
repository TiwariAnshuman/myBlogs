import { useEffect, useRef, useState } from "react";
import { Code2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";

import { aboutContent } from "../data/aboutContent";
import { useSiteSettings } from "../context/useSiteSettings.js";
import SocialLinks from "../components/about/SocialLinks.jsx";
import { useSeo } from "../hooks/useSeo.js";

function AboutPage() {
  const pageRef = useRef(null);
  const [profileImageFailedUrl, setProfileImageFailedUrl] = useState("");
  const [additionalImageFailedUrl, setAdditionalImageFailedUrl] = useState("");
  const { settings, error: settingsError } = useSiteSettings();
  const reduceMotion = useReducedMotion();
  const profileImageUrl = settings.aboutProfileImage.url;
  const additionalImageUrl = settings.aboutAdditionalImage.url;
  const showProfileImage =
    Boolean(profileImageUrl) && profileImageFailedUrl !== profileImageUrl;
  const showAdditionalImage =
    Boolean(additionalImageUrl) &&
    additionalImageFailedUrl !== additionalImageUrl;

  useSeo({
    title: "About",
    description:
      aboutContent?.intro ||
      "About Anshuman Tiwari and the myBlogs project.",
    canonical: `${window.location.origin}/about`,
    image: profileImageUrl || undefined,
    type: "profile",
  });

  useEffect(() => {
    if (reduceMotion || !pageRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      const entrance = gsap.timeline({
        defaults: { ease: "power2.out" },
      });

      entrance
        .from("[data-profile-photo]", {
          autoAlpha: 0,
          y: 12,
          duration: 0.55,
        })
        .from(
          "[data-profile-name]",
          { autoAlpha: 0, y: 10, duration: 0.45 },
          "-=0.25",
        )
        .from(
          "[data-profile-intro]",
          { autoAlpha: 0, y: 8, duration: 0.4 },
          "-=0.2",
        );
    }, pageRef);

    return () => context.revert();
  }, [reduceMotion]);

  return (
    <main
      ref={pageRef}
      className="flex min-h-[calc(100svh-5.1rem)] items-center justify-center px-6 py-10 md:px-10 md:py-12"
    >
      <section
        aria-labelledby="about-name"
        className="flex w-full max-w-5xl flex-col items-center gap-10 text-center md:gap-12 md:text-left"
      >
        <div className="flex w-full flex-col items-center gap-7 md:flex-row md:gap-12">
          <div
            data-profile-photo
            role={showProfileImage ? undefined : "img"}
            aria-label={
              showProfileImage
                ? undefined
                : `Profile photo placeholder for ${aboutContent.name}`
            }
            className="h-52 w-44 shrink-0 overflow-hidden border border-border bg-editor sm:h-60 sm:w-48 md:h-72 md:w-60"
          >
            {showProfileImage ? (
              <img
                src={profileImageUrl}
                alt={settings.aboutProfileImage.alt || aboutContent.name}
                decoding="async"
                className="h-full w-full object-cover"
                onError={() => setProfileImageFailedUrl(profileImageUrl)}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span
                  aria-hidden="true"
                  className="font-serif text-6xl tracking-tight text-accent/70 md:text-7xl"
                >
                  AT
                </span>
              </div>
            )}
          </div>

          <div className="flex max-w-lg flex-col items-center md:items-start">
            <h1
              id="about-name"
              data-profile-name
              className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
            >
              {aboutContent.name}
            </h1>
            <p
              data-profile-intro
              className="mt-4 max-w-md text-base leading-7 text-muted sm:text-lg sm:leading-8"
            >
              {aboutContent.introduction}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <motion.a
                href={aboutContent.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile (opens in a new tab)"
                title="GitHub"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Code2 size={20} strokeWidth={1.7} aria-hidden="true" />
              </motion.a>
              <SocialLinks links={settings.socialLinks} />
            </div>
          </div>
        </div>

        {showAdditionalImage && (
          <figure className="w-full max-w-3xl overflow-hidden border border-border bg-editor">
            <img
              src={additionalImageUrl}
              alt={settings.aboutAdditionalImage.alt}
              loading="lazy"
              decoding="async"
              className="max-h-[34rem] w-full object-cover"
              onError={() => setAdditionalImageFailedUrl(additionalImageUrl)}
            />
          </figure>
        )}

        {settingsError && (
          <p
            role="status"
            className="text-xs leading-5 text-muted"
          >
            {settingsError}
          </p>
        )}
      </section>
    </main>
  );
}

export default AboutPage;
