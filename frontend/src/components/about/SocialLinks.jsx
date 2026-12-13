const socialProfiles = [
  {
    field: "instagram",
    label: "Instagram",
    title: "Instagram",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
        <rect
          x="3.2"
          y="3.2"
          width="17.6"
          height="17.6"
          rx="5.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="4.1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="17.8" cy="6.5" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
  {
    field: "x",
    label: "X",
    title: "X",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
        <path
          fill="currentColor"
          d="M18.9 2h3.1l-6.8 7.8L23.2 22H17l-4.9-7.5L5.5 22H2.4l7.2-8.3L1.8 2h6.4l4.4 6.9L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z"
        />
      </svg>
    ),
  },
  {
    field: "linkedin",
    label: "LinkedIn",
    title: "LinkedIn",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="8" cy="8" r="1.2" fill="currentColor" />
        <path
          d="M8 11v5M12 16v-5m0 2.2c0-1.2.9-2.2 2.2-2.2s1.8.8 1.8 2.2V16"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
  {
    field: "email",
    label: "Gmail",
    title: "Gmail",
    external: false,
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden="true">
        <path
          d="M3.3 6.4v11.2h17.4V6.4L12 12.8 3.3 6.4Z"
          fill="none"
          stroke="#EA4335"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="M3.3 7v10.6"
          fill="none"
          stroke="#4285F4"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
        <path
          d="M20.7 7v10.6"
          fill="none"
          stroke="#34A853"
          strokeLinecap="round"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
];

function SocialLinks({ links = {} }) {
  return socialProfiles
    .filter(({ field }) => Boolean(links[field]))
    .map(({ field, label, title, external, icon }) => (
      <a
        key={field}
        href={field === "email" ? `mailto:${links.email}` : links[field]}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        aria-label={
          external
            ? `${label} profile (opens in a new tab)`
            : "Email via Gmail"
        }
        title={title}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {icon}
      </a>
    ));
}

export default SocialLinks;
