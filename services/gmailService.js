const { google } = require('googleapis');
const { OAuth2Client } = require('google-auth-library');

/**
 * Helper: Retry an asynchronous function with exponential backoff.
 * @param {Function} fn 
 * @param {number} retries 
 * @param {number} delay 
 * @returns {Promise<any>}
 */
async function retryWithBackoff(fn, retries = 3, delay = 1000) {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    console.warn(`[Gmail API Retry] Request failed. Retrying in ${delay}ms... Error: ${error.message}`);
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryWithBackoff(fn, retries - 1, delay * 2);
  }
}

/**
 * Initializes and returns an authenticated Gmail client instance.
 * @param {object} sessionTokens 
 * @returns {object} Gmail API client
 */
function getGmailClient(sessionTokens) {
  const oauth2Client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
  );
  oauth2Client.setCredentials(sessionTokens);
  return google.gmail({ version: 'v1', auth: oauth2Client });
}

/**
 * Fetches the latest emails from the authenticated user's inbox,
 * extracting sender, subject, snippet, and timestamp.
 * 
 * @param {object} sessionTokens 
 * @param {number} maxResults
 * @returns {Promise<Array>} List of extracted email objects
 */
async function fetchLatestEmails(sessionTokens, maxResults = 80) {
  console.log('[DEBUG] [fetchLatestEmails] Initiating connection to Gmail API with tokens...');
  const gmail = getGmailClient(sessionTokens);
  
  try {
    // We execute three distinct target search queries to cover more platform signatures
    const queries = [
      'welcome OR signup OR "created your" OR "confirm your" OR "your account"',
      'otp OR verify OR verification OR "security code" OR "login alert" OR "sign-in alert"',
      'subject:(netflix OR spotify OR github OR coinbase OR binance OR revolut OR paypal OR steam OR discord OR epicgames OR swiggy OR zomato OR uber OR linkedin)'
    ];

    console.log(`[DEBUG] [fetchLatestEmails] Running ${queries.length} batched parallel queries for deeper account discovery...`);

    const listPromises = queries.map(q => 
      retryWithBackoff(() => 
        gmail.users.messages.list({
          userId: 'me',
          maxResults: Math.min(maxResults, 100),
          q
        })
      )
    );

    const listResponses = await Promise.all(listPromises);
    
    // Deduplicate message references across batches
    const seenIds = new Set();
    const uniqueMessages = [];

    for (const res of listResponses) {
      const msgs = res.data.messages || [];
      for (const msg of msgs) {
        if (!seenIds.has(msg.id)) {
          seenIds.add(msg.id);
          uniqueMessages.push(msg);
        }
      }
    }

    console.log(`[DEBUG] [fetchLatestEmails] Total unique message references aggregated: ${uniqueMessages.length}`);

    if (uniqueMessages.length === 0) {
      return [];
    }

    // Limit overall processing to keep execution fast and prevent rate limit issues
    const messagesToFetch = uniqueMessages.slice(0, 150);

    // Fetch details for each message concurrently with retries
    const detailPromises = messagesToFetch.map(async (msg) => {
      try {
        const detailRes = await retryWithBackoff(() => 
          gmail.users.messages.get({
            userId: 'me',
            id: msg.id,
            format: 'metadata',
            metadataHeaders: ['From', 'Subject', 'Date']
          }),
          2, // retry 2 times
          500 // 500ms delay
        );
        
        const data = detailRes.data;
        const headers = data.payload.headers || [];
        
        const fromHeader = (headers.find(h => h.name.toLowerCase() === 'from') || {}).value || '';
        const subjectHeader = (headers.find(h => h.name.toLowerCase() === 'subject') || {}).value || '';
        const dateHeader = (headers.find(h => h.name.toLowerCase() === 'date') || {}).value || '';
        
        return {
          id: data.id,
          from: fromHeader,
          subject: subjectHeader,
          snippet: data.snippet || '',
          timestamp: dateHeader
        };
      } catch (err) {
        console.error(`[DEBUG] [ERROR] [fetchLatestEmails] Failed to retrieve details for message ID ${msg.id}:`, err.message);
        return null;
      }
    });

    const emails = await Promise.all(detailPromises);
    const validEmails = emails.filter(Boolean);
    console.log(`[DEBUG] [fetchLatestEmails] Successfully parsed details for ${validEmails.length} messages.`);
    return validEmails;
    
  } catch (error) {
    console.error('[DEBUG] [ERROR] [fetchLatestEmails] Exception occurred during batched messages fetch:', error);
    throw new Error('Gmail integration scan failed: ' + error.message);
  }
}

module.exports = {
  fetchLatestEmails
};
