import { QuoteCarousel } from "@/components/quote-carousel";
import { TRIPADVISOR_LOGO, type TripadvisorHomeBlock, type TripadvisorHomeReview } from "@/lib/tripadvisor-review-types";

export function TripadvisorReviews({ block, embedded = false }: { block: TripadvisorHomeBlock; embedded?: boolean }) {
  const frame = embedded ? "mt-12" : "mx-auto max-w-6xl px-4 py-16 lg:px-6";
  return (
    <section className={frame} aria-labelledby="tripadvisor-reviews-heading">
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href={block.listingUrl} target="_blank" rel="noreferrer">
            {/* The lockup is Tripadvisor’s logo, required beside their rating. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TRIPADVISOR_LOGO} alt="Tripadvisor" className="h-6 w-auto" />
          </a>
          <RatingMark icon={block.ratingIcon} rating={block.rating} />
          <ListingSummary rating={block.rating} count={block.count} listingUrl={block.listingUrl} />
        </div>
        <h2 id="tripadvisor-reviews-heading" className="mt-4 font-serif text-4xl tracking-tight text-forest">
          {block.headline}
        </h2>
        {block.intro ? <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{block.intro}</p> : null}
      </div>
      {embedded ? (
        <ul className="mt-6 grid max-w-3xl gap-4">
          {block.reviews.map((review) => (
            <li key={review.id}>
              <ReviewCard review={review} />
            </li>
          ))}
        </ul>
      ) : (
        <QuoteCarousel label="Tripadvisor reviews">
          {block.reviews.map((review) => (
            <div key={review.id} className="mx-auto max-w-3xl">
              <ReviewCard review={review} />
            </div>
          ))}
        </QuoteCarousel>
      )}
      <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
        <a href={block.listingUrl} target="_blank" rel="noreferrer" className="text-forest underline-offset-2 hover:underline">
          More on Tripadvisor
        </a>
        {block.writeUrl ? (
          <a href={block.writeUrl} target="_blank" rel="noreferrer" className="text-forest underline-offset-2 hover:underline">
            Write a review
          </a>
        ) : null}
      </p>
    </section>
  );
}

function ReviewCard({ review }: { review: TripadvisorHomeReview }) {
  const excerpt = excerptOf(review.quote);
  return (
    <figure className="flex h-full flex-col rounded-3xl border border-line bg-card p-5 text-left">
      <Bubbles icon={review.bubbles} rating={5} />
      {review.title ? <p className="mt-3 text-sm font-medium leading-relaxed text-forest">“{review.title}”</p> : null}
      <blockquote className="mt-3 text-sm leading-relaxed">“{excerpt.text}”</blockquote>
      {excerpt.truncated ? (
        <a href={review.url} target="_blank" rel="noreferrer" className="mt-2 text-sm font-medium text-forest underline-offset-2 hover:underline">
          Read more
        </a>
      ) : null}
      <figcaption className="mt-4 text-sm">
        <a href={review.url} target="_blank" rel="noreferrer" className="font-medium text-forest underline-offset-2 hover:underline">
          Tripadvisor traveler {review.author}
        </a>
        <time dateTime={review.published} className="mt-0.5 block text-muted">
          {review.when}
        </time>
      </figcaption>
    </figure>
  );
}

function ListingSummary({ rating, count, listingUrl }: { rating: number | null; count: number | null; listingUrl: string }) {
  const label = [rating != null ? rating.toFixed(1) : null, count != null ? `${count.toLocaleString("en-US")} reviews` : null].filter(Boolean).join(" · ");
  if (!label) return null;
  return (
    <a href={listingUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-forest underline-offset-2 hover:underline">
      {label}
    </a>
  );
}

function RatingMark({ icon, rating }: { icon: string; rating: number | null }) {
  if (!icon || rating == null) return null;
  return (
    // Bubble art comes from Tripadvisor. Their display rules require this graphic.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={icon} alt={`${rating.toFixed(1)} out of 5 on Tripadvisor`} className="h-5 w-auto bg-white" style={{ minWidth: 55 }} />
  );
}

function Bubbles({ icon, rating }: { icon: string; rating: number }) {
  if (!icon) return <p className="text-sm text-forest">{rating} out of 5</p>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={icon} alt={`${rating} out of 5 on Tripadvisor`} className="h-4 w-auto bg-white" style={{ minWidth: 55 }} />
  );
}

function excerptOf(quote: string) {
  if (quote.length <= 700) return { text: quote, truncated: false };
  const cut = quote.slice(0, 700).replace(/\s+\S*$/, "");
  return { text: cut || quote.slice(0, 700), truncated: true };
}
