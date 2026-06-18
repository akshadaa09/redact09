/**
 * REDACT Privacy Intelligence Engine - Platform Database
 * Contains registry mapping for 114 popular online services.
 */

const platformDatabase = [
  // Social Media
  {
    name: 'Facebook',
    domains: ['facebook.com', 'facebookmail.com'],
    category: 'Social Media',
    risk: 'CRITICAL',
    retainedData: ['Full Identity', 'Friend Graph', 'Interests', 'Location Logs', 'Ad Profile'],
    deletionLink: 'https://www.facebook.com/help/delete_account',
    domain: 'facebook.com'
  },
  {
    name: 'Instagram',
    domains: ['instagram.com', 'mail.instagram.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['Biographical Data', 'Media Metadata', 'Linked Accounts', 'Direct Messages'],
    deletionLink: 'https://www.instagram.com/accounts/remove/request/permanent/',
    domain: 'instagram.com'
  },
  {
    name: 'Twitter/X',
    domains: ['twitter.com', 'x.com', 'postmaster.twitter.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['Profile Info', 'Device Identity', 'Browsing History', 'Contact Sync'],
    deletionLink: 'https://x.com/settings/deactivate',
    domain: 'x.com'
  },
  {
    name: 'LinkedIn',
    domains: ['linkedin.com', 'e.linkedin.com', 'licdn.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['Professional Record', 'Connections Network', 'Search history', 'Work logs'],
    deletionLink: 'https://www.linkedin.com/help/linkedin/answer/a1337424',
    domain: 'linkedin.com'
  },
  {
    name: 'Reddit',
    domains: ['reddit.com', 'redditmail.com'],
    category: 'Social Media',
    risk: 'MEDIUM',
    retainedData: ['Post History', 'IP Addresses', 'Subreddit Subscriptions', 'Chat logs'],
    deletionLink: 'https://www.reddit.com/settings/profile',
    domain: 'reddit.com'
  },
  {
    name: 'Pinterest',
    domains: ['pinterest.com', 'mail.pinterest.com'],
    category: 'Social Media',
    risk: 'MEDIUM',
    retainedData: ['Interests', 'Search history', 'Boards data', 'Device identifiers'],
    deletionLink: 'https://help.pinterest.com/en/article/change-or-delete-your-account',
    domain: 'pinterest.com'
  },
  {
    name: 'TikTok',
    domains: ['tiktok.com', 'mail.tiktok.com'],
    category: 'Social Media',
    risk: 'CRITICAL',
    retainedData: ['Biometric Indicators', 'Device Hardware Logs', 'Video Viewing Habits', 'Keyboard Patterns'],
    deletionLink: 'https://support.tiktok.com/en/account-and-privacy/account-information/deleting-an-account',
    domain: 'tiktok.com'
  },
  {
    name: 'Snapchat',
    domains: ['snapchat.com', 'snap.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['GPS location logs', 'Contact book sync', 'Media metadata', 'Chat logs'],
    deletionLink: 'https://accounts.snapchat.com/accounts/delete_account',
    domain: 'snapchat.com'
  },
  {
    name: 'Tumblr',
    domains: ['tumblr.com'],
    category: 'Social Media',
    risk: 'MEDIUM',
    retainedData: ['IP address history', 'Blog content', 'Likes history'],
    deletionLink: 'https://www.tumblr.com/account/delete',
    domain: 'tumblr.com'
  },
  {
    name: 'Quora',
    domains: ['quora.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['Questions answered', 'Search behaviors', 'Exposed login credentials', 'Upvote patterns'],
    deletionLink: 'https://www.quora.com/settings/privacy',
    domain: 'quora.com'
  },
  {
    name: 'Medium',
    domains: ['medium.com'],
    category: 'Social Media',
    risk: 'LOW',
    retainedData: ['Reading logs', 'Draft content', 'Claps history'],
    deletionLink: 'https://help.medium.com/hc/en-us/articles/214309327-Delete-your-Medium-account',
    domain: 'medium.com'
  },
  {
    name: 'Substack',
    domains: ['substack.com', 'substack-custom-domains.com'],
    category: 'Social Media',
    risk: 'LOW',
    retainedData: ['Subscription list', 'Billing records', 'Reading preferences'],
    deletionLink: 'https://substack.com/settings',
    domain: 'substack.com'
  },
  {
    name: 'Flickr',
    domains: ['flickr.com'],
    category: 'Social Media',
    risk: 'MEDIUM',
    retainedData: ['Photo archives', 'EXIF metadata', 'Profile records'],
    deletionLink: 'https://help.flickr.com/en_us/delete-your-flickr-account-r1iZ40O1Q',
    domain: 'flickr.com'
  },
  {
    name: 'Mastodon',
    domains: ['mastodon.social'],
    category: 'Social Media',
    risk: 'LOW',
    retainedData: ['Federated posts', 'IP logs', 'Follower maps'],
    deletionLink: 'https://mastodon.social/settings/profile',
    domain: 'mastodon.social'
  },
  {
    name: 'Behance',
    domains: ['behance.net'],
    category: 'Social Media',
    risk: 'LOW',
    retainedData: ['Portfolio views', 'Creative assets', 'Creative logs'],
    deletionLink: 'https://help.behance.net/hc/en-us/articles/204484504-How-Do-I-Delete-My-Behance-Account-',
    domain: 'behance.net'
  },
  {
    name: 'Dribbble',
    domains: ['dribbble.com'],
    category: 'Social Media',
    risk: 'LOW',
    retainedData: ['Creative shots', 'Likes index', 'Designer profiles'],
    deletionLink: 'https://help.dribbble.com/hc/en-us/articles/360057014674-Delete-Account',
    domain: 'dribbble.com'
  },
  {
    name: 'Vimeo',
    domains: ['vimeo.com'],
    category: 'Social Media',
    risk: 'MEDIUM',
    retainedData: ['Video history', 'Viewing logs', 'Billing info'],
    deletionLink: 'https://vimeo.com/settings/membership',
    domain: 'vimeo.com'
  },
  {
    name: 'YouTube',
    domains: ['youtube.com'],
    category: 'Social Media',
    risk: 'HIGH',
    retainedData: ['Video Search history', 'Watch history', 'Comments index', 'Preferences'],
    deletionLink: 'https://myaccount.google.com/delete-services-consent',
    domain: 'youtube.com'
  },

  // E-Commerce / Shopping
  {
    name: 'Amazon',
    domains: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'amazon.ca', 'amazon.de'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Home Delivery Address', 'Purchase History', 'Saved Credit Cards', 'Search History', 'Voice Recordings'],
    deletionLink: 'https://www.amazon.in/gp/help/customer/display.html?nodeId=GZDRURTYG3NC6S3V',
    domain: 'amazon.com'
  },
  {
    name: 'Flipkart',
    domains: ['flipkart.com', 'flipkart.in'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Phone Number', 'Home Address', 'Purchase History', 'Saved Cards'],
    deletionLink: 'https://www.flipkart.com/helpcentre',
    domain: 'flipkart.com'
  },
  {
    name: 'Myntra',
    domains: ['myntra.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Phone number', 'Clothing preferences', 'Saved Address', 'Order logs'],
    deletionLink: 'https://www.myntra.com/contactus',
    domain: 'myntra.com'
  },
  {
    name: 'Swiggy',
    domains: ['swiggy.in', 'swiggy.com'],
    category: 'E-commerce',
    risk: 'CRITICAL',
    retainedData: ['GPS Delivery Coordinates', 'Phone Number', 'Saved Credit Cards', 'Order Habits'],
    deletionLink: 'https://www.swiggy.com/support',
    domain: 'swiggy.in'
  },
  {
    name: 'Zomato',
    domains: ['zomato.com'],
    category: 'E-commerce',
    risk: 'CRITICAL',
    retainedData: ['GPS Delivery Coordinates', 'Phone Number', 'Billing Address', 'Purchase History'],
    deletionLink: 'https://www.zomato.com/contact',
    domain: 'zomato.com'
  },
  {
    name: 'Uber',
    domains: ['uber.com', 'ubermail.com'],
    category: 'E-commerce',
    risk: 'CRITICAL',
    retainedData: ['GPS Ride History', 'Home/Work coordinates', 'Mobile Hardware ID', 'Billing receipts'],
    deletionLink: 'https://help.uber.com/riders/article/deleting-my-uber-account',
    domain: 'uber.com'
  },
  {
    name: 'UberEats',
    domains: ['ubereats.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['GPS Coordinates', 'Phone number', 'Order history'],
    deletionLink: 'https://help.uber.com/ubereats/article/deleting-my-uber-eats-account',
    domain: 'ubereats.com'
  },
  {
    name: 'DoorDash',
    domains: ['doordash.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Phone Number', 'Delivery coordinates', 'Billing Details'],
    deletionLink: 'https://help.doordash.com/consumers/s/article/How-do-I-deactivate-my-DoorDash-Account',
    domain: 'doordash.com'
  },
  {
    name: 'Grubhub',
    domains: ['grubhub.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Phone number', 'Saved address', 'Payment tokens'],
    deletionLink: 'https://www.grubhub.com/help/contact-us',
    domain: 'grubhub.com'
  },
  {
    name: 'Instacart',
    domains: ['instacart.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Address details', 'Phone number', 'Order history'],
    deletionLink: 'https://www.instacart.com/help/section/360001879991',
    domain: 'instacart.com'
  },
  {
    name: 'eBay',
    domains: ['ebay.com', 'ebay.co.uk', 'ebay.de'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Billing details', 'Shipping address', 'Search history', 'Messaging logs'],
    deletionLink: 'https://www.ebay.com/help/account/changing-account-settings/closing-account?id=4199',
    domain: 'ebay.com'
  },
  {
    name: 'Etsy',
    domains: ['etsy.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Purchase records', 'Billing details', 'Liked shops'],
    deletionLink: 'https://help.etsy.com/hc/en-us/articles/115015777088-How-to-Close-Your-Account',
    domain: 'etsy.com'
  },
  {
    name: 'AliExpress',
    domains: ['aliexpress.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Shipping address', 'Saved payment cards', 'Passport details (for customs)', 'Search logs'],
    deletionLink: 'https://www.aliexpress.com/help/home.html',
    domain: 'aliexpress.com'
  },
  {
    name: 'Shopify',
    domains: ['shopify.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Store logins', 'Billing details', 'Purchase maps'],
    deletionLink: 'https://help.shopify.com/en/manual/your-account/cancel-suspension',
    domain: 'shopify.com'
  },
  {
    name: 'Walmart',
    domains: ['walmart.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Home address', 'Phone number', 'Purchase logs', 'Credit details'],
    deletionLink: 'https://www.walmart.com/help/article/walmart-com-account-deletion/7c8e9b46bdc74261b09b5523ce75d506',
    domain: 'walmart.com'
  },
  {
    name: 'Target',
    domains: ['target.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Circle rewards profile', 'Shipping address', 'Credit tokens'],
    deletionLink: 'https://help.target.com/help/subcategoryarticle?childcat=Account+settings&parentcat=My+Account',
    domain: 'target.com'
  },
  {
    name: 'Best Buy',
    domains: ['bestbuy.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Hardware serials purchased', 'Home address', 'Billing records'],
    deletionLink: 'https://www.bestbuy.com/site/help-topics/privacy-policy/pcmcat204400050062.c?id=pcmcat204400050062',
    domain: 'bestbuy.com'
  },
  {
    name: 'IKEA',
    domains: ['ikea.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Family profile card', 'Home address', 'Furniture plans'],
    deletionLink: 'https://www.ikea.com/customer-service/privacy-policy/',
    domain: 'ikea.com'
  },
  {
    name: 'Nike',
    domains: ['nike.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Nike run metrics', 'Shoe sizes', 'Purchase logs'],
    deletionLink: 'https://www.nike.com/help/a/delete-nike-profile',
    domain: 'nike.com'
  },
  {
    name: 'Adidas',
    domains: ['adidas.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Purchase patterns', 'Fitness logs', 'Address profiles'],
    deletionLink: 'https://www.adidas.com/us/help',
    domain: 'adidas.com'
  },
  {
    name: 'Sephora',
    domains: ['sephora.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Skincare preferences', 'Purchases logs', 'Address profile'],
    deletionLink: 'https://www.sephora.com/beauty/privacy-policy',
    domain: 'sephora.com'
  },
  {
    name: 'ASOS',
    domains: ['asos.com'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Sizes index', 'Order history', 'Saved payment tokens'],
    deletionLink: 'https://care.asos.com/us/g/asos/help/deleting-my-account',
    domain: 'asos.com'
  },
  {
    name: 'Decathlon',
    domains: ['decathlon.com', 'decathlon.in'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Sport logs', 'Purchase history', 'Shipping address'],
    deletionLink: 'https://www.decathlon.in/page/faq',
    domain: 'decathlon.com'
  },
  {
    name: 'Deliveroo',
    domains: ['deliveroo.co.uk', 'deliveroo.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['GPS Delivery coordinates', 'Phone number', 'Order history'],
    deletionLink: 'https://deliveroo.co.uk/contact',
    domain: 'deliveroo.com'
  },
  {
    name: 'Foodpanda',
    domains: ['foodpanda.com', 'foodpanda.in'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Coordinates', 'Phone number', 'Billing details'],
    deletionLink: 'https://www.foodpanda.com/contact/',
    domain: 'foodpanda.com'
  },
  {
    name: 'Postmates',
    domains: ['postmates.com'],
    category: 'E-commerce',
    risk: 'HIGH',
    retainedData: ['Delivery location', 'Phone number', 'Receipt details'],
    deletionLink: 'https://help.uber.com/ubereats/article/deleting-my-postmates-account',
    domain: 'postmates.com'
  },
  {
    name: "Domino's",
    domains: ['dominos.com', 'dominos.co.in'],
    category: 'E-commerce',
    risk: 'MEDIUM',
    retainedData: ['Phone number', 'Delivery Address', 'Order history'],
    deletionLink: 'https://www.dominos.co.in/feedback',
    domain: 'dominos.com'
  },

  // Finance / Cryptocurrency
  {
    name: 'Coinbase',
    domains: ['coinbase.com', 'mail.coinbase.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['National ID / SSN', 'Bank Account Info', 'Crypto Wallet Addresses', 'Selfie Verification photo', 'IP Logs'],
    deletionLink: 'https://help.coinbase.com/en/coinbase/managing-my-account/update-my-account/close-account',
    domain: 'coinbase.com'
  },
  {
    name: 'Revolut',
    domains: ['revolut.com', 'mail.revolut.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['National Identity document', 'Phone Number', 'GPS Location Logs', 'Bank Account details', 'Card Transactions'],
    deletionLink: 'https://help.revolut.com/help/profile-and-settings/deleting-my-account/',
    domain: 'revolut.com'
  },
  {
    name: 'Binance',
    domains: ['binance.com', 'binance.info'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['KYC Passport Copy', 'Biometric face scan', 'IP Address history', 'Crypto Trades', 'Bank Details'],
    deletionLink: 'https://www.binance.com/en/support/faq/how-to-delete-my-binance-account-360004183491',
    domain: 'binance.com'
  },
  {
    name: 'PayPal',
    domains: ['paypal.com', 'mail.paypal.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Credit card tokens', 'Bank routing numbers', 'Home address', 'Phone number', 'Purchase Logs'],
    deletionLink: 'https://www.paypal.com/myaccount/settings',
    domain: 'paypal.com'
  },
  {
    name: 'Stripe',
    domains: ['stripe.com', 'stripe.net'],
    category: 'Financial',
    risk: 'HIGH',
    retainedData: ['Merchant data', 'Bank account details', 'Payout history', 'Tax information'],
    deletionLink: 'https://support.stripe.com/questions/close-stripe-account',
    domain: 'stripe.com'
  },
  {
    name: 'Robinhood',
    domains: ['robinhood.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['SSN / National ID', 'Portfolio assets index', 'Tax Statements', 'Bank routing numbers'],
    deletionLink: 'https://robinhood.com/us/en/support/articles/close-your-robinhood-account/',
    domain: 'robinhood.com'
  },
  {
    name: 'Wise',
    domains: ['wise.com', 'transferwise.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Passport index', 'Address documentation', 'Bank accounts mapped', 'Transfer histories'],
    deletionLink: 'https://wise.com/help/articles/2940776/how-do-i-close-my-wise-account',
    domain: 'wise.com'
  },
  {
    name: 'Payoneer',
    domains: ['payoneer.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['KYC IDs', 'Bank account numbers', 'Income statements', 'Card details'],
    deletionLink: 'https://payoneer.custhelp.com/app/answers/detail/a_id/18880/~/how-can-i-close-my-payoneer-account%3F',
    domain: 'payoneer.com'
  },
  {
    name: 'Skrill',
    domains: ['skrill.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Card details', 'Identity records', 'Bank accounts', 'Transaction history'],
    deletionLink: 'https://www.skrill.com/en/support/',
    domain: 'skrill.com'
  },
  {
    name: 'Neteller',
    domains: ['neteller.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['KYC credentials', 'Transaction histories', 'Payment cards'],
    deletionLink: 'https://www.neteller.com/en/support',
    domain: 'neteller.com'
  },
  {
    name: 'Venmo',
    domains: ['venmo.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Social transfer history', 'Linked credit cards', 'Bank details', 'Phone number'],
    deletionLink: 'https://help.venmo.com/hc/en-us/articles/217532288-Close-Your-Account',
    domain: 'venmo.com'
  },
  {
    name: 'Cash App',
    domains: ['cash.app'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['SSN / KYC details', 'Sponsorship links', 'Visa debit card details', 'Cash tags'],
    deletionLink: 'https://cash.app/help/3122-close-a-cash-app-account',
    domain: 'cash.app'
  },
  {
    name: 'Cred',
    domains: ['cred.club'],
    category: 'Financial',
    risk: 'HIGH',
    retainedData: ['Credit card statements', 'Credit rating histories', 'Phone number', 'Bank balances'],
    deletionLink: 'https://cred.club/contact-us',
    domain: 'cred.club'
  },
  {
    name: 'Paytm',
    domains: ['paytm.com', 'paytmbank.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Wallet transactions', 'KYC Passport/Aadhaar', 'Bank accounts mapped', 'Phone number'],
    deletionLink: 'https://paytm.com/care/faq',
    domain: 'paytm.com'
  },
  {
    name: 'PhonePe',
    domains: ['phonepe.com'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['Bank routing mappings', 'Phone number', 'Bill payment histories', 'GPS coordinates'],
    deletionLink: 'https://www.phonepe.com/contact-us/',
    domain: 'phonepe.com'
  },
  {
    name: 'Groww',
    domains: ['groww.in', 'groww.co'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['PAN Card / SSN', 'Aadhaar ID details', 'Stock portfolio indexes', 'Bank routing details'],
    deletionLink: 'https://groww.in/help',
    domain: 'groww.in'
  },
  {
    name: 'Zerodha',
    domains: ['zerodha.com', 'kite.trade'],
    category: 'Financial',
    risk: 'CRITICAL',
    retainedData: ['PAN / SSN records', 'Demat holdings index', 'Bank accounts', 'Trading logs'],
    deletionLink: 'https://support.zerodha.com/category/your-zerodha-account/your-profile/account-closure/articles/how-to-close-zerodha-account',
    domain: 'zerodha.com'
  },

  // Gaming
  {
    name: 'Steam',
    domains: ['steampowered.com', 'steamcommunity.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Library licenses', 'Hardware specifications', 'Credit card history', 'Friend list', 'IP history'],
    deletionLink: 'https://help.steampowered.com/en/faqs/view/454F-7D8F-F25B-4C07',
    domain: 'steampowered.com'
  },
  {
    name: 'Epic Games',
    domains: ['epicgames.com', 'epicgames.de'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Game licenses', 'Hardware UUID', 'Friends mapping', 'Billing records'],
    deletionLink: 'https://www.epicgames.com/help/en-US/c-Category_EpicAccounts/c-AccountSupport/how-do-i-delete-my-epic-games-account-a000008518',
    domain: 'epicgames.com'
  },
  {
    name: 'PlayStation',
    domains: ['playstation.com', 'sony.com', 'scea.com'],
    category: 'Gaming',
    risk: 'HIGH',
    retainedData: ['Console Hardware ID', 'Credit cards saved', 'Purchases logs', 'Chat logs'],
    deletionLink: 'https://www.playstation.com/en-us/support/account/close-psn-account/',
    domain: 'playstation.com'
  },
  {
    name: 'Xbox',
    domains: ['xbox.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Console UUID', 'Game logs', 'Friends matrix', 'Live voice logs'],
    deletionLink: 'https://support.xbox.com/en-US/help/account-profile/manage-account/how-to-close-microsoft-account',
    domain: 'xbox.com'
  },
  {
    name: 'Nintendo',
    domains: ['nintendo.com', 'nintendo.net'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Console serial number', 'Saved payment cards', 'Friends logs'],
    deletionLink: 'https://en-americas-support.nintendo.com/app/answers/detail/a_id/16015/~/how-to-delete-a-nintendo-account',
    domain: 'nintendo.com'
  },
  {
    name: 'Roblox',
    domains: ['roblox.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Voice recordings', 'IP logs', 'Chat histories', 'Purchase records'],
    deletionLink: 'https://en.help.roblox.com/hc/en-us/articles/203313050-How-Do-I-Delete-My-Account-',
    domain: 'roblox.com'
  },
  {
    name: 'Minecraft',
    domains: ['minecraft.net'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Hardware serials', 'Multiplayer server logs', 'Microsoft token linkage'],
    deletionLink: 'https://help.minecraft.net/hc/en-us/articles/4408968158477-Minecraft-How-to-Delete-Your-Account',
    domain: 'minecraft.net'
  },
  {
    name: 'Twitch',
    domains: ['twitch.tv', 'twitch.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Chat logs', 'Stream subscription index', 'Ad tracking logs', 'Payout details'],
    deletionLink: 'https://help.twitch.tv/s/article/how-to-delete-your-account',
    domain: 'twitch.tv'
  },
  {
    name: 'Rockstar Games',
    domains: ['rockstargames.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Social Club mapping', 'Hardware ID', 'Game metrics'],
    deletionLink: 'https://support.rockstargames.com/articles/228008587/Deleting-your-Rockstar-Games-Social-Club-account',
    domain: 'rockstargames.com'
  },
  {
    name: 'Ubisoft',
    domains: ['ubisoft.com', 'uplay.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Uplay credentials', 'Console mappings', 'Purchased licenses'],
    deletionLink: 'https://support.ubisoft.com/en-US/Article/000063467',
    domain: 'ubisoft.com'
  },
  {
    name: 'Riot Games',
    domains: ['riotgames.com'],
    category: 'Gaming',
    risk: 'HIGH',
    retainedData: ['Hardware serials (Vanguard logs)', 'Match history logs', 'Chat history', 'Billing details'],
    deletionLink: 'https://support-valorant.riotgames.com/hc/en-us/articles/360050781193-Deleting-Your-Riot-Account-and-Your-Data',
    domain: 'riotgames.com'
  },
  {
    name: 'EA',
    domains: ['ea.com', 'origin.com'],
    category: 'Gaming',
    risk: 'MEDIUM',
    retainedData: ['Origin credentials', 'Connected accounts (Xbox/PSN)', 'Game progress'],
    deletionLink: 'https://help.ea.com/en/help/account/close-ea-account/',
    domain: 'ea.com'
  },
  {
    name: 'Blizzard',
    domains: ['blizzard.com', 'battle.net'],
    category: 'Gaming',
    risk: 'HIGH',
    retainedData: ['Battle.net credentials', 'Passport (for name changes)', 'Chat logs', 'Payment methods'],
    deletionLink: 'https://us.battle.net/support/en/article/2656',
    domain: 'blizzard.com'
  },
  {
    name: 'Chess.com',
    domains: ['chess.com'],
    category: 'Gaming',
    risk: 'LOW',
    retainedData: ['Match logs', 'IP details', 'Subscription records'],
    deletionLink: 'https://support.chess.com/article/358-how-do-i-close-my-account',
    domain: 'chess.com'
  },
  {
    name: 'Discord',
    domains: ['discord.com', 'discordapp.com', 'discord.gg'],
    category: 'Gaming',
    risk: 'HIGH',
    retainedData: ['Direct Messages', 'Server Voice logs', 'Friends List', 'Mobile GPS logs'],
    deletionLink: 'https://support.discord.com/hc/en-us/articles/212500618-Deleting-or-Deactivating-my-Account',
    domain: 'discord.com'
  },

  // Cloud / Developer Tools
  {
    name: 'GitHub',
    domains: ['github.com', 'githubmail.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Repositories index', 'Email Address', 'SSH Public Keys', 'IP Logs', 'OAuth Integrations'],
    deletionLink: 'https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-personal-account-on-github/managing-personal-account-settings/deleting-your-personal-account',
    domain: 'github.com'
  },
  {
    name: 'GitLab',
    domains: ['gitlab.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Repository assets', 'SSH logs', 'Private keys', 'Deployment variables'],
    deletionLink: 'https://docs.gitlab.com/ee/user/profile/account/delete_account.html',
    domain: 'gitlab.com'
  },
  {
    name: 'Bitbucket',
    domains: ['bitbucket.org', 'bitbucket.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Codes index', 'Atlassian mapping', 'IP history'],
    deletionLink: 'https://support.atlassian.com/atlassian-account/docs/delete-your-atlassian-account/',
    domain: 'bitbucket.org'
  },
  {
    name: 'Vercel',
    domains: ['vercel.com', 'vercel.pub'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Deployment source code', 'SSL configuration', 'Serverless execution logs', 'Billing info'],
    deletionLink: 'https://vercel.com/docs/accounts/personal-accounts/delete-personal-account',
    domain: 'vercel.com'
  },
  {
    name: 'Netlify',
    domains: ['netlify.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Web build assets', 'Domain configurations', 'API environment keys'],
    deletionLink: 'https://docs.netlify.com/accounts/delete-account/',
    domain: 'netlify.com'
  },
  {
    name: 'Heroku',
    domains: ['heroku.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Server logs', 'Database credentials', 'Source pipelines', 'Billing profile'],
    deletionLink: 'https://help.heroku.com/JAOZCSO9/how-do-i-delete-my-heroku-account',
    domain: 'heroku.com'
  },
  {
    name: 'DigitalOcean',
    domains: ['digitalocean.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Server backups', 'IP addresses allocated', 'Billing history', 'SSH public keys'],
    deletionLink: 'https://docs.digitalocean.com/products/accounts/delete/',
    domain: 'digitalocean.com'
  },
  {
    name: 'Cloudflare',
    domains: ['cloudflare.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['DNS Records mapping', 'SSL Private keys', 'Client IP request logs', 'Site analytics'],
    deletionLink: 'https://developers.cloudflare.com/fundamentals/setup/manage-domains/delete-account/',
    domain: 'cloudflare.com'
  },
  {
    name: 'Figma',
    domains: ['figma.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Design assets', 'Drafts index', 'Team collaboration logs', 'Profile Details'],
    deletionLink: 'https://help.figma.com/hc/en-us/articles/360040324153-Delete-your-Figma-account',
    domain: 'figma.com'
  },
  {
    name: 'Canva',
    domains: ['canva.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Uploaded media assets', 'Design history', 'Billing coordinates'],
    deletionLink: 'https://www.canva.com/help/delete-account/',
    domain: 'canva.com'
  },
  {
    name: 'Adobe',
    domains: ['adobe.com', 'mail.adobe.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Creative Cloud files', 'License tokens', 'Billing address', 'Hardware profiling ID'],
    deletionLink: 'https://helpx.adobe.com/manage-account/using/delete-adobe-account.html',
    domain: 'adobe.com'
  },
  {
    name: 'Notion',
    domains: ['notion.so', 'notion.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Workspace private pages', 'Interlinked databases', 'IP Addresses', 'Shared nodes'],
    deletionLink: 'https://www.notion.so/help/delete-your-account',
    domain: 'notion.so'
  },
  {
    name: 'Evernote',
    domains: ['evernote.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Encrypted notes', 'Billing data', 'Uploaded files'],
    deletionLink: 'https://help.evernote.com/hc/en-us/articles/208314088-Deactivate-your-Evernote-account',
    domain: 'evernote.com'
  },
  {
    name: 'Trello',
    domains: ['trello.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Board structures', 'Card notes', 'Atlassian mapping'],
    deletionLink: 'https://support.atlassian.com/atlassian-account/docs/delete-your-atlassian-account/',
    domain: 'trello.com'
  },
  {
    name: 'Asana',
    domains: ['asana.com'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Task descriptions', 'Collaborator emails', 'Attachment indices'],
    deletionLink: 'https://forum.asana.com/t/how-to-delete-deactivate-asana-account/1217',
    domain: 'asana.com'
  },
  {
    name: 'Jira',
    domains: ['jira.com', 'atlassian.net'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Corporate task logs', 'Private code links', 'Developer mappings'],
    deletionLink: 'https://support.atlassian.com/atlassian-account/docs/delete-your-atlassian-account/',
    domain: 'jira.com'
  },
  {
    name: 'Slack',
    domains: ['slack.com', 'slackmail.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Chat logs', 'Exposed files', 'Billing settings', 'Workplace tokens'],
    deletionLink: 'https://slack.com/help/articles/204473928-Deactivate-your-Slack-account',
    domain: 'slack.com'
  },
  {
    name: 'Zoom',
    domains: ['zoom.us', 'zoom.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Video recordings', 'Meeting transcripts', 'Call participants list', 'Billing details'],
    deletionLink: 'https://support.zoom.us/hc/en-us/articles/201362773-How-Do-I-Delete-My-Zoom-Account-',
    domain: 'zoom.us'
  },
  {
    name: 'Dropbox',
    domains: ['dropbox.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Private files storage', 'Sync client logs', 'Billing info', 'Contacts synced'],
    deletionLink: 'https://help.dropbox.com/accounts-billing/settings-sign-in/delete-account',
    domain: 'dropbox.com'
  },
  {
    name: 'Box',
    domains: ['box.com'],
    category: 'Developer Tools',
    risk: 'HIGH',
    retainedData: ['Corporate files', 'Access tokens', 'Metadata logs'],
    deletionLink: 'https://support.box.com/hc/en-us/articles/360043694874-How-Do-I-Close-My-Box-Account-',
    domain: 'box.com'
  },
  {
    name: 'Docker',
    domains: ['docker.com', 'docker.io'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Container images', 'Account emails', 'Repository tokens'],
    deletionLink: 'https://docs.docker.com/docker-id/delete/',
    domain: 'docker.com'
  },
  {
    name: 'NPM',
    domains: ['npmjs.com', 'npmjs.org'],
    category: 'Developer Tools',
    risk: 'MEDIUM',
    retainedData: ['Package logs', 'Profile tokens', 'Auth codes'],
    deletionLink: 'https://docs.npmjs.com/deleting-your-npm-user-account',
    domain: 'npmjs.com'
  },
  {
    name: 'StackOverflow',
    domains: ['stackoverflow.com', 'stackexchange.com'],
    category: 'Developer Tools',
    risk: 'LOW',
    retainedData: ['User posts', 'Search history', 'Likes/Upvotes'],
    deletionLink: 'https://meta.stackoverflow.com/questions/292671/how-do-i-delete-my-stack-overflow-account',
    domain: 'stackoverflow.com'
  },

  // Education
  {
    name: 'Udemy',
    domains: ['udemy.com'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Course transcripts', 'Certificates registry', 'Payment cards', 'Billing info'],
    deletionLink: 'https://support.udemy.com/hc/en-us/articles/229604108-How-to-Delete-Your-Udemy-Account',
    domain: 'udemy.com'
  },
  {
    name: 'Coursera',
    domains: ['coursera.org', 'coursera.com'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Identity confirmation (ID)', 'Course grades', 'Saved payment cards'],
    deletionLink: 'https://learner.coursera.help/hc/en-us/articles/209818563-Deactivate-or-delete-your-Coursera-account',
    domain: 'coursera.org'
  },
  {
    name: 'edX',
    domains: ['edx.org'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Course grades', 'Personal profiles', 'Billing data'],
    deletionLink: 'https://support.edx.org/hc/en-us/articles/206903267-How-do-I-delete-my-account-',
    domain: 'edx.org'
  },
  {
    name: 'Khan Academy',
    domains: ['khanacademy.org'],
    category: 'Education',
    risk: 'LOW',
    retainedData: ['Learning metrics', 'Email records', 'Child links'],
    deletionLink: 'https://khanacademy.zendesk.com/hc/en-us/articles/115002772527-How-do-I-delete-my-account-',
    domain: 'khanacademy.org'
  },
  {
    name: 'Duolingo',
    domains: ['duolingo.com'],
    category: 'Education',
    risk: 'LOW',
    retainedData: ['Language learning logs', 'Friends maps', 'Billing information'],
    deletionLink: 'https://support.duolingo.com/hc/en-us/articles/360004245971-How-do-I-delete-my-account-and-data-',
    domain: 'duolingo.com'
  },
  {
    name: 'Skillshare',
    domains: ['skillshare.com'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Class projects', 'Billing details', 'Watching histories'],
    deletionLink: 'https://help.skillshare.com/hc/en-us/articles/204544718-How-do-I-delete-my-account-',
    domain: 'skillshare.com'
  },
  {
    name: 'Pluralsight',
    domains: ['pluralsight.com'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Skill indices', 'Course paths completed', 'Card tokens'],
    deletionLink: 'https://help.pluralsight.com/hc/en-us/articles/360000889228-How-do-I-delete-my-account-',
    domain: 'pluralsight.com'
  },
  {
    name: 'Udacity',
    domains: ['udacity.com'],
    category: 'Education',
    risk: 'MEDIUM',
    retainedData: ['Nanodegree certs', 'ID records', 'Billing details'],
    deletionLink: 'https://udacity.zendesk.com/hc/en-us/articles/360002166572-How-do-I-delete-my-Udacity-account-',
    domain: 'udacity.com'
  },

  // Entertainment / Subscriptions
  {
    name: 'Netflix',
    domains: ['netflix.com', 'info.netflix.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Watching history', 'Ratings logs', 'Billing Address', 'Payment tokens'],
    deletionLink: 'https://help.netflix.com/en/node/407',
    domain: 'netflix.com'
  },
  {
    name: 'Spotify',
    domains: ['spotify.com', 'mail.spotify.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Music preferences', 'Follower maps', 'Billing history', 'Listening logs'],
    deletionLink: 'https://support.spotify.com/en/article/close-account/',
    domain: 'spotify.com'
  },
  {
    name: 'Disney+',
    domains: ['disneyplus.com', 'disney.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['View logs', 'Profiles, Kids parameters', 'Saved cards'],
    deletionLink: 'https://help.disneyplus.com/csp?id=csp_article_content&sys_kb_id=5f6087d81be0a514d86b777d0a4bcb7c',
    domain: 'disneyplus.com'
  },
  {
    name: 'Hulu',
    domains: ['hulu.com', 'hulumail.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Usage tracking logs', 'Billing card', 'Search patterns'],
    deletionLink: 'https://help.hulu.com/s/article/cancel-hulu-subscription',
    domain: 'hulu.com'
  },
  {
    name: 'HBO Max',
    domains: ['hbomax.com', 'max.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Profile details', 'Payment cards', 'Watching patterns'],
    deletionLink: 'https://help.max.com/us-en/Answer/Detail/000002534',
    domain: 'hbomax.com'
  },
  {
    name: 'Apple',
    domains: ['apple.com', 'icloud.com', 'id.apple.com'],
    category: 'Entertainment',
    risk: 'HIGH',
    retainedData: ['iCloud Photos & Documents', 'Device Serial Numbers', 'Payment history', 'Biometric hashes'],
    deletionLink: 'https://support.apple.com/en-us/HT208504',
    domain: 'apple.com'
  },
  {
    name: 'Patreon',
    domains: ['patreon.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Pledged amounts', 'Messaging logs', 'Billing address'],
    deletionLink: 'https://support.patreon.com/hc/en-us/articles/360002344791-Delete-my-Patreon-account',
    domain: 'patreon.com'
  },
  {
    name: 'Audible',
    domains: ['audible.com', 'audible.in'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Audiobook library', 'Amazon billing connection', 'Listening metrics'],
    deletionLink: 'https://help.audible.com/s/article/how-do-i-close-my-account',
    domain: 'audible.com'
  },
  {
    name: 'Grammarly',
    domains: ['grammarly.com'],
    category: 'Entertainment',
    risk: 'MEDIUM',
    retainedData: ['Text inputs indexed', 'Custom dictionaries', 'Billing card info'],
    deletionLink: 'https://support.grammarly.com/hc/en-us/articles/115000090332-Delete-your-Grammarly-account',
    domain: 'grammarly.com'
  }
];

module.exports = platformDatabase;
