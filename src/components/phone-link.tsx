import { org } from "@/content/org";

const tones = {
  gold: "text-gold hover:text-[#f0c15a]",
  paper: "text-paper hover:text-gold",
  forest: "text-forest hover:text-pine",
};

export function PhoneLink({
  tone = "gold",
  className = "",
  phoneDisplay = org.phoneDisplay,
  phoneTel = org.phoneTel,
}: {
  tone?: keyof typeof tones;
  className?: string;
  phoneDisplay?: string;
  phoneTel?: string;
}) {
  return (
    <a href={`tel:${phoneTel}`} className={`inline-flex items-center gap-2 font-serif tracking-tight ${tones[tone]} ${className}`}>
      <PhoneIcon />
      <span>{phoneDisplay}</span>
    </a>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[0.85em] w-[0.85em] shrink-0" aria-hidden>
      <path
        fill="currentColor"
        d="M7.2 3.6c.4-.4 1-.5 1.5-.3l2.2.9c.5.2.8.7.8 1.2l-.3 2.4a1.3 1.3 0 0 1-.7 1l-1.3.7a10.6 10.6 0 0 0 4.7 4.7l.7-1.3c.2-.4.6-.6 1-.7l2.4-.3c.5 0 1 .3 1.2.8l.9 2.2c.2.5.1 1.1-.3 1.5l-1.6 1.6c-.4.4-1 .6-1.6.5C10.2 18.8 5.2 13.8 4.1 7.2c-.1-.6.1-1.2.5-1.6L7.2 3.6Z"
      />
    </svg>
  );
}
