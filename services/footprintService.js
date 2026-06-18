/**
 * REDACT Privacy Intelligence Engine - Footprint Service
 * 
 * Reusable coordinator service layer for Gmail footprint scanning,
 * platform mapping, deduplication, and initial threat modeling.
 */

const { fetchLatestEmails } = require('./gmailService');
const { 
  matchesScanKeywords, 
  parseFromHeader, 
  detectPlatform, 
  detectSource, 
  resolveVerificationAndScore,
  formatIsoDate,
  formatDateNicely,
  formatRelativeTime
} = require('../utils/platformDetector');
const { analyzeRisk } = require('./riskService');
const { calculateAccountThreatScore } = require('./scoringService');
const platformDatabase = require('../utils/platformDatabase');

/**
 * Searches the emails for any locational details (e.g. login from or near a city).
 * @param {Array} emails 
 * @returns {string} Location string or 'Unavailable'
 */
function extractLocationFromEmails(emails) {
  const cityRegex = /(?:in|near|from)\s+([A-Z][a-zA-Z\s,]+(?:State|Country|India|US|UK|Germany|France|City)?)/;
  for (const email of emails) {
    const text = `${email.subject} ${email.snippet}`;
    const match = text.match(cityRegex);
    if (match) {
      const loc = match[1].trim();
      if (loc.length > 3 && loc.length < 50 && !loc.toLowerCase().includes('welcome') && !loc.toLowerCase().includes('password') && !loc.toLowerCase().includes('security')) {
        return loc;
      }
    }
  }
  return 'Unavailable';
}

