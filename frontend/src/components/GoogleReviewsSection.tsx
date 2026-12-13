import { useState, useEffect } from 'react';
import { Star, ExternalLink, ShieldCheck, User } from 'lucide-react';
import { GoogleGLogo, GoogleMapsLogo } from './BrandLogos';
import { filterApprovedReviews } from '../utils/reviewFilter';
import { VERIFIED_GOOGLE_REVIEWS, GOOGLE_MAPS_REVIEWS_URL } from '../data/reviews';
import { GOOGLE_RATING_VALUE, GOOGLE_REVIEW_COUNT } from '../utils/seo';
import './GoogleReviewsSection.css';

const INITIAL_VISIBLE_COUNT = 6;

const AVATAR_PALETTE = [
  '#1A73E8',
  '#0F9D58',
  '#D93025',
  '#E37400',
  '#8E24AA',
  '#00897B',
] as const;

function getAvatarBg(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

const GoogleReviewsSection = () => {
  const [showAll, setShowAll] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const initialCount = isMobile ? 2 : INITIAL_VISIBLE_COUNT;
  const approvedReviews = filterApprovedReviews(VERIFIED_GOOGLE_REVIEWS);
  const visibleReviews = showAll
    ? approvedReviews
    : approvedReviews.slice(0, initialCount);

  return (
    <section className="reviews-section" id="reviews" aria-label="Google 5-Star Client Reviews">
      <div className="reviews-container">
        <div className="reviews-header">
          <div className="reviews-title-block">
            <span className="reviews-eyebrow">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Verified Google Business Reviews</span>
            </span>
            <h2>Five-Star Impressions.</h2>
            <p className="reviews-subhead">
              Verified 5-star client feedback from our Google Business profile.
            </p>
          </div>

          <div className="reviews-summary-actions">
            <div className="reviews-score-pill" aria-label={`Rated ${GOOGLE_RATING_VALUE} out of 5 across ${GOOGLE_REVIEW_COUNT} Google reviews`}>
              <span className="score-number">{GOOGLE_RATING_VALUE}</span>
              <span className="score-stars" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <Star key={starIdx} size={13} fill="currentColor" />
                ))}
              </span>
              <span className="score-count">({GOOGLE_REVIEW_COUNT} reviews)</span>
            </div>
            <a
              href={GOOGLE_MAPS_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="card-pill reviews-maps-btn"
            >
              <GoogleGLogo size={15} />
              <span>View on Google</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        {approvedReviews.length > 0 ? (
          <>
            <div className="reviews-grid">
              {visibleReviews.map((review, idx) => (
                <article key={`${review.authorName}-${idx}`} className="review-card">
                  <div className="review-card-top">
                    <div className="review-stars" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star key={starIdx} size={14} fill="currentColor" aria-hidden="true" />
                      ))}
                    </div>
                    {review.relativeTimeDescription && (
                      <span className="review-time">{review.relativeTimeDescription}</span>
                    )}
                  </div>

                  <blockquote className="review-quote">&ldquo;{review.text}&rdquo;</blockquote>

                  <div className="review-author">
                    {review.authorPhotoUrl ? (
                      <img
                        src={review.authorPhotoUrl}
                        alt={review.authorName}
                        className="review-avatar"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span
                        className="review-avatar-fallback"
                        aria-hidden="true"
                        style={{ backgroundColor: getAvatarBg(review.authorName) }}
                      >
                        <User size={17} strokeWidth={2.1} />
                      </span>
                    )}
                    <span className="review-author-name">{review.authorName}</span>
                  </div>
                </article>
              ))}
            </div>

            {approvedReviews.length > initialCount && (
              <div className="reviews-toggle-wrap">
                <button
                  type="button"
                  className="card-pill reviews-toggle-btn"
                  onClick={() => setShowAll((prev) => !prev)}
                >
                  {showAll
                    ? 'Show Fewer Reviews'
                    : `Show ${approvedReviews.length - initialCount} More Five-Star Reviews`}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="reviews-empty-card">
            <div className="reviews-stars-row" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={16} fill="currentColor" />
              ))}
            </div>
            <p>
              Read what clients say about Yadhu Associates &amp; Vivid Designs on Google Maps, or share your own 5-star experience.
            </p>
            <a
              href={GOOGLE_MAPS_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="reviews-google-link"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <GoogleMapsLogo size={15} />
              <span>Read &amp; Leave Reviews on Google Maps &rarr;</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

export default GoogleReviewsSection;
