const outsideArticle = "https://www.outsideonline.com/culture/active-families/best-backpacking-camps-teens-out-west";

export function FooterFeatured() {
  return (
    <a
      href={outsideArticle}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-pine px-4 py-4 hover:border-white/20 sm:px-5"
      aria-label="Outside Magazine: Best Backpacking Camps for Teens Out West"
    >
      <img src="/outside-magazine-logo.png" alt="" className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
      <div className="min-w-0">
        <p className="text-sm font-medium text-paper">Featured in Outside Magazine</p>
        <p className="mt-1 text-sm leading-relaxed text-paper/75">
          Best backpacking camp for teens out West · More than 1,500 five-star reviews
        </p>
      </div>
    </a>
  );
}