async function scanFootprint(tokens) {
  console.log('[DEBUG] [scanFootprint] Initiated scanFootprint pipeline.');
  if (tokens) {
    console.log('[DEBUG] [scanFootprint] Gmail Token Details Present.');
  } else {
    console.warn('[DEBUG] [scanFootprint] WARNING: Gmail Token is completely NULL or UNDEFINED in scanFootprint!');
  }

  // 1. Fetch latest emails (fetching up to 120 messages for a deeper dynamic footprint scan)
  const emails = await fetchLatestEmails(tokens, 120);
  console.log(`[DEBUG] [scanFootprint] fetchLatestEmails returned ${emails.length} email records.`);

  // 2. Group emails dynamically by their resolved platform
  const platformGroups = {};

  for (const email of emails) {
    const { displayName, emailAddress } = parseFromHeader(email.from);
    const platform = detectPlatform(emailAddress, displayName, email.subject, email.snippet);
    
    // Skip generic, blank, or UNKNOWN platform resolutions
    if (!platform || platform === 'UNKNOWN') {
      continue;
    }

    if (!platformGroups[platform]) {
      platformGroups[platform] = [];
    }
    platformGroups[platform].push(email);
  }

  // 3. Process each platform group to extract rich, dynamic account activity
  const results = [];
  const now = new Date();

  for (const [platformName, platformEmails] of Object.entries(platformGroups)) {
    // Find matching profile in platformDatabase
    const dbProfile = platformDatabase.find(p => p.name.toLowerCase() === platformName.toLowerCase());
    if (!dbProfile) continue;

    // Sort emails by timestamp ascending (oldest first)
    platformEmails.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const newestEmail = platformEmails[platformEmails.length - 1];

    // Find first detected date based on welcome/signup email if available, otherwise oldest email timestamp
    const welcomeEmails = platformEmails.filter(email => {
      const src = detectSource(email.subject, email.snippet);
      return src === 'Welcome Email' || src === 'Verification';
    });
    const oldestEventEmail = welcomeEmails.length > 0 ? welcomeEmails[0] : platformEmails[0];
    const firstDetected = oldestEventEmail ? formatDateNicely(oldestEventEmail.timestamp) : 'Unavailable';
    
    const lastDetected = formatIsoDate(newestEmail.timestamp);
    const lastActive = formatRelativeTime(newestEmail.timestamp);

    // Calculate dynamic Account Status based on date elapsed since last activity
    const newestDate = new Date(newestEmail.timestamp);
    const diffMs = now - newestDate;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    let status = 'Active';
    if (diffDays > 45 || isNaN(diffDays)) {
      status = 'Ghost';
    } else if (diffDays > 14) {
      status = 'Inactive';
    }

    // Extract dynamic Last OTP received (from subject or snippet)
    let lastOtp = null;
    for (let i = platformEmails.length - 1; i >= 0; i--) {
      const email = platformEmails[i];
      const text = `${email.subject} ${email.snippet}`;
      if (text.toLowerCase().includes('otp') || text.toLowerCase().includes('verification code') || text.toLowerCase().includes(' pin ') || text.toLowerCase().includes('code')) {
        const otpMatch = text.match(/\b\d{4,8}\b/);
        if (otpMatch) {
          const code = otpMatch[0];
          // Skip standard years
          if (code !== '2026' && code !== '2025' && code !== '2024') {
            lastOtp = code;
            break;
          }
        }
      }
    }

    // Extract Login Device/Source
    let sourceDevice = null;
    const devicesList = ['Windows', 'Mac', 'iPhone', 'iPad', 'Android', 'Ubuntu', 'Linux', 'Chrome', 'Safari', 'Firefox', 'iOS'];
    for (let i = platformEmails.length - 1; i >= 0; i--) {
      const email = platformEmails[i];
      const text = `${email.subject} ${email.snippet}`;
      for (const dev of devicesList) {
        if (text.toLowerCase().includes(dev.toLowerCase())) {
          sourceDevice = dev;
          break;
        }
      }
      if (sourceDevice) break;
    }
    if (!sourceDevice) {
      sourceDevice = 'Unavailable';
    }

    // Extract Login/Security Location
    const loginLocation = extractLocationFromEmails(platformEmails);

    // Check for suspicious alerts or security notifications
    let hasSuspiciousAlert = false;
    for (const email of platformEmails) {
      const text = `${email.subject} ${email.snippet}`.toLowerCase();
      if (text.includes('security alert') || text.includes('suspicious') || text.includes('blocked') || text.includes('unauthorized') || text.includes('alert')) {
        hasSuspiciousAlert = true;
        break;
      }
    }

    // Call risk analysis service (determines risk tier, breach status, and data retention profile)
    const riskAnalysis = analyzeRisk(platformName);
    
    // Dynamic Smart AI Risk Scoring classification
    const cleanPlatform = platformName.toLowerCase().trim();
    const isTrusted = [
      'google', 'youtube', 'linkedin', 'github', 'quora', 'microsoft', 'amazon', 'netflix',
      'apple', 'spotify', 'zoom', 'slack', 'pinterest', 'facebook', 'instagram', 'reddit',
      'twitter', 'twitter/x', 'discord', 'medium', 'stackoverflow', 'behance', 'twitch', 'substack'
    ].includes(cleanPlatform);

    const isMarketingHeavy = [
      'swiggy', 'zomato', 'uber', 'ubereats', 'doordash', 'instacart', 'myntra', 'flipkart', 
      'etsy', 'aliexpress', 'zalando', 'shopify', 'adobe', 'canva', 'figma', 'udemy'
    ].includes(cleanPlatform);

    // 1. Phishing / Security threats check
    let hasPhishingOrSecurityThreat = false;
    for (const email of platformEmails) {
      const text = `${email.subject} ${email.snippet}`.toLowerCase();
      if (
        text.includes('phishing') || 
        text.includes('spoofing') || 
        text.includes('compromised') || 
        text.includes('hacked') || 
        text.includes('data leak') || 
        text.includes('security key added') || 
        text.includes('recovery email changed') || 
        text.includes('password reset link') || 
        text.includes('password changed') || 
        text.includes('deauthorized') ||
        text.includes('suspicious activity detected') ||
        text.includes('account locked')
      ) {
        hasPhishingOrSecurityThreat = true;
        break;
      }
    }

    // 2. Suspicious login check
    let hasSuspiciousLogin = false;
    for (const email of platformEmails) {
      const text = `${email.subject} ${email.snippet}`.toLowerCase();
      if (
        text.includes('security alert') || 
        text.includes('suspicious login') || 
        text.includes('blocked login') || 
        text.includes('unusual activity') || 
        text.includes('new device sign-in') || 
        text.includes('login from new') || 
        text.includes('sign-in from new') || 
        text.includes('login alert') || 
        text.includes('critical alert') || 
        text.includes('attempt blocked') ||
        text.includes('security warning')
      ) {
        hasSuspiciousLogin = true;
        break;
      }
    }

    // 3. Excessive OTP activity check
    let otpCount = 0;
    for (const email of platformEmails) {
      const text = `${email.subject} ${email.snippet}`.toLowerCase();
      if (
        text.includes('otp') || 
        text.includes('verification code') || 
        text.includes('confirm your code') || 
        text.includes('one-time password') || 
        text.includes('verification pin') || 
        text.includes('security code')
      ) {
        otpCount++;
      }
    }
    const hasExcessiveOtp = otpCount >= 3;

    // Smart AI Scoring:
    // LOW → trusted active services
    // MEDIUM → inactive/marketing-heavy apps
    // HIGH → suspicious behavior
    // CRITICAL → breaches/phishing/security threats
    let risk = dbProfile.risk || 'LOW';
    if (riskAnalysis.breachDetected || hasPhishingOrSecurityThreat) {
      risk = 'CRITICAL';
    } else if (hasSuspiciousLogin || hasExcessiveOtp || hasSuspiciousAlert) {
      risk = 'HIGH';
    } else if (status === 'Inactive' || status === 'Ghost' || isMarketingHeavy) {
      risk = 'MEDIUM';
    } else if (isTrusted) {
      risk = 'LOW';
    } else {
      risk = 'MEDIUM'; // fallback for generic active apps
    }

    // Call scoring service to calculate individual threat index
    let threatScore = calculateAccountThreatScore(
      risk,
      riskAnalysis.breachDetected,
      riskAnalysis.retainedData
    );

    // Boost threat score based on critical events
    if (hasSuspiciousAlert || hasSuspiciousLogin) {
      threatScore = Math.min(threatScore + 10, 100);
    }
    if (status === 'Ghost') {
      threatScore = Math.min(threatScore + 5, 100);
    }

    const source = detectSource(newestEmail.subject, newestEmail.snippet);
    
    // Resolve dynamic verification status and confidence score
    const { verificationStatus, confidenceScore } = resolveVerificationAndScore(dbProfile, platformEmails);

    let inferredLocation = {
      type: "Unavailable",
      location: "Unavailable",
      confidence: "Unavailable"
    };
    if (loginLocation !== 'Unavailable') {
      inferredLocation = {
        type: "Primary Usage Zone",
        location: loginLocation,
        confidence: 90
      };
    }

    console.log(`[scanFootprint] Platform: "${platformName}" | Status: ${status} | Verification: ${verificationStatus} (${confidenceScore}%)`);

    results.push({
      platform: platformName,
      source,
      risk,
      threatScore,
      retainedData: dbProfile.retainedData,
      breachDetected: riskAnalysis.breachDetected,
      firstDetected,
      lastDetected,
      lastActive,
      status,
      lastOtp,
      sourceDevice,
      loginLocation,
      inferredLocation,
      verificationStatus,
      confidenceScore,
      category: dbProfile.category,
      deletionLink: dbProfile.deletionLink
    });
  }

  console.log(`[DEBUG] [scanFootprint] Successfully mapped ${results.length} unique platforms.`);
  return results;
}

module.exports = {
  scanFootprint
};
