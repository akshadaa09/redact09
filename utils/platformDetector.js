/**
 * REDACT Privacy Intelligence Engine - Platform Detector Utility
 * 
 * Analyzes email sender domains and subjects using regex matching
 * to classify platforms, sources, risks, and retained data profiles.
 */

const platformDatabase = require('./platformDatabase');

// Generic email providers to ignore from direct platform resolution
const genericProviders = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 
  'aol.com', 'icloud.com', 'protonmail.com', 'proton.me', 'zoho.com', 
  'yandex.com', 'mail.com', 'gmx.com'
]);

// Keywords required to qualify for footprint scan (case-insensitive)
const filterKeywords = [
  'welcome',
  'otp',
  'verify',
  'verification',
  'login',
  'sign-in',
  'signin',
  'authentication',
  'account created',
  'confirm your',
  'security code'
];

/**
 * Checks if the email subject or snippet contains any of our scan keywords.
 * @param {string} subject 
 * @param {string} snippet 
 * @returns {boolean}
 */
function matchesScanKeywords(subject, snippet) {
  const text = `${subject} ${snippet}`.toLowerCase();
  return filterKeywords.some(keyword => text.includes(keyword));
}

/**
 * Parses the "From" header to extract display name and email address.
 * @param {string} fromHeader 
 * @returns {{ displayName: string, emailAddress: string }}
 */
