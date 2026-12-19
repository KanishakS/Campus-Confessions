const MODERATION_TIMEOUT_MS = 4000;
const SEXUAL_CONTENT_REASON =
  'Sexual content is not allowed. Keep it respectful.';

const ROLL_NUMBER_PATTERNS = [
  /(?:^|\D)2610(?:[\s.-]*\d){6}(?:\D|$)/,
  /\broll\s*(?:no\.?|number|#|:|-)?\s*\d+/i,
];

const PHONE_PATTERNS = [
  /(?:\+91[\s-]*)?[6-9](?:[\s-]*\d){9}\b/,
  /(?:\d[\s-]*){10,}/,
];

const EMAIL_PATTERNS = [
  /\S+@\S+\.\S+/,
  /@\s*[a-z0-9-]+\s*\.\s*[a-z]{2,}/i,
];

const LINK_PATTERNS = [
  /https?:\/\//i,
  /\bwww\./i,
  /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rebrand\.ly|shorturl\.at|cutt\.ly|rb\.gy|tiny\.cc|lnkd\.in|youtu\.be|wa\.me|t\.me)\b/i,
];

const PERSONAL_DETAILS_PATTERNS = [
  /\broom\s*(?:no\.?|number|#)\b/i,
  /\bhostel\s*room\b/i,
  /\bblock[\s#-]*\d+\b/i,
  /\b(?:uska|uski|uske|her|his|their)\s*(?:no\.?|num|number|phone|mobile|insta|instagram|snap|snapchat)\b/i,
];

// Strong, unambiguous abuse roots used for consonant-skeleton and one-letter-deleted matching.
// Every root here is vetted to avoid colliding with normal English, Hinglish, or Punjabi words.
const STRONG_ABUSE_ROOTS = [
  'motherfucker',
  'sisterfucker',
  'asshole',
  'bastard',
  'bullshit',
  'dickhead',
  'madarchod',
  'maderchod',
  'bhenchod',
  'behenchod',
  'bhainchod',
  'behanchod',
  'penchod',
  'painchod',
  'phenchod',
  'phainchod',
  'panchod',
  'bhosdike',
  'bhosadike',
  'bhosdiwale',
  'bhosadiwale',
  'bhosda',
  'chutiyapa',
  'chutmarike',
  'haramkhor',
  'haramzada',
  'haramjadi',
  'haramjada',
  'kanjar',
  'kanjri',
  'gashti',
];

// Roots safe for whole-word 1-letter-deleted matching (where skeleton alone would be too short/ambiguous).
const ONE_CHAR_DELETE_ONLY_ROOTS = [
  'chutiya',
  'chutiye',
  'gandu',
  'gaandu',
  'bhadwa',
  'bharwa',
  'fuddi',
  'phuddi',
];

function stripVowelsAndDedupe(word) {
  return word.replace(/[aeiou]/g, '').replace(/([a-z])\1+/g, '$1');
}

const STRONG_SKELETONS = new Set(
  STRONG_ABUSE_ROOTS.map(stripVowelsAndDedupe).filter((s) => s.length >= 4),
);

const ONE_LETTER_DELETED_WORDS = (() => {
  const variants = new Set();
  for (const root of [...STRONG_ABUSE_ROOTS, ...ONE_CHAR_DELETE_ONLY_ROOTS]) {
    variants.add(root);
    if (root.length >= 5) {
      for (let i = 0; i < root.length; i += 1) {
        const deleted = root.slice(0, i) + root.slice(i + 1);
        if (deleted.length >= 4) {
          variants.add(deleted);
        }
      }
    }
  }
  return variants;
})();

// Strong, unambiguous sexual-content roots for skeleton and 1-letter-deleted matching.
const STRONG_SEXUAL_ROOTS = [
  'blowjob',
  'handjob',
  'rimjob',
  'footjob',
  'boobjob',
  'cumshot',
  'deepthroat',
  'masturbate',
  'masturbation',
  'masturbating',
  'orgasm',
  'clitoris',
  'pornhub',
  'onlyfans',
  'xvideos',
  'xhamster',
  'brazzers',
  'redtube',
  'threesome',
  'foursome',
  'gangbang',
  'bukkake',
  'vibrator',
  'fingering',
  'hentai',
  'chudwana',
  'hastmaithun',
  'sambhog',
];

const ONE_CHAR_DELETE_SEXUAL_ROOTS = [
  'vagina',
  'dildo',
  'pussy',
  'boobs',
  'boobies',
  'nudes',
  'chudai',
  'chuchi',
  'chuchiya',
];

const STRONG_SEXUAL_SKELETONS = new Set(
  STRONG_SEXUAL_ROOTS.map(stripVowelsAndDedupe).filter((s) => s.length >= 4),
);

const ONE_LETTER_DELETED_SEXUAL_WORDS = (() => {
  const variants = new Set();
  for (const root of [
    ...STRONG_SEXUAL_ROOTS,
    ...ONE_CHAR_DELETE_SEXUAL_ROOTS,
  ]) {
    variants.add(root);
    if (root.length >= 5) {
      for (let i = 0; i < root.length; i += 1) {
        const deleted = root.slice(0, i) + root.slice(i + 1);
        if (deleted.length >= 4) {
          variants.add(deleted);
        }
      }
    }
  }
  return variants;
})();

const WORD_AND_PHRASE_SEXUAL_PATTERNS = [
  // English explicit sexual terms (including dropped-vowel & repeated-letter variants)
  /\bp+o+r+n+(?:o+|s+|h+u+b+)?\b/,
  /\bp+r+n+\b/,
  /\bn+u+d+e+s?\b/,
  /\bn+u+d+i+t+y+\b/,
  /\bs+e+x+(?:y+|t+i+n+g+|t+s?|u+a+l+|u+a+l+l+y+)?\b/,
  /\bb+o+o+b+(?:s+|i+e+s+|y+)?\b/,
  /\bt+i+t+(?:s+|t+i+e+s+|t+y+)\b/,
  /\bp+u+s+s+(?:y+|i+e+s+)\b/,
  /\bp+s+y+\b/,
  /\bc+o+c+k+s?\b/,
  /\bd+i+c+k+s?\b/,
  /\bp+e+n+[iu]+s+\b/,
  /\bv+a+g+i+n+a+s?\b/,
  /\bc+l+i+t+(?:o+r+i+s+)?\b/,
  /\bd+i+l+d+o+s?\b/,
  /\bh+o+r+n+y+\b/,
  /\bh+r+n+y+\b/,
  /\bc+u+m+(?:m+i+n+g+|s+h+o+t+s?)?\b/,
  /\bo+r+g+a+s+m+s?\b/,
  /\ba+n+a+l+\b/,
  /\bx{3,}\b/,
  /\bn+s+f+w+\b/,
  /\bm+i+l+f+s?\b/,
  /\bb+d+s+m+\b/,
  /\bi+n+c+e+s+t+\b/,
  /\br+a+p+(?:e+s?|i+n+g+|i+s+t+s?|e+d+)\b/,
  /\bm+o+l+e+s+t+(?:i+n+g+|e+d+|s+)?\b/,
  /\bf+e+t+i+s+h+(?:e+s+)?\b/,
  /\bh+e+n+t+a+i+\b/,
  /\be+r+e+c+t+i+o+n+s?\b/,

  // Roman Hindi & Punjabi explicit sexual terms
  /\bc+h+u+d+(?:a+i+|w+a+n+a+|w+a+|n+a+|n+e+)\b/,
  /\bc+h+d+a+i+\b/,
  /\bc+h+o+d+(?:n+a+|n+e+)\b/,
  /\bn+a+n+g+i+\b/,
  /\bc+h+u+c+h+i+(?:y+a+n?)?\b/,
  /\bc+h+c+h+i+\b/,
  /\bm+u+t+t?h+\b/,
  /\bm+u+t+t?h+i+\s*m+a+a?r+/,
  /\bs+a+m+b+h+o+g+\b/,
  /\bh+a+s+t+m+a+i+t+h+u+n+\b/,
  /\bc+h+o+o+t+\b/,

  // Sexual solicitation & explicit phrases (English, Hindi, Punjabi)
  /\bsend\s*nudes?\b/,
  /\bnudes?\s*(?:bhej|bhejo|send|mang|chahiye|dikha|dikhao)\b/,
  /\b(?:nangi|nanga|hot|sexy)\s*(?:pic|pics|photo|photos|video|videos|vc|cam)\b/,
  /\b(?:hook\s*ups?|fwb|one\s+night\s+stand|friends\s+with\s+benefits)\b/,
  /\bsugar\s*(?:daddy|mommy|mummy|baby)\b/,
  /\b(?:call\s*girl|escort\s*service)\b/,
  /\bpaid\s*(?:fun|sex|meet|vc|video\s*call|service|services)\b/,
  /\b(?:dm|inbox|msg|message)\s*(?:me\s*)?(?:for|4)\s*(?:fun|sex|nudes|hookup|vc)\b/,
  /\b(?:sex|dirty\s*talk|video\s*sex|vc\s*sex)\s*(?:karo|karna|karni|chahiye|chat|call)?\b/,
  /\b(?:eat|lick|suck)\s*(?:my|your|her|his)?\s*(?:ass|dick|cock|pussy|tits|boobs)\b/,
  /\b(?:kapde|kapre)\s*(?:utar|utaro|khol|kholo)\b/,
  /\b(?:mere\s*saa?th|sath)\s*(?:so|sone)\s*(?:chalog[ei]|aaog[ei])\b/,
  /\b(?:bistar|bed)\s*(?:pe|par)\s*(?:aa|aao|chalo)\b/,
  /\b(?:koi\s*(?:ladki|kudi|girl))\s*(?:for\s*)?(?:fun|sex|hookup)\b/,
];

// Checked on space/dot/dash/underscore-removed text ONLY for unambiguous sexual words/phrases.
const SPACE_REMOVED_SEXUAL_PATTERNS = [
  /pornhub/,
  /onlyfans/,
  /xvideos/,
  /xhamster/,
  /brazzers/,
  /redtube/,
  /blowjob/,
  /handjob/,
  /rimjob/,
  /footjob/,
  /boobjob/,
  /cumshot/,
  /deepthroat/,
  /masturbat(?:e|ion|ing)/,
  /orgasm/,
  /clitoris/,
  /vagina/,
  /dildo/,
  /vibrator/,
  /puss(?:y|ies)/,
  /cocksucker/,
  /threesome/,
  /foursome/,
  /gangbang/,
  /bukkake/,
  /hentai/,
  /sendnudes?/,
  /nudes?bhej/,
  /nangipic/,
  /nangiphoto/,
  /nangivideo/,
  /sexting/,
  /chudai/,
  /chudwa/,
  /chuchiya/,
  /hastmaithun/,
  /sambhog/,
  /onenightstand/,
  /friendswithbenefits/,
];

// Checked with word boundaries on normalized full text (including spaced-letter collapse)
const WORD_AND_PHRASE_ABUSIVE_PATTERNS = [
  // English abuse & slurs
  /\bf+u+c+k+(?:e+r+s?|i+n+g+|e+d+|s+)?\b/,
  /\bm+o+t+h+e+r+f+u+c+k+(?:e+r+s?|i+n+g+)?\b/,
  /\bs+h+i+t+(?:t+y+|h+e+a+d+|s+)?\b/,
  /\bb+u+l+l+s+h+i+t+\b/,
  /\bb+i+t+c+h+(?:e+s+|i+n+g+|y+)?\b/,
  /\ba+s+s+h+o+l+e+s?\b/,
  /\bb+a+s+t+a+r+d+s?\b/,
  /\bs+l+u+t+s?\b/,
  /\bw+h+o+r+e+s?\b/,
  /\bc+u+n+t+s?\b/,
  /\bd+i+c+k+h+e+a+d+s?\b/,
  /\bd+u+m+b+a+s+s+(?:e+s+)?\b/,
  /\bj+a+c+k+a+s+s+(?:e+s+)?\b/,
  /\br+e+t+a+r+d+(?:e+d+|s+)?\b/,
  /\bf+a+g+(?:g+o+t+s?|s+)?\b/,
  /\bn+i+g+(?:g+e+r+s?|g+a+s?)\b/,
  /\bk+y+s+\b/,
  /\bkill\s+yourself\b/,
  /\bgo\s+die\b/,

  // Roman Hindi / Hinglish single-word abuse (including missing-vowel & double-letter variants)
  /\bc+h+u+t+\b/,
  /\bc+h+u+t+i+y+(?:a+|e+|a+p+a+|a+p+)\b/,
  /\bc+h+u+t+y+(?:a+|e+)\b/,
  /\bc+h+t+y+(?:a+|e+)\b/,
  /\bc+h+u+t+m+a+r+i+k+e+\b/,
  /\bc+h+u+t+a+d+\b/,
  /\bm+a+a?d+a+r+c+h+o+d+\b/,
  /\bm+a+d+e+r+c+h+o+d+\b/,
  /\bm+d+r+c+h+o?d+\b/,
  /\bb+h+e+n+c+h+o+d+\b/,
  /\bb+e+h+e+n+c+h+o+d+\b/,
  /\bb+h+a+i+n+c+h+o+d+\b/,
  /\bb+e+h+a+n+c+h+o+d+\b/,
  /\bb+h+n+c+h+o?d+\b/,
  /\bb+h+o+s+d+(?:a+|i+|i+k+e+|i+w+a+l+e+)\b/,
  /\bb+h+o+s+a+d+(?:i+|i+k+e+|i+w+a+l+e+)\b/,
  /\bb+h+o+s+d+k+\b/,
  /\bb+h+s+d+k+\b/,
  /\bb+s+d+k+\b/,
  /\bb+k+l+\b/,
  /\bm+k+c+\b/,
  /\bt+m+k+c+\b/,
  /\bt+m+k+b+\b/,
  /\bm+c+\b/,
  /\bb+c+\b/,
  /\bg+a+a?n+d+\b/,
  /\bg+a+a?n+d+u+\b/,
  /\bg+n+d+u+\b/,
  /\bg+a+a?n+d+w+(?:a+|e+)\b/,
  /\bh+a+r+a+m+(?:i+|k+h+o+r+|[zj]a+d+[aei]+)\b/,
  /\bk+a+m+i+n+(?:a+|e+|i+)\b/,
  /\bk+a+m+e+e+n+(?:a+|e+|i+)\b/,
  /\bk+u+t+t+(?:a+|e+|e+y+a+|i+y+a+)\b/,
  /\bk+u+t+i+(?:a+|y+a+)\b/,
  /\br+a+n+d+(?:i+|i+y+a+|w+a+|i+b+a+a?z+)\b/,
  /\br+a+a+n+d+\b/,
  /\bl+a+u+d+(?:a+|e+)\b/,
  /\bl+a+w+d+(?:a+|e+)\b/,
  /\bl+o+d+(?:u+|e+)\b/,
  /\bl+u+n+d+\b/,
  /\bl+n+d+\b/,
  /\bc+h+o+d+(?:u+|n+a+|n+e+)\b/,
  /\bc+h+u+d+(?:a+i+|w+a+)\b/,
  /\bc+h+i+n+a+l+\b/,
  /\bb+h+a+[dr]+w+(?:a+|e+|i+)\b/,
  /\bd+a+l+l+(?:a+|e+)\b/,
  /\bt+a+t+t+i+\b/,
  /\bj+h+a+a?t+u+\b/,
  /\bc+h+h?a+k+k+(?:a+|e+)\b/,
  /\bh+i+j+(?:d|r)+(?:a+|e+)\b/,

  // Punjabi single-word abuse & variants
  /\bp+h?[ae]+i?n+c+h+o+d+(?:a+|e+|o+)?\b/,
  /\bp+h?n+c+h+o?d+\b/,
  /\b(?:f|p+h)+u+d+(?:i+|y+a+|e+)\b/,
  /\b(?:f|p+h)+u+d+d+(?:i+|i+y+a+|e+|u+)\b/,
  /\bl+u+n+\b/,
  /\bk+a+n+j+(?:a+r+|r+i+|r+a+)\b/,
  /\bg+a+s+h+t+(?:i+|i+y+a+)\b/,
  /\bk+h+u+s+r+(?:a+|e+)\b/,

  // Roman Hindi & Punjabi abuse phrases
  /\bteri\s*(?:maa?|behen|bhen|bahen|bhain|pen|pain)\s*(?:ki|di)\b/,
  /\b(?:teri|tumhari|apni|tuhadi)\s*(?:maa?|behen|bhen|bahen|bhain|pen|pain)\s*(?:ki|ke|ka|ko|di|da|de)?\s*(?:chod|chodu|chut|fuddi|phuddi|bhos|bsdk|gand|gaand|bund|randi|kutiya|kutti|kanjar|gashti|laud|lawd|lode|lund|lun|chinal|bhadw|bharw)\b/,
  /\b(?:maa?|behen|bhen|bahen|behn|bhn|bhain|pen|pain)\s*(?:ke|ki|ka|di|da|de)\s*(?:chod|chodu|chut|fuddi|phuddi|bhos|laud|lawd|lode|lund|lun|takk?e|gand|gaand|bund|randi|kutiya|kutti)\b/,
  /\bmadar\s*(?:chod|chot|jaat)\b/,
  /\b(?:gand|gaand|bund)\s*(?:mara|marwa|marwao|marna|phat|fat|chat|chaat)\b/,
  /\b(?:lund|lun|lauda|lawda|loda)\s*(?:chus|choos|le|kha|pakad)\b/,
  /\bullu\s*k[ae]\s*patth?e\b/,
  /\b(?:suar|kutte|haram)\s*ki\s*aulad\b/,
];

// Checked on space/dot/dash/underscore-removed text ONLY for unambiguous abuse roots
// that do not collide with normal English, Hinglish, or Punjabi words across word boundaries.
const SPACE_REMOVED_ABUSIVE_PATTERNS = [
  /motherfucker/,
  /sisterfucker/,
  /asshole/,
  /bullshit/,
  /dickhead/,
  /fuck(?:er|ing|ed)?/,
  /chutiy(?:a|e|ap)/,
  /chutmarike/,
  /m+a+d+[ae]+r+c+h+o+d+/,
  /mdrchd/,
  /b+h?e+h?[ae]+n+c+h+o+d+/,
  /bhnchd/,
  /p+h?[ae]+i?n+c+h+o+d+/,
  /ph?nchd/,
  /bhos(?:di|ad|da|dk)/,
  /gand(?:u|wa|mara|marwa)/,
  /gaand(?:u|wa|mara|marwa)/,
  /bund(?:mara|marwa)/,
  /haram(?:khor|[zj]ad[aei])/,
  /laud[ae]/,
  /lawd[ae]/,
  /lodu/,
  /bha[dr]w[aei]/,
  /chinal/,
  /jha?tu/,
  /kanj(?:ar|ri)/,
  /gashti/,
  /(?:f|ph)uddi/,
  /terimaa?[kd]i/,
  /teribh?e?h?[ae]?i?n[kd]i/,
  /teriph?[ae]?i?ndi/,
  /maa?[kd]ichut/,
  /maa?di(?:f|ph)uddi/,
  /bh?e?h?[ae]?i?n[kd]ichut/,
  /bh?e?h?[ae]?i?ndi(?:f|ph)uddi/,
  /ph?[ae]?i?ndi(?:f|ph)uddi/,
  /bh?e?h?e?nkel(?:ode|aude|awde)/,
  /bh?e?h?[ae]?i?ndalun/,
  /ph?[ae]?i?ndalun/,
  /ulluk[ae]patth?e/,
  /suarkiaulad/,
  /kuttekiaulad/,
];

function decodeLeetspeak(value) {
  return value
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't');
}

function normalizeForAbuseCheck(text) {
  let base = text.toLowerCase();
  base = decodeLeetspeak(base);
  // Collapse 3+ repeated letters down to 1 (e.g. "chuuut" -> "chut", "fuuuuck" -> "fuck")
  base = base.replace(/([a-z])\1{2,}/g, '$1');

  // Space-removed form for detecting split single abuse words (e.g. "madar chod", "chu t i y a")
  const spaceRemoved = base.replace(/[\s._-]+/g, '');

  // Strip dots/underscores/dashes directly inside word tokens (e.g. "fu.ck" -> "fuck")
  const tokenClean = base.replace(/(?<=[a-z])[._-]+(?=[a-z])/g, '');

  // Collapse all spaced/dotted single letters (e.g. "a s s h o l e", "f.u.c.k")
  const collapsedAll = tokenClean.replace(
    /\b[a-z](?:[\s._-]+[a-z]){1,}\b/g,
    (match) => match.replace(/[\s._-]+/g, ''),
  );

  // Also collapse while keeping standalone "a" / "i" separate (e.g. "you are a c h u t i y a")
  const collapsedKeepArticles = tokenClean.replace(
    /\b(?!(?:a|i)\s)[a-z](?:[\s._-]+[a-z]){1,}\b/g,
    (match) => match.replace(/[\s._-]+/g, ''),
  );

  const normalizedFull = tokenClean.replace(/\s+/g, ' ').trim();

  return {
    fullVariants: [
      normalizedFull,
      collapsedAll.replace(/\s+/g, ' ').trim(),
      collapsedKeepArticles.replace(/\s+/g, ' ').trim(),
    ],
    spaceRemoved,
  };
}

function matchesSkeletonOrDeletedVariant(fullVariants, skeletonSet, deletedWordSet) {
  for (const variant of fullVariants) {
    const words = variant.match(/[a-z]+/g);
    if (!words) continue;

    for (const word of words) {
      if (deletedWordSet.has(word)) {
        return true;
      }

      if (word.length >= 4) {
        const skeleton = stripVowelsAndDedupe(word);
        if (skeletonSet.has(skeleton)) {
          return true;
        }
      }
    }
  }
  return false;
}

function hasSexualContent(fullVariants, spaceRemoved) {
  const matchesWordOrPhrase = fullVariants.some((variant) =>
    WORD_AND_PHRASE_SEXUAL_PATTERNS.some((pattern) => pattern.test(variant)),
  );
  const matchesSpaceRemoved = SPACE_REMOVED_SEXUAL_PATTERNS.some((pattern) =>
    pattern.test(spaceRemoved),
  );
  const matchesSkeletonOrDeletion = matchesSkeletonOrDeletedVariant(
    fullVariants,
    STRONG_SEXUAL_SKELETONS,
    ONE_LETTER_DELETED_SEXUAL_WORDS,
  );

  return (
    matchesWordOrPhrase || matchesSpaceRemoved || matchesSkeletonOrDeletion
  );
}

export function checkContent(text) {
  const raw = typeof text === 'string' ? text.trim() : '';
  if (!raw) {
    return {
      allowed: false,
      reason: 'Please enter a message before posting.',
    };
  }

  if (ROLL_NUMBER_PATTERNS.some((pattern) => pattern.test(raw))) {
    return {
      allowed: false,
      reason: 'Roll numbers are not allowed. Keep it anonymous.',
    };
  }

  if (PHONE_PATTERNS.some((pattern) => pattern.test(raw))) {
    return {
      allowed: false,
      reason: 'Phone numbers are not allowed. Keep it anonymous.',
    };
  }

  if (EMAIL_PATTERNS.some((pattern) => pattern.test(raw))) {
    return {
      allowed: false,
      reason: 'Email addresses are not allowed. Keep it anonymous.',
    };
  }

  if (LINK_PATTERNS.some((pattern) => pattern.test(raw))) {
    return {
      allowed: false,
      reason: 'Links and URLs are not allowed.',
    };
  }

  if (PERSONAL_DETAILS_PATTERNS.some((pattern) => pattern.test(raw))) {
    return {
      allowed: false,
      reason: 'Personal details are not allowed. Keep it anonymous.',
    };
  }

  const { fullVariants, spaceRemoved } = normalizeForAbuseCheck(raw);

  const matchesWordOrPhrase = fullVariants.some((variant) =>
    WORD_AND_PHRASE_ABUSIVE_PATTERNS.some((pattern) => pattern.test(variant)),
  );
  const matchesSpaceRemoved = SPACE_REMOVED_ABUSIVE_PATTERNS.some((pattern) =>
    pattern.test(spaceRemoved),
  );
  const matchesSkeletonOrDeletion = matchesSkeletonOrDeletedVariant(
    fullVariants,
    STRONG_SKELETONS,
    ONE_LETTER_DELETED_WORDS,
  );

  if (
    matchesWordOrPhrase ||
    matchesSpaceRemoved ||
    matchesSkeletonOrDeletion
  ) {
    return {
      allowed: false,
      reason: 'Abusive language is not allowed.',
    };
  }

  if (hasSexualContent(fullVariants, spaceRemoved)) {
    return {
      allowed: false,
      reason: SEXUAL_CONTENT_REASON,
    };
  }

  return { allowed: true, reason: '' };
}

function isLocalHostname() {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export async function moderateContent(text) {
  const localResult = checkContent(text);
  if (!localResult.allowed) {
    return localResult;
  }

  if (isLocalHostname()) {
    return { allowed: true, reason: '' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MODERATION_TIMEOUT_MS);

  try {
    const response = await fetch('/api/moderate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    if (response.status === 503 || !response.ok) {
      console.warn(
        `Moderation API unavailable (status ${response.status}); proceeding with local filter verdict.`,
      );
      return { allowed: true, reason: '' };
    }

    const data = await response.json().catch(() => null);
    if (!data || typeof data.allowed !== 'boolean') {
      console.warn(
        'Moderation API returned an unexpected payload; proceeding with local filter verdict.',
      );
      return { allowed: true, reason: '' };
    }

    return {
      allowed: data.allowed,
      reason: data.reason || '',
    };
  } catch (err) {
    console.warn(
      'Moderation API request failed or timed out; proceeding with local filter verdict.',
      err?.name === 'AbortError' ? 'Timeout after 4000ms' : err?.message || err,
    );
    return { allowed: true, reason: '' };
  } finally {
    clearTimeout(timeoutId);
  }
}
