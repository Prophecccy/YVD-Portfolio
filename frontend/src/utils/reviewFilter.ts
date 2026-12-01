export interface GoogleReview {
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  text: string;
  relativeTimeDescription: string;
  publishTime?: string;
  authorUri?: string;
}

/**
 * Editable blocklist of words and phrases used to filter out 5-star reviews
 * that contain profanity, insults, or trash-talk intended to bypass rating filters.
 */
export const BLOCKLIST_TERMS: readonly string[] = [
  // Profanity & vulgarities
  'fuck',
  'fucking',
  'shit',
  'bullshit',
  'bitch',
  'asshole',
  'bastard',
  'crap',
  'damn',
  'dick',
  'idiot',
  'moron',
  'stupid',
  'dumb',
  'loser',
  'suck',
  'sucks',

  // Trust, scam & dishonesty claims
  'scam',
  'scammer',
  'fraud',
  'cheat',
  'cheater',
  'cheating',
  'liar',
  'lying',
  'fake',
  'ripoff',
  'rip off',
  'con artist',
  'duplicate',
  'thief',

  // Quality & defect trash-talk
  'trash',
  'garbage',
  'rubbish',
  'junk',
  'terrible',
  'horrible',
  'awful',
  'pathetic',
  'worst',
  'useless',
  'worthless',
  'broken',
  'damaged',
  'cracked',
  'cheap',
  'flimsy',
  'shoddy',
  'defective',
  'bad quality',
  'poor quality',
  'low quality',
  'worst quality',
  'stink',
  'smells',
  'dirty',
  'stained',
  'torn',

  // Service & warning phrases
  'rude',
  'arrogant',
  'unprofessional',
  'avoid',
  'stay away',
  'do not buy',
  'dont buy',
  'never buy',
  'waste of money',
  'waste of time',
  'overpriced',
  'regret',
  'disappointed',
  'disappointing',
  'nightmare',
  'delayed',
  'no response',
  'ignored',
  'terrible service',
  'bad service',
  'poor service',
  'worst service',
];

function normalizeForModeration(input: string): { spaced: string; collapsed: string } {
  const deLeeted = input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Collapse 3+ repeated letters (e.g. "scaaam" -> "scam", "wooorst" -> "worst")
  const collapsed = deLeeted.replace(/(.)\1{2,}/g, '$1');
  return { spaced: deLeeted, collapsed };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const COMPILED_BLOCKLIST = BLOCKLIST_TERMS.map(
  (term) => new RegExp(`\\b${escapeRegex(term)}\\b`, 'i')
);

/**
 * Returns true if the review text contains any blocklisted word or phrase
 * (including basic leetspeak and repeated-character bypass attempts).
 */
export function containsBlockedContent(text: string): boolean {
  const { spaced, collapsed } = normalizeForModeration(text);
  if (!spaced) return true;
  return COMPILED_BLOCKLIST.some((pattern) => pattern.test(spaced) || pattern.test(collapsed));
}

/**
 * Strictly keeps only 5-star, non-empty reviews that pass the blocklist check.
 */
export function filterApprovedReviews(reviews: GoogleReview[]): GoogleReview[] {
  return reviews.filter((review) => {
    if (review.rating !== 5) return false;
    if (typeof review.text !== 'string') return false;
    const trimmed = review.text.trim();
    if (trimmed.length === 0) return false;
    if (containsBlockedContent(trimmed)) return false;
    return true;
  });
}