function parseFromHeader(fromHeader) {
  if (!fromHeader) return { displayName: '', emailAddress: '' };
  
  let displayName = '';
  let emailAddress = '';
  
  const match = fromHeader.match(/(.*)<(.*)>/);
  if (match) {
    displayName = match[1].replace(/['"]/g, '').trim();
    emailAddress = match[2].trim();
  } else {
    emailAddress = fromHeader.trim();
  }
  
  return { displayName, emailAddress };
}

/**
 * Detects the platform name from email domain or display name using the 114 platforms in the database.
 * @param {string} emailAddress 
 * @param {string} displayName 
 * @param {string} subject
 * @param {string} snippet
 * @returns {string} Platform name or "UNKNOWN"
 */
function detectPlatform(emailAddress, displayName, subject = '', snippet = '') {
  const domain = (emailAddress.split('@')[1] || '').toLowerCase().trim();
  const cleanDisplayName = displayName.toLowerCase().trim();
  const cleanSubject = subject.toLowerCase().trim();
  const cleanSnippet = snippet.toLowerCase().trim();

  // 1. Direct domain list check in the database
  for (const platform of platformDatabase) {
    if (platform.domains.some(d => domain === d || domain.endsWith('.' + d))) {
      return platform.name;
    }
  }

  // 2. Display name containment matching
  if (cleanDisplayName.length > 1) {
    for (const platform of platformDatabase) {
      const pNameLower = platform.name.toLowerCase();
      // Look for exact word boundary or strong substring match
      if (cleanDisplayName === pNameLower || 
          cleanDisplayName.includes(` ${pNameLower}`) || 
          cleanDisplayName.includes(`${pNameLower} `) ||
          cleanDisplayName.startsWith(pNameLower)) {
        return platform.name;
      }
    }
  }

  // 3. Subject signature keywords matching
  for (const platform of platformDatabase) {
    const pNameLower = platform.name.toLowerCase();
    if (cleanSubject.includes(pNameLower) && 
        (cleanSubject.includes('welcome') || cleanSubject.includes('verify') || cleanSubject.includes('otp') || cleanSubject.includes('account'))) {
      return platform.name;
    }
  }

  // 4. Fallback: Parse generic domain segment if not a known provider
  if (domain && !genericProviders.has(domain)) {
    const baseDomain = domain.replace(/\.(com|org|net|edu|gov|mil|int|info|biz|co|io|me|tv|cc|in|uk|us|ca|au|fr|de|jp|br|ru|za|xyz|app|dev|co\.[a-z]{2}|org\.[a-z]{2})$/i, '');
    const parts = baseDomain.split('.');
    const rawName = parts[parts.length - 1]; // get the last segment before TLD
    
    if (rawName && rawName.length > 2) {
      // Find matching platform in database that contains or equals this segment
      const matched = platformDatabase.find(p => p.name.toLowerCase() === rawName.toLowerCase() || p.domain.toLowerCase() === domain);
      if (matched) return matched.name;
      
      // If it looks like a corporate service segment and matches none of the 114, capitalize and return
      return rawName.charAt(0).toUpperCase() + rawName.slice(1);
    }
  }

  return 'UNKNOWN';
}

/**
 * Detects the source of authentication/creation based on subject and snippet.
 * @param {string} subject 
 * @param {string} snippet 
 * @returns {string} Source type
 */
function detectSource(subject, snippet) {
  const text = `${subject} ${snippet}`.toLowerCase();
  
  if (text.includes('otp') || text.includes('one-time') || text.includes('one time') || text.includes(' pin ') || text.includes('verification code') || text.includes('security code')) {
    return 'OTP';
  }
  if (text.includes('verify') || text.includes('verification') || text.includes('confirm')) {
    return 'Verification';
  }
  if (text.includes('login') || text.includes('signin') || text.includes('authenticated') || text.includes('access') || text.includes('security alert') || text.includes('sign-in')) {
    return 'Login Alert';
  }
  if (text.includes('welcome') || text.includes('created') || text.includes('register') || text.includes('signup') || text.includes('your account')) {
    return 'Welcome Email';
  }
  
  return 'Welcome Email'; // default fallback
}

/**
 * Determines risk profile based on platform database lookup.
 * @param {string} platformName 
 * @returns {{ risk: string, retainedData: string[] }}
 */
function getRiskProfile(platformName) {
  const p = platformDatabase.find(x => x.name.toLowerCase() === platformName.toLowerCase());
  if (p) {
    return {
      risk: p.risk,
      retainedData: p.retainedData
    };
  }
  return {
    risk: 'LOW',
    retainedData: ['Profile Info', 'Email']
  };
}

/**
 * Calculates dynamic verification status and confidence score.
 * @param {object} platform DB profile
 * @param {Array} emails list of emails for this platform
 * @returns {{ verificationStatus: string, confidenceScore: number }}
 */
function resolveVerificationAndScore(platform, emails) {
  if (!platform) {
    return { verificationStatus: 'UNVERIFIED', confidenceScore: 50 };
  }

  let hasDomainMatch = false;
  let hasSignupOrOtp = false;
  let hasSuspiciousAlert = false;

  for (const email of emails) {
    const { emailAddress } = parseFromHeader(email.from);
    const senderDomain = (emailAddress.split('@')[1] || '').toLowerCase().trim();

    if (platform.domains.some(d => senderDomain === d || senderDomain.endsWith('.' + d))) {
      hasDomainMatch = true;
    }

    const text = `${email.subject} ${email.snippet}`.toLowerCase();
    if (
      text.includes('welcome') || 
      text.includes('signup') || 
      text.includes('register') || 
      text.includes('created') ||
      text.includes('otp') || 
      text.includes('verify') || 
      text.includes('verification') || 
      text.includes('confirm') ||
      text.includes('security code')
    ) {
      hasSignupOrOtp = true;
    }

    if (
      text.includes('security alert') || 
      text.includes('suspicious') || 
      text.includes('blocked') || 
      text.includes('unauthorized') || 
      text.includes('unusual activity') ||
      text.includes('critical alert') ||
      text.includes('leak') ||
      text.includes('compromised') ||
      text.includes('sign-in from new') ||
      text.includes('login alert')
    ) {
      hasSuspiciousAlert = true;
    }
  }

  let status = 'VERIFIED';
  let score = 85;

  if (hasSuspiciousAlert) {
    status = 'SUSPICIOUS';
    score = hasDomainMatch ? 98 : 92;
  } else if (hasDomainMatch && hasSignupOrOtp) {
    status = 'VERIFIED';
    score = 95;
  } else if (hasDomainMatch) {
    status = 'VERIFIED';
    score = 80;
  } else {
    status = 'UNVERIFIED';
    score = hasSignupOrOtp ? 65 : 55;
  }

  return { verificationStatus: status, confidenceScore: score };
}

/**
 * Formats a Date object or timestamp string to ISO Date (YYYY-MM-DD).
 * @param {string|number} dateStr 
 * @returns {string}
 */
function formatIsoDate(dateStr) {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return 'Unavailable';
    }
    return d.toISOString().split('T')[0];
  } catch {
    return 'Unavailable';
  }
}

/**
 * Formats a Date object or timestamp string to a human-readable DD MMM YYYY format.
 * @param {string|number} dateStr 
 * @returns {string}
 */
function formatDateNicely(dateStr) {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return 'Unavailable';
    }
    const day = d.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return 'Unavailable';
  }
}

/**
 * Formats a Date object or timestamp string to a relative time string.
 * @param {string|number} dateStr 
 * @returns {string}
 */
function formatRelativeTime(dateStr) {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      return 'Unavailable';
    }
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) {
      return 'Today';
    }
    if (diffDays === 1) {
      return 'Yesterday';
    }
    if (diffDays < 30) {
      return `${diffDays} days ago`;
    }
    if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''} ago`;
    }
    const years = Math.floor(diffDays / 365);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  } catch {
    return 'Unavailable';
  }
}

module.exports = {
  matchesScanKeywords,
  parseFromHeader,
  detectPlatform,
  detectSource,
  getRiskProfile,
  resolveVerificationAndScore,
  formatIsoDate,
  formatDateNicely,
  formatRelativeTime
};
