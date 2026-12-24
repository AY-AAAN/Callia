/* ==========================================================================
   Dear Callia – data.js
   Collections, FAQ and Terms content. This is the single source of truth –
   the page renders from it and nothing is duplicated in the HTML.

   BACKEND NOTE: DC.CollectionService is the only thing the UI calls to read
   collections. Re-implement list()/byId() with fetch() later; keep the shape.
   Each object mirrors a future `collections` table row.
   ========================================================================== */
(function () {
  'use strict';
  const DC = window.DC;

  /* titles: set a number once you know how many books a collection holds and it shows on the card.
     includes / sample: optional lists on the collection page. Leave [] to show "Want the full title list?" */
  DC.COLLECTIONS = [
    { id: 'ambition-escape', no: '01', name: 'The Ambition Escape', tone: 'gold', titles: null, regular: 149, price: 109,
      summary: 'Books for the driven, the dreamers and the ones building something.',
      includes: ['Business Books', 'Careers & Professionalism', 'Entrepreneurship, Marketing & Sales', 'Financial & Motivational Books', 'Freelance Ebooks', 'Start-Up Business Guides', 'Stocks, Trading & Investment'], sample: [], moods: ['drive'] },
    { id: 'faith-reflection', no: '02', name: 'The Faith & Reflection Collection', tone: 'rose', titles: null, regular: 129, price: 89,
      summary: 'Quiet, hopeful reads for faith, prayer and looking inward.',
      includes: ['Christian Books & Bibles'], sample: [], moods: ['faith'] },
    { id: 'fictional-escape', no: '03', name: 'The Fictional Escape', tone: 'deep', titles: null, regular: 179, price: 129,
      summary: 'Stories to disappear into, from the first page to the last.',
      includes: ['Asian Novels', 'Classic Literature', 'Crime Books & Horror Stories', 'Fiction & Fantasy', 'Poetry Collection', 'Romance Books', 'Wattpad Stories'], sample: [], moods: ['story'] },
    { id: 'little-wonders', no: '04', name: 'The Little Wonders Library', tone: 'mauve', titles: null, regular: 99, price: 79,
      summary: 'Gentle, bright reads for little readers and the young at heart.',
      includes: ['Kids Library'], sample: [], moods: ['little'] },
    { id: 'mindful-chapters', no: '05', name: 'The Mindful Chapters', tone: 'wine', titles: null, regular: 149, price: 109,
      summary: 'Slow down with books on calm, habits and living well.',
      includes: ['Health & Fitness', 'Psychology', 'Relationships', 'Self-Help & Non-Fiction', 'Stoicism'], sample: [], moods: ['calm'] },
    { id: 'readers-wishlist', no: '06', name: "The Reader's Wishlist", tone: 'clay', titles: null, regular: 179, price: 129,
      summary: 'The books everyone keeps asking for, gathered in one place.',
      includes: ['2024 Requested Ebooks', '2025 Requested Ebooks', '2026 Requested Ebooks'], sample: [], moods: ['wish'] },
    { id: 'wonder-wisdom', no: '07', name: 'The Wonder & Wisdom Collection', tone: 'goldsoft', titles: null, regular: 179, price: 129,
      summary: 'Curious minds and big ideas, with lessons worth keeping.',
      includes: ['Mythology', 'Philippine Constitution', 'World History'], sample: [], moods: ['wisdom'] }
  ];

  /* The all-collections offer. regular = crossed-out price, price = what they pay. */
  DC.BUNDLE = { tag: 'Grand opening offer', name: 'The Complete Dear Callia Library', regular: 499, price: 199 };

  DC.KEYWORDS = {
    'ambition-escape': 'ambition ambitious success goals career business growth motivation drive hustle',
    'faith-reflection': 'faith reflection christian prayer devotional spiritual inspiration hope god',
    'fictional-escape': 'love fiction fictional escape novel story stories fantasy romance mystery',
    'little-wonders': 'little wonders kids children young readers picture bedtime library',
    'mindful-chapters': 'mindful mindfulness calm wellness self help habits peace healing',
    'readers-wishlist': 'wishlist popular favorites requests bestsellers trending',
    'wonder-wisdom': 'wonder wisdom ideas philosophy learning curious lessons science nonfiction'
  };
  DC.SEARCH_CHIPS = ['ambition', 'faith', 'fiction', 'mindful', 'wisdom'];

  DC.MOODS = [
    { id: 'drive',  label: 'Motivated and driven' },
    { id: 'faith',  label: 'Faith and reflection' },
    { id: 'story',  label: 'Lost in a story' },
    { id: 'little', label: 'Something for little ones' },
    { id: 'calm',   label: 'Calm and mindful' },
    { id: 'wish',   label: 'Whatever is popular' },
    { id: 'wisdom', label: 'Curious and wise' }
  ];

  DC.CollectionService = {
    list() { return DC.COLLECTIONS.slice(); },
    byId(id) { return DC.COLLECTIONS.find(c => c.id === id) || null; },
    byMood(mood) { return DC.COLLECTIONS.find(c => c.moods.indexOf(mood) !== -1) || null; },
    price(c) { return c.price != null ? c.price : DC.CONFIG.defaultPrice; },
    nameParts(c) { const m = c.name.match(/^The\s+(.*)$/); return m ? { lead: 'The', rest: m[1] } : { lead: '', rest: c.name }; }
  };

  DC.HOW_TO_ORDER = [
    { t: 'Choose a bundle', d: 'Browse the collections and pick the bundle you want.' },
    { t: 'Inform the page about your order', d: 'Message us on Messenger with the bundle you chose so we can expect your order.' },
    { t: 'Fill in the Google Form', d: 'Enter your name, email and bundle, pay using the QR code in the form, then upload your payment screenshot there.' },
    { t: 'Wait for your bundle in your email', d: 'Once we verify your payment, we send your Google Drive link to your email.' }
  ];

  /* FAQ and Terms wording – edit freely. */
  DC.FAQ = [
    { q: 'How do I order?', a: 'Choose a bundle, message our page on Messenger to tell us your order, then fill in the Google Form and pay using the QR code inside it. Upload your payment screenshot in the same form.' },
    { q: 'Which payment methods do you accept?', a: 'GCash and Land Bank. You will find the QR code inside the Google Form.' },
    { q: 'When do I get my files?', a: 'Once we have confirmed your payment, we send your Google Drive link to the email you gave in the Google Form.' },
    { q: 'Can I see the full list of titles first?', a: 'Yes. Message us and we will send you every title in the bundle before you order.' },
    { q: 'Can I order more than one bundle?', a: 'Of course. Tell us every bundle you want when you message us and in the Google Form.' },
    { q: 'Do I need an account?', a: 'No account needed. We only ask for your name and email in the Google Form.' },
    { q: 'What happens to my details?', a: 'Your details are used only to process and deliver your order.' }
  ];

  DC.TERMS = [
    { id: 'orders', label: 'Orders & payment', items: [
      'An order is complete once you have messaged us your chosen bundle and filled in the Google Form.',
      'Pay by GCash or Land Bank using the QR code in the Google Form. Please pay the exact total for your order, then upload your payment screenshot in the form.',
      'We confirm your payment before sending any files.'] },
    { id: 'delivery', label: 'Delivery', items: [
      'Files are delivered as a Google Drive link sent to the email you gave in the Google Form.',
      'Please provide an email address that you check regularly.',
      'Delivery happens after payment is verified, so timing depends on when your payment is confirmed.'] },
    { id: 'refunds', label: 'Refunds', items: [
      'Because collections are digital files delivered by link, refunds are handled case by case.',
      'If a link does not work or a file will not open, message us and we will fix it.'] },
    { id: 'privacy', label: 'Privacy', items: [
      'Your details are used only to process and deliver your order.',
      'We do not sell your information.'] }
  ];
})();
