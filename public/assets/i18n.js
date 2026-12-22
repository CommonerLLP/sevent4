/* ============================================================================
   i18n.js — shared site-wide localization engine for The Unelected City
   ----------------------------------------------------------------------------
   Supports 32 languages (English + 21 Indian official languages +
   10 working-class, Adivasi & regional languages; RTL for ur, ks, sd).
   No build step required — works over HTTP(S) and file://.

   Public API (window.ATLAS_I18N):
     LANGS                    array of { code, name, autonym, dir }
     RTL                      Set of RTL language codes ('ur', 'ks', 'sd')
     getLang()                ?lang= -> atlas-lang -> why-transit-lang -> 'en'
     setLang(code, opts)      apply locale, persist, sync URL & controls
     registerPage(bundles)    register per-page { en: {...}, gu: {...}, ... }
     chrome(code)             merged global chrome dictionary for code
     siteBase()               relative site base URL from masthead/i18n src
   ========================================================================== */
(function () {
  if (window.ATLAS_I18N) return;

  var selfScript = document.currentScript;
  var STORAGE_KEY = 'atlas-lang';
  var LEGACY_KEY = 'why-transit-lang';

  var LANGS = [
    { code: 'en',  name: 'English',              autonym: 'English',            dir: 'ltr', group: 'official' },
    { code: 'gu',  name: 'Gujarati',             autonym: 'ગુજરાતી',             dir: 'ltr', group: 'official' },
    { code: 'hi',  name: 'Hindi',                autonym: 'हिन्दी',              dir: 'ltr', group: 'official' },
    { code: 'as',  name: 'Assamese',             autonym: 'অসমীয়া',             dir: 'ltr', group: 'official' },
    { code: 'bn',  name: 'Bangla',               autonym: 'বাংলা',              dir: 'ltr', group: 'official' },
    { code: 'brx', name: 'Bodo',                 autonym: 'बड़ो',               dir: 'ltr', group: 'official' },
    { code: 'doi', name: 'Dogri',                autonym: 'डोगरी',              dir: 'ltr', group: 'official' },
    { code: 'kn',  name: 'Kannada',              autonym: 'ಕನ್ನಡ',              dir: 'ltr', group: 'official' },
    { code: 'ks',  name: 'Kashmiri',             autonym: 'کٲشُر',              dir: 'rtl', group: 'official' },
    { code: 'kok', name: 'Konkani',              autonym: 'कोंकणी',             dir: 'ltr', group: 'official' },
    { code: 'mai', name: 'Maithili',             autonym: 'मैथिली',             dir: 'ltr', group: 'official' },
    { code: 'ml',  name: 'Malayalam',            autonym: 'മലയാളം',             dir: 'ltr', group: 'official' },
    { code: 'mni', name: 'Manipuri (Meitei)',    autonym: 'ꯃꯩꯇꯩꯂꯣꯟ',            dir: 'ltr', group: 'official' },
    { code: 'mr',  name: 'Marathi',              autonym: 'मराठी',              dir: 'ltr', group: 'official' },
    { code: 'ne',  name: 'Nepali',               autonym: 'नेपाली',             dir: 'ltr', group: 'official' },
    { code: 'or',  name: 'Odia',                 autonym: 'ଓଡ଼ିଆ',               dir: 'ltr', group: 'official' },
    { code: 'pa',  name: 'Punjabi',              autonym: 'ਪੰਜਾਬੀ',             dir: 'ltr', group: 'official' },
    { code: 'sat', name: 'Santali',              autonym: 'ᱥᱟᱱᱛᱟᱲᱤ',            dir: 'ltr', group: 'official' },
    { code: 'sd',  name: 'Sindhi',               autonym: 'سنڌي',               dir: 'rtl', group: 'official' },
    { code: 'ta',  name: 'Tamil',                autonym: 'தமிழ்',              dir: 'ltr', group: 'official' },
    { code: 'te',  name: 'Telugu',               autonym: 'తెలుగు',             dir: 'ltr', group: 'official' },
    { code: 'ur',  name: 'Urdu',                 autonym: 'اردو',               dir: 'rtl', group: 'official' },
    { code: 'bho', name: 'Bhojpuri',             autonym: 'भोजपुरी',            dir: 'ltr', group: 'regional' },
    { code: 'mwr', name: 'Rajasthani / Marwari', autonym: 'राजस्थानी / मारवाड़ी', dir: 'ltr', group: 'regional' },
    { code: 'bhb', name: 'Bhili / Wagdi',        autonym: 'भीली / वागड़ी',       dir: 'ltr', group: 'regional' },
    { code: 'hne', name: 'Chhattisgarhi',        autonym: 'छत्तीसगढ़ी',          dir: 'ltr', group: 'regional' },
    { code: 'awa', name: 'Awadhi',               autonym: 'अवधी',               dir: 'ltr', group: 'regional' },
    { code: 'kfr', name: 'Kutchi',               autonym: 'કચ્છી',              dir: 'ltr', group: 'regional' },
    { code: 'tcy', name: 'Tulu',                 autonym: 'ತುಳು',               dir: 'ltr', group: 'regional' },
    { code: 'gon', name: 'Gondi',                autonym: 'गोंडी',              dir: 'ltr', group: 'regional' },
    { code: 'kha', name: 'Khasi',                autonym: 'Khasi',              dir: 'ltr', group: 'regional' },
    { code: 'lus', name: 'Mizo',                 autonym: 'Mizo ṭawng',         dir: 'ltr', group: 'regional' }
  ];

  var VALID = new Set(LANGS.map(function (l) { return l.code; }));
  var RTL = new Set(['ur', 'ks', 'sd']);

  var CHROME = {
    en: {
      'mh.brand': 'The Unelected City',
      'mh.sub': 'Part IXA · the 74th Amendment',
      'mh.atlas': 'Atlas',
      'mh.why': 'Why',
      'mh.findings': 'Findings',
      'mh.about': 'About',
      'mh.lang_aria': 'Language',
      'mh.draft_note': 'Machine-drafted translation — open for native-speaker review.',
      'mh.en_only_prefix': 'This page is currently in English. Available in your language:',
      'mh.link_home': 'Home',
      'mh.link_why': 'Why',
      'mh.link_transit': 'Chapter 06 · Transit'
    },
    gu: {
      'mh.brand': 'બિનચૂંટાયેલું શહેર',
      'mh.sub': 'ભાગ IXA · 74મો સુધારો',
      'mh.atlas': 'એટલાસ',
      'mh.why': 'કેમ',
      'mh.findings': 'તારણો',
      'mh.about': 'વિશે',
      'mh.lang_aria': 'ભાષા',
      'mh.draft_note': 'મશીન-ડ્રાફ્ટ અનુવાદ — માતૃભાષી સમીક્ષા માટે ખુલ્લો.',
      'mh.en_only_prefix': 'આ પૃષ્ઠ હાલમાં અંગ્રેજીમાં છે. તમારી ભાષામાં ઉપલબ્ધ:',
      'mh.link_home': 'હોમ',
      'mh.link_why': 'કેમ',
      'mh.link_transit': 'પ્રકરણ 06 · પરિવહન'
    },
    hi: {
      'mh.brand': 'अनिर्वाचित शहर',
      'mh.sub': 'भाग IXA · 74वाँ संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'क्यों',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'परिचय',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा के लिए खुला।',
      'mh.en_only_prefix': 'यह पृष्ठ अभी अंग्रेज़ी में है। आपकी भाषा में उपलब्ध:',
      'mh.link_home': 'मुख्य पृष्ठ',
      'mh.link_why': 'क्यों',
      'mh.link_transit': 'अध्याय 06 · परिवहन'
    },
    as: {
      'mh.brand': 'অনিৰ্বাচিত চহৰ',
      'mh.sub': 'অংশ IXA · 74তম সংশোধনী',
      'mh.atlas': 'এটলাছ',
      'mh.why': 'কিয়',
      'mh.findings': 'ফলাফল',
      'mh.about': 'বিষয়ে',
      'mh.lang_aria': 'ভাষা',
      'mh.draft_note': 'মেচিন-ড্ৰাফ্ট অনুবাদ — মাতৃভাষী সমীক্ষাৰ বাবে মুকলি।',
      'mh.en_only_prefix': 'এই পৃষ্ঠাটো বৰ্তমান ইংৰাজীত আছে। আপোনাৰ ভাষাত উপলব্ধ:',
      'mh.link_home': 'গৃহ',
      'mh.link_why': 'কিয়',
      'mh.link_transit': 'অধ্যায় 06 · পৰিবহণ'
    },
    bn: {
      'mh.brand': 'অনির্বাচিত শহর',
      'mh.sub': 'অংশ IXA · 74তম সংশোধনী',
      'mh.atlas': 'অ্যাটলাস',
      'mh.why': 'কেন',
      'mh.findings': 'ফলাফল',
      'mh.about': 'পরিচিতি',
      'mh.lang_aria': 'ভাষা',
      'mh.draft_note': 'মেশিন-ড্রাফট অনুবাদ — মাতৃভাষী পর্যালোচনার জন্য উন্মুক্ত।',
      'mh.en_only_prefix': 'এই পৃষ্ঠাটি বর্তমানে ইংরেজিতে রয়েছে। আপনার ভাষায় উপলব্ধ:',
      'mh.link_home': 'হোম',
      'mh.link_why': 'কেন',
      'mh.link_transit': 'অধ্যায় 06 · পরিবহন'
    },
    brx: {
      'mh.brand': 'बासायजायै नोगोर',
      'mh.sub': 'बाहागो IXA · 74थि सोदांनाय',
      'mh.atlas': 'एटलास',
      'mh.why': 'मानो',
      'mh.findings': 'फिथाय',
      'mh.about': 'सोमोन्दै',
      'mh.lang_aria': 'राव',
      'mh.draft_note': 'मेसिन-ड्राफ्ट राव दानस्लायनाय — गुबै राव बुंग्राफोरनि नायफिननो खुला।',
      'mh.en_only_prefix': 'बे बिलाइया दा इंराजियाव दं। नोंथांनि रावाव मोनगोन:',
      'mh.link_home': 'गुबै',
      'mh.link_why': 'मानो',
      'mh.link_transit': 'अध्याय 06 · हान्थनाय'
    },
    doi: {
      'mh.brand': 'बिना चुनेआ शहर',
      'mh.sub': 'भाग IXA · 74मां संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'की',
      'mh.findings': 'नतीजे',
      'mh.about': 'बारे च',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा लेई खुल्ला।',
      'mh.en_only_prefix': 'एह् पन्ना हुन अंग्रेजी च ऐ। तुंदी भाषा च उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'की',
      'mh.link_transit': 'अध्याय 06 · आवाजाही'
    },
    kn: {
      'mh.brand': 'ಚುನಾಯಿತವಲ್ಲದ ನಗರ',
      'mh.sub': 'ಭಾಗ IXA · 74ನೇ ತಿದ್ದುಪಡಿ',
      'mh.atlas': 'ಅಟ್ಲಾಸ್',
      'mh.why': 'ಏಕೆ',
      'mh.findings': 'ಒಳನೋಟಗಳು',
      'mh.about': 'ಕುರಿತು',
      'mh.lang_aria': 'ಭಾಷೆ',
      'mh.draft_note': 'ಯಂತ್ರ-ಕರಡು ಅನುವಾದ — ಮಾತೃಭಾಷಿಕರ ಪರಿಶೀಲನೆಗೆ ಮುಕ್ತ.',
      'mh.en_only_prefix': 'ಈ ಪುಟವು ಪ್ರಸ್ತುತ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿದೆ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಲಭ್ಯ:',
      'mh.link_home': 'ಮುಖಪುಟ',
      'mh.link_why': 'ಏಕೆ',
      'mh.link_transit': 'ಅಧ್ಯಾಯ 06 · ಸಾರಿಗೆ'
    },
    ks: {
      'mh.brand': 'غیر منتخب شھر',
      'mh.sub': 'حصہ IXA · 74وُ ترمیم',
      'mh.atlas': 'ایٹلس',
      'mh.why': 'کیٛازِ',
      'mh.findings': 'نتائج',
      'mh.about': 'متعلق',
      'mh.lang_aria': 'زبان',
      'mh.draft_note': 'مشینی مسودہ ترجمہ — مقامی بولن والین ہندی جائزہ خٲطرٕ کھلہٕ۔',
      'mh.en_only_prefix': 'یہ صفحہ چھُ وۄن انگریزی منز۔ تُہنز زبانس منز دستیاب:',
      'mh.link_home': 'ہوم',
      'mh.link_why': 'کیٛازِ',
      'mh.link_transit': 'باب 06 · ٹرانزٹ'
    },
    kok: {
      'mh.brand': 'वेचून न येतिल्लें शार',
      'mh.sub': 'भाग IXA · 74वो दुरुस्ती',
      'mh.atlas': 'अॅटलस',
      'mh.why': 'कित्याक',
      'mh.findings': 'निश्कर्श',
      'mh.about': 'विशीं',
      'mh.lang_aria': 'भास',
      'mh.draft_note': 'मशीन-ड्राफ्ट अणकार — मातृभाशिकांच्या तपासणेक उक्तो.',
      'mh.en_only_prefix': 'हें पान सध्या इंग्लीशींत आसा. तुमच्या भाशेंत उपलब्ध:',
      'mh.link_home': 'मुखेल',
      'mh.link_why': 'कित्याक',
      'mh.link_transit': 'प्रकरण 06 · येरादारी'
    },
    mai: {
      'mh.brand': 'अनिर्वाचित शहर',
      'mh.sub': 'भाग IXA · 74म संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'किएक',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'परिचय',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा लेल खुलल।',
      'mh.en_only_prefix': 'ई पृष्ठ एखन अंग्रेजी मे अछि। अहाँक भाषा मे उपलब्ध:',
      'mh.link_home': 'मुख्य पृष्ठ',
      'mh.link_why': 'किएक',
      'mh.link_transit': 'अध्याय 06 · परिवहन'
    },
    ml: {
      'mh.brand': 'തിരഞ്ഞെടുക്കപ്പെടാത്ത നഗരം',
      'mh.sub': 'ഭാഗം IXA · 74-ാം ഭേദഗതി',
      'mh.atlas': 'അറ്റ്ലസ്',
      'mh.why': 'എന്തുകൊണ്ട്',
      'mh.findings': 'കണ്ടെത്തലുകൾ',
      'mh.about': 'കുറിച്ച്',
      'mh.lang_aria': 'ഭാഷ',
      'mh.draft_note': 'മെഷീൻ-ഡ്രാഫ്റ്റ് വിവർത്തനം — മാതൃഭാഷാ അവലോകനത്തിനായി തുറന്നിരിക്കുന്നു.',
      'mh.en_only_prefix': 'ഈ പേജ് നിലവിൽ ഇംഗ്ലീഷിലാണ്. നിങ്ങളുടെ ഭാഷയിൽ ലഭ്യം:',
      'mh.link_home': 'ഹോം',
      'mh.link_why': 'എന്തുകൊണ്ട്',
      'mh.link_transit': 'അധ്യായം 06 · ഗതാഗതം'
    },
    mni: {
      'mh.brand': 'ꯈꯟꯗꯕꯥ ꯁꯍꯔ',
      'mh.sub': 'ꯁꯔꯨꯛ IXA · 74ꯁꯨꯕꯥ ꯁꯦꯝꯗꯣꯛꯄꯥ',
      'mh.atlas': 'ꯑꯦꯠꯂꯥꯁ',
      'mh.why': 'ꯀꯔꯤꯒꯤ',
      'mh.findings': 'ꯐꯪꯕꯁꯤꯡ',
      'mh.about': 'ꯃꯔꯝꯗꯥ',
      'mh.lang_aria': 'ꯂꯣꯟ',
      'mh.draft_note': 'ꯃꯦꯁꯤꯟ-ꯗ꯭ꯔꯥꯐꯠ ꯍꯟꯗꯣꯛꯄꯥ — ꯃꯄꯥ ꯂꯣꯟ ꯉꯥꯡꯕꯁꯤꯡꯒꯤ ꯌꯦꯡꯁꯤꯟꯅꯕꯥ ꯍꯥꯡꯗꯣꯛꯂꯤ꯫',
      'mh.en_only_prefix': 'ꯂꯃꯥꯏ ꯑꯁꯤ ꯍꯧꯖꯤꯛ ꯏꯪꯂꯤꯁꯇꯥ ꯂꯩ꯫ ꯅꯍꯥꯛꯀꯤ ꯂꯣꯟꯗꯥ ꯐꯪꯏ:',
      'mh.link_home': 'ꯍꯣꯝ',
      'mh.link_why': 'ꯀꯔꯤꯒꯤ',
      'mh.link_transit': 'ꯄꯔꯦꯡ 06 · ꯇ꯭ꯔꯥꯟꯖꯤꯠ'
    },
    mr: {
      'mh.brand': 'बिननिवडलेले शहर',
      'mh.sub': 'भाग IXA · 74वी दुरुस्ती',
      'mh.atlas': 'अ‍ॅटलस',
      'mh.why': 'का',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'विषयी',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषिक समीक्षेसाठी खुला.',
      'mh.en_only_prefix': 'हे पान सध्या इंग्रजीत आहे. तुमच्या भाषेत उपलब्ध:',
      'mh.link_home': 'मुख्यपृष्ठ',
      'mh.link_why': 'का',
      'mh.link_transit': 'प्रकरण 06 · वाहतूक'
    },
    ne: {
      'mh.brand': 'अनिर्वाचित सहर',
      'mh.sub': 'भाग IXA · 74औँ संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'किन',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'बारेमा',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मेसिन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षाका लागि खुला।',
      'mh.en_only_prefix': 'यो पृष्ठ हाल अंग्रेजीमा छ। तपाईंको भाषामा उपलब्ध:',
      'mh.link_home': 'गृह',
      'mh.link_why': 'किन',
      'mh.link_transit': 'अध्याय 06 · यातायात'
    },
    or: {
      'mh.brand': 'ଅନିର୍ବାଚିତ ସହର',
      'mh.sub': 'ଭାଗ IXA · 74ତମ ସଂଶୋଧନ',
      'mh.atlas': 'ଆଟଲାସ୍',
      'mh.why': 'କାହିଁକି',
      'mh.findings': 'ଫଳାଫଳ',
      'mh.about': 'ବିଷୟରେ',
      'mh.lang_aria': 'ଭାଷା',
      'mh.draft_note': 'ମେସିନ୍-ଡ୍ରାଫ୍ଟ ଅନୁବାଦ — ମାତୃଭାଷୀ ସମୀକ୍ଷା ପାଇଁ ଖୋଲା।',
      'mh.en_only_prefix': 'ଏହି ପୃଷ୍ଠା ବର୍ତ୍ତମାନ ଇଂରାଜୀରେ ଅଛି। ଆପଣଙ୍କ ଭାଷାରେ ଉପଲବ୍ଧ:',
      'mh.link_home': 'ମୁଖ୍ୟ ପୃଷ୍ଠା',
      'mh.link_why': 'କାହିଁକି',
      'mh.link_transit': 'ଅଧ୍ୟାୟ 06 · ପରିବହନ'
    },
    pa: {
      'mh.brand': 'ਗ਼ੈਰ-ਚੁਣਿਆ ਸ਼ਹਿਰ',
      'mh.sub': 'ਭਾਗ IXA · 74ਵੀਂ ਸੋਧ',
      'mh.atlas': 'ਐਟਲਸ',
      'mh.why': 'ਕਿਉਂ',
      'mh.findings': 'ਨਤੀਜੇ',
      'mh.about': 'ਬਾਰੇ',
      'mh.lang_aria': 'ਭਾਸ਼ਾ',
      'mh.draft_note': 'ਮਸ਼ੀਨ-ਡਰਾਫ਼ਟ ਅਨੁਵਾਦ — ਮਾਂ-ਬੋਲੀ ਸਮੀਖਿਆ ਲਈ ਖੁੱਲ੍ਹਾ।',
      'mh.en_only_prefix': 'ਇਹ ਪੰਨਾ ਹਾਲੇ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹੈ। ਤੁਹਾਡੀ ਭਾਸ਼ਾ ਵਿੱਚ ਉਪਲਬਧ:',
      'mh.link_home': 'ਘਰ',
      'mh.link_why': 'ਕਿਉਂ',
      'mh.link_transit': 'ਅਧਿਆਇ 06 · ਆਵਾਜਾਈ'
    },
    sat: {
      'mh.brand': 'ᱵᱟᱝ ᱵᱟᱪᱷᱟᱣ ᱟᱠᱟᱱ ᱥᱚᱦᱚᱨ',
      'mh.sub': 'ᱦᱟᱹᱴᱤᱧ IXA · 74ᱟᱱ ᱥᱩᱫᱷᱟᱹᱨ',
      'mh.atlas': 'ᱮᱴᱞᱟᱥ',
      'mh.why': 'ᱪᱮᱫᱟᱜ',
      'mh.findings': 'ᱚᱨᱡᱚ',
      'mh.about': 'ᱵᱟᱵᱚᱛ',
      'mh.lang_aria': 'ᱯᱟᱹᱨᱥᱤ',
      'mh.draft_note': 'ᱢᱮᱥᱤᱱ-ᱰᱨᱟᱯᱷᱴ ᱛᱚᱨᱡᱚᱢᱟ — ᱡᱟᱱᱟᱢ ᱯᱟᱹᱨᱥᱤ ᱧᱮᱞ ᱞᱟᱹᱜᱤᱫ ᱡᱷᱤᱡ ᱜᱮᱭᱟ᱾',
      'mh.en_only_prefix': 'ᱱᱚᱣᱟ ᱥᱟᱦᱴᱟ ᱱᱤᱛ ᱤᱝᱨᱟᱹᱡᱤ ᱛᱮ ᱢᱮᱱᱟᱜᱼᱟ᱾ ᱟᱢᱟᱜ ᱯᱟᱹᱨᱥᱤ ᱛᱮ ᱧᱟᱢᱚᱜᱼᱟ:',
      'mh.link_home': 'ᱚᱲᱟᱜ',
      'mh.link_why': 'ᱪᱮᱫᱟᱜ',
      'mh.link_transit': 'ᱦᱟᱹᱴᱤᱧ 06 · ᱴᱨᱟᱱᱡᱤᱴ'
    },
    sd: {
      'mh.brand': 'غير چونڊيل شهر',
      'mh.sub': 'حصو IXA · 74هين ترميم',
      'mh.atlas': 'ايٽلس',
      'mh.why': 'ڇو',
      'mh.findings': 'نتيجا',
      'mh.about': 'بابت',
      'mh.lang_aria': 'ٻولي',
      'mh.draft_note': 'مشيني مسودو ترجمو — مادري ٻولي ڳالهائيندڙن جي جائزي لاءِ کليل.',
      'mh.en_only_prefix': 'هي صفحو هن وقت انگريزي ۾ آهي. توهان جي ٻولي ۾ دستياب:',
      'mh.link_home': 'گهر',
      'mh.link_why': 'ڇو',
      'mh.link_transit': 'باب 06 · ٽرانزٽ'
    },
    ta: {
      'mh.brand': 'தேர்ந்தெடுக்கப்படாத நகரம்',
      'mh.sub': 'பகுதி IXA · 74வது திருத்தம்',
      'mh.atlas': 'அட்லஸ்',
      'mh.why': 'ஏன்',
      'mh.findings': 'கண்டறிதல்கள்',
      'mh.about': 'பற்றி',
      'mh.lang_aria': 'மொழி',
      'mh.draft_note': 'இயந்திர வரைவு மொழிபெயர்ப்பு — தாய்மொழிப் பேச்சாளர்கள் மதிப்பாய்வுக்குத் திறந்தது.',
      'mh.en_only_prefix': 'இப்பக்கம் தற்போது ஆங்கிலத்தில் உள்ளது. உங்கள் மொழியில் கிடைக்கும்:',
      'mh.link_home': 'முகப்பு',
      'mh.link_why': 'ஏன்',
      'mh.link_transit': 'அத்தியாயம் 06 · போக்குவரத்து'
    },
    te: {
      'mh.brand': 'ఎన్నిక కాని నగరం',
      'mh.sub': 'భాగం IXA · 74వ సవరణ',
      'mh.atlas': 'అట్లాస్',
      'mh.why': 'ఎందుకు',
      'mh.findings': 'కనుగొన్నవి',
      'mh.about': 'గురించి',
      'mh.lang_aria': 'భాష',
      'mh.draft_note': 'మెషిన్-డ్రాఫ్ట్ అనువాదం — మాతృభాషా సమీక్షకు తెరిచి ఉంది.',
      'mh.en_only_prefix': 'ఈ పేజీ ప్రస్తుతం ఇంగ్లీష్‌లో ఉంది. మీ భాషలో అందుబాటులో ఉంది:',
      'mh.link_home': 'హోమ్',
      'mh.link_why': 'ఎందుకు',
      'mh.link_transit': 'అధ్యాయం 06 · రవాణా'
    },
    ur: {
      'mh.brand': 'غیر منتخب شہر',
      'mh.sub': 'حصہ IXA · 74ویں ترمیم',
      'mh.atlas': 'ایٹلس',
      'mh.why': 'کیوں',
      'mh.findings': 'نتائج',
      'mh.about': 'تعارف',
      'mh.lang_aria': 'زبان',
      'mh.draft_note': 'مشینی مسودہ ترجمہ — اہلِ زبان کے جائزے کے لیے کھلا ہے۔',
      'mh.en_only_prefix': 'یہ صفحہ اس وقت انگریزی میں ہے۔ آپ کی زبان میں دستیاب:',
      'mh.link_home': 'ہوم',
      'mh.link_why': 'کیوں',
      'mh.link_transit': 'باب 06 · ٹرانزٹ'
    },
    bho: {
      'mh.brand': 'बिना चुनल शहर',
      'mh.sub': 'भाग IXA · 74वां संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'काहे',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'परिचय',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा खातिर खुलल बा।',
      'mh.en_only_prefix': 'ई पन्ना अभी अंग्रेजी में बा। रउआ भाषा में उपलब्ध:',
      'mh.link_home': 'होम',
      'mh.link_why': 'काहे',
      'mh.link_transit': 'अध्याय 06 · ट्रांजिट'
    },
    mwr: {
      'mh.brand': 'बिना चुण्योड़ा शहर',
      'mh.sub': 'भाग IXA · 74वां संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'क्यों',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'बारे में',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा रे लिए खुलो।',
      'mh.en_only_prefix': 'ओ पन्नो अबार अंग्रेजी में है। थारी भाषा में उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'क्यों',
      'mh.link_transit': 'अध्याय 06 · ट्रांजिट'
    },
    bhb: {
      'mh.brand': 'वगर चुनेला शहर',
      'mh.sub': 'भाग IXA · 74मो सुधारो',
      'mh.atlas': 'एटलस',
      'mh.why': 'कां',
      'mh.findings': 'तथ्य',
      'mh.about': 'बारे मां',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी जांच माटे खुलु।',
      'mh.en_only_prefix': 'आ पन्नो अते अंग्रेजी मां छे। तमारी भाषा मां उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'कां',
      'mh.link_transit': 'अध्याय 06 · सवारी'
    },
    hne: {
      'mh.brand': 'बिना चुने शहर',
      'mh.sub': 'भाग IXA · 74वां संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'काबर',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'बारे म',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी जांच बर खुले हे।',
      'mh.en_only_prefix': 'ए पन्ना अभी अंग्रेजी म हे। तुंहर भाषा म उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'काबर',
      'mh.link_transit': 'अध्याय 06 · सवारी'
    },
    awa: {
      'mh.brand': 'बिना चुने शहर',
      'mh.sub': 'भाग IXA · 74वां संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'काहे',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'परिचय',
      'mh.lang_aria': 'भाषा',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी समीक्षा खातिर खुलल अहय।',
      'mh.en_only_prefix': 'ई पन्ना अबहिन अंग्रेजी म अहय। तोहरे भाषा म उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'काहे',
      'mh.link_transit': 'अध्याय 06 · आवागमन'
    },
    kfr: {
      'mh.brand': 'બિનચૂંટાયેલો શહેર',
      'mh.sub': 'ભાગ IXA · 74મો સુધારો',
      'mh.atlas': 'એટલાસ',
      'mh.why': 'કોલાય',
      'mh.findings': 'તારણ',
      'mh.about': 'વિશે',
      'mh.lang_aria': 'ભાષા',
      'mh.draft_note': 'મશીન-ડ્રાફ્ટ અનુવાદ — માતૃભાષી તપાસ માટે ખુલ્લો.',
      'mh.en_only_prefix': 'હી પાનું હાલ અંગ્રેજી મેં આય. તુઇંજી ભાષા મેં ઉપલબ્ધ:',
      'mh.link_home': 'ઘર',
      'mh.link_why': 'કોલાય',
      'mh.link_transit': 'પ્રકરણ 06 · ટ્રાન્ઝિટ'
    },
    tcy: {
      'mh.brand': 'ಆಯ್ಕೆ ಆವಂದಿನ ನಗರ',
      'mh.sub': 'ಭಾಗ IXA · 74ನೇ ತಿದ್ದುಪಡಿ',
      'mh.atlas': 'ಅಟ್ಲಾಸ್',
      'mh.why': 'ದಾಯೆಗ್',
      'mh.findings': 'ಫಲಿತಾಂಶ',
      'mh.about': 'ಬಗ್ಗೆ',
      'mh.lang_aria': 'ಭಾಷೆ',
      'mh.draft_note': 'ಯಂತ್ರ-ಕರಡು ಅನುವಾದ — ಮಾತೃಭಾಷಿಕರ ಪರಿಶೀಲನೆಗ್ ಮುಕ್ತ.',
      'mh.en_only_prefix': 'ಈ ಪುಟ ಇತ್ತೆ ಇಂಗ್ಲಿಷ್‌ಡ್ ಉಂಡು. ನಿಮ್ಮ ಭಾಷೆಡ್ ಲಭ್ಯ:',
      'mh.link_home': 'ಮುಖಪುಟ',
      'mh.link_why': 'ದಾಯೆಗ್',
      'mh.link_transit': 'ಅಧ್ಯಾಯ 06 · ಸಾರಿಗೆ'
    },
    gon: {
      'mh.brand': 'बिना चुनल शहर',
      'mh.sub': 'भाग IXA · 74वा संशोधन',
      'mh.atlas': 'एटलस',
      'mh.why': 'बारे',
      'mh.findings': 'निष्कर्ष',
      'mh.about': 'परिचय',
      'mh.lang_aria': 'गोली',
      'mh.draft_note': 'मशीन-ड्राफ्ट अनुवाद — मातृभाषी जांच साटी खुला।',
      'mh.en_only_prefix': 'इ पन्ना आता अंग्रेजी ते मंता। निवा गोली ते उपलब्ध:',
      'mh.link_home': 'घर',
      'mh.link_why': 'बारे',
      'mh.link_transit': 'अध्याय 06 · सवारी'
    },
    kha: {
      'mh.brand': 'Ka Sor bym shah jied',
      'mh.sub': 'Bynta IXA · ka 74th Amendment',
      'mh.atlas': 'Atlas',
      'mh.why': 'Balei',
      'mh.findings': 'Ki jinglap',
      'mh.about': 'Shaphang',
      'mh.lang_aria': 'Ka ktien',
      'mh.draft_note': 'Ka jingpynkylla da ka kor — la plie ban peit da ki nongkren tynrai.',
      'mh.en_only_prefix': 'Kane ka sla ka don ha ka ktien Phareng mynta. Ka don ha ka ktien jong phi:',
      'mh.link_home': 'Laing',
      'mh.link_why': 'Balei',
      'mh.link_transit': 'Lynnong 06 · Ka leit ka wan'
    },
    lus: {
      'mh.brand': 'Thlan loh Khawpui',
      'mh.sub': 'Part IXA · 74th Amendment',
      'mh.atlas': 'Atlas',
      'mh.why': 'Engvangin nge',
      'mh.findings': 'Hmuh chhuah',
      'mh.about': 'Chungchang',
      'mh.lang_aria': 'Ṭawng',
      'mh.draft_note': 'Khawl lehlin — mahni ṭawng ngeia en fiah theih.',
      'mh.en_only_prefix': 'He phek hi tunah Sapṭawngin a awm. I ṭawngin a awm:',
      'mh.link_home': 'Bul',
      'mh.link_why': 'Engvangin nge',
      'mh.link_transit': 'Bung 06 · Zin veivah'
    }
  };

  var pageBundles = null;
  var prevOverflow = '';

  function langMeta(code) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === code) return LANGS[i];
    }
    return LANGS[0];
  }

  function siteBase() {
    if (window.ATLAS_SITE_BASE) return window.ATLAS_SITE_BASE;
    if (selfScript && selfScript.src) {
      return selfScript.src.replace(/assets\/i18n\.js.*$/, '');
    }
    return '';
  }

  function getLang() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q && VALID.has(q)) return q;
    } catch (e) {}
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID.has(saved)) return saved;
    } catch (e) {}
    try {
      var legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy && VALID.has(legacy)) return legacy;
    } catch (e) {}
    return 'en';
  }

  function chrome(code) {
    var out = Object.assign({}, CHROME.en);
    if (code && CHROME[code]) Object.assign(out, CHROME[code]);
    return out;
  }

  function mergedDict(code) {
    var out = Object.assign({}, CHROME.en);
    if (pageBundles && pageBundles.en) Object.assign(out, pageBundles.en);
    if (code && CHROME[code]) Object.assign(out, CHROME[code]);
    if (pageBundles && code && pageBundles[code]) Object.assign(out, pageBundles[code]);
    return out;
  }

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function ensureDialog() {
    var existing = document.getElementById('atlas-lang-dialog');
    if (existing) return existing;
    var modal = document.createElement('div');
    modal.id = 'atlas-lang-dialog';
    modal.className = 'mh-langmodal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'atlas-lang-title');
    modal.hidden = true;

    function renderGroup(groupKey, titleText) {
      var items = LANGS.filter(function (l) { return l.group === groupKey; });
      var cards = items.map(function (l) {
        var meta = l.name + (l.dir === 'rtl' ? ' · RTL' : '');
        return '<button type="button" class="mh-langopt" data-lang-opt="' + escHtml(l.code) + '" data-lang-group="' + groupKey + '" data-search="' +
          escHtml((l.code + ' ' + l.name + ' ' + l.autonym).toLowerCase()) + '" aria-pressed="false">' +
          '<span class="au">' + escHtml(l.autonym) + '</span>' +
          '<span class="en">' + escHtml(meta) + '</span>' +
        '</button>';
      }).join('');
      return '<div class="mh-langgroup" data-group-head="' + groupKey + '">' + escHtml(titleText) + '</div>' + cards;
    }

    var bodyHtml =
      renderGroup('official', 'English & Official Languages (22)') +
      renderGroup('regional', 'Working-Class, Adivasi & Regional Languages (10)');

    modal.innerHTML =
      '<div class="mh-langsheet">' +
        '<div class="mh-langhead">' +
          '<div class="mh-langtitle" id="atlas-lang-title">Language · ' + LANGS.length + '</div>' +
          '<button type="button" class="mh-langclose" data-lang-close aria-label="Close">×</button>' +
        '</div>' +
        '<div class="mh-langsearchwrap">' +
          '<input id="atlas-lang-filter" class="mh-langsearch" type="search" aria-label="Search languages" autocomplete="off" spellcheck="false" placeholder="Search language (e.g. Gujarati, Bhojpuri, Bhili, Khasi)…">' +
        '</div>' +
        '<div class="mh-langgrid" id="atlas-lang-grid">' +
          bodyHtml +
          '<div class="mh-langempty" id="atlas-lang-empty" hidden>No matching languages.</div>' +
        '</div>' +
        '<div class="mh-langfoot">' + LANGS.length + ' languages (English + 21 Eighth Schedule + 10 working-class, Adivasi &amp; regional languages). Non-English editions are machine-drafted and open for native-speaker review.</div>' +
      '</div>';

    if (document.body) document.body.appendChild(modal);
    return modal;
  }

  function filterDialog(query) {
    var q = String(query || '').trim().toLowerCase();
    var modal = document.getElementById('atlas-lang-dialog');
    if (!modal) return;
    var shown = 0;
    var groupCounts = { official: 0, regional: 0 };
    modal.querySelectorAll('.mh-langopt').forEach(function (btn) {
      var hay = btn.getAttribute('data-search') || '';
      var match = !q || hay.indexOf(q) !== -1;
      btn.hidden = !match;
      if (match) {
        shown++;
        var g = btn.getAttribute('data-lang-group') || 'official';
        groupCounts[g] = (groupCounts[g] || 0) + 1;
      }
    });
    modal.querySelectorAll('[data-group-head]').forEach(function (h) {
      var g = h.getAttribute('data-group-head');
      h.hidden = !(groupCounts[g] > 0);
    });
    var empty = document.getElementById('atlas-lang-empty');
    if (empty) empty.hidden = shown > 0;
  }

  function openPicker() {
    var modal = ensureDialog();
    if (!modal) return false;
    syncControls(getLang());
    var input = document.getElementById('atlas-lang-filter');
    if (input) input.value = '';
    filterDialog('');
    modal.hidden = false;
    document.querySelectorAll('#langbtn').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    try {
      if (document.body && document.body.style) {
        prevOverflow = document.body.style.overflow || '';
        document.body.style.overflow = 'hidden';
      }
    } catch (e) {}
    if (input && input.focus) {
      try { input.focus(); } catch (e) {}
    }
    return true;
  }

  function closePicker(restoreFocus) {
    var modal = document.getElementById('atlas-lang-dialog');
    if (!modal || modal.hidden) return false;
    modal.hidden = true;
    document.querySelectorAll('#langbtn').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    try {
      if (document.body && document.body.style) {
        document.body.style.overflow = prevOverflow;
      }
    } catch (e) {}
    if (restoreFocus !== false) {
      var trigger = document.getElementById('langbtn');
      if (trigger && trigger.focus) {
        try { trigger.focus(); } catch (e) {}
      }
    }
    return true;
  }

  function updateBanner(code) {
    var bar = document.querySelector('header[data-masthead="bar"]');
    var existing = document.getElementById('atlas-lang-banner');
    // Never inject a banner on map console rails.
    if (!bar) {
      if (existing) existing.remove();
      return;
    }
    if (code === 'en') {
      if (existing) existing.remove();
      return;
    }

    var banner = existing;
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'atlas-lang-banner';
      banner.className = 'mh-langbanner';
      banner.setAttribute('role', 'note');
      bar.insertAdjacentElement('afterend', banner);
    }

    var c = chrome(code);
    var resetBtn = '<button type="button" class="mh-langreset" data-lang-reset="en" aria-label="Switch back to English">English</button>';
    var hasPageTranslation = !!(pageBundles && pageBundles[code]);
    if (hasPageTranslation) {
      banner.innerHTML = '<span>' + escHtml(c['mh.draft_note']) + '</span> ' + resetBtn;
    } else {
      var base = siteBase();
      var q = '?lang=' + encodeURIComponent(code);
      banner.innerHTML =
        '<span>' + escHtml(c['mh.en_only_prefix']) + '</span> ' +
        '<a href="' + escHtml(base + 'index.html' + q) + '">' + escHtml(c['mh.link_home']) + '</a> · ' +
        '<a href="' + escHtml(base + 'why/index.html' + q) + '">' + escHtml(c['mh.link_why']) + '</a> · ' +
        '<a href="' + escHtml(base + 'why/transit/index.html' + q) + '">' + escHtml(c['mh.link_transit']) + '</a> ' +
        resetBtn;
    }
  }

  function syncControls(code) {
    var meta = langMeta(code);
    document.querySelectorAll('#langbtn').forEach(function (btn) {
      var curEl = btn.querySelector ? btn.querySelector('.mh-langcur') : null;
      if (curEl) curEl.textContent = meta.autonym;
      btn.setAttribute('aria-label', 'Language: ' + meta.name);
      btn.setAttribute('title', 'Change language (' + meta.name + ')');
    });
    document.querySelectorAll('.mh-langopt').forEach(function (btn) {
      var active = btn.getAttribute('data-lang-opt') === code;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setLang(code, opts) {
    if (!VALID.has(code)) return false;
    var options = opts || {};
    var dir = RTL.has(code) ? 'rtl' : 'ltr';

    document.documentElement.lang = code;
    document.documentElement.dir = dir;

    var dict = mergedDict(code);
    if (dict['meta.title']) document.title = dict['meta.title'];

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (dict[k] !== undefined) el.textContent = dict[k];
      if (pageBundles && pageBundles.en && k in pageBundles.en) {
        el.lang = pageBundles[code] && k in pageBundles[code] ? code : 'en';
      }
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (dict[k] !== undefined) el.innerHTML = dict[k];
      if (pageBundles && pageBundles.en && k in pageBundles.en) {
        el.lang = pageBundles[code] && k in pageBundles[code] ? code : 'en';
      }
    });

    syncControls(code);
    updateBanner(code);

    if (options.persist !== false) {
      try { localStorage.setItem(STORAGE_KEY, code); } catch (e) {}
    }
    if (options.updateUrl !== false) {
      try {
        var url = new URL(window.location.href);
        if (code === 'en') {
          url.searchParams.delete('lang');
        } else {
          url.searchParams.set('lang', code);
        }
        history.replaceState(null, '', url.toString());
      } catch (e) {}
    }

    document.dispatchEvent(new CustomEvent('atlas:langchange', {
      detail: { lang: code, dir: dir }
    }));
    return true;
  }

  function registerPage(bundles) {
    if (!bundles || typeof bundles !== 'object') return false;
    pageBundles = bundles;
    var current = getLang();
    return setLang(current, { persist: false, updateUrl: false });
  }

  function propagateLangOnClick(event) {
    var current = getLang();
    if (current === 'en') return;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var a = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!a) return;
    if (a.getAttribute('target') === '_blank' || a.hasAttribute('download')) return;
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) return;
    try {
      var target = new URL(raw, window.location.href);
      if (/^https?:$/i.test(target.protocol) && target.origin !== window.location.origin) return;
      if (target.pathname.slice(-5) !== '.html' && target.pathname.slice(-1) !== '/') return;
      target.searchParams.set('lang', current);
      a.href = target.toString();
    } catch (e) {}
  }

  function onPickerClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var opener = target.closest('#langbtn, [data-open-lang]');
    if (opener) {
      event.preventDefault();
      openPicker();
      return;
    }
    var closer = target.closest('[data-lang-close]');
    if (closer) {
      event.preventDefault();
      closePicker(true);
      return;
    }
    var opt = target.closest('.mh-langopt');
    if (opt) {
      event.preventDefault();
      setLang(opt.getAttribute('data-lang-opt'));
      closePicker(true);
      return;
    }
    var reset = target.closest('[data-lang-reset]');
    if (reset) {
      event.preventDefault();
      setLang(reset.getAttribute('data-lang-reset') || 'en');
      return;
    }
    var modal = document.getElementById('atlas-lang-dialog');
    if (modal && !modal.hidden && target === modal) {
      closePicker(true);
    }
  }

  function onFilterInput(event) {
    var input = event.target;
    if (!input || input.id !== 'atlas-lang-filter') return;
    filterDialog(input.value);
  }

  function onKeydown(event) {
    var modal = document.getElementById('atlas-lang-dialog');
    if (!modal || modal.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePicker(true);
    } else if (event.key === 'Tab') {
      var controls = modal.querySelectorAll('button:not([hidden]), input');
      var first = controls[0];
      var last = controls[controls.length - 1];
      if (!modal.contains(document.activeElement)
          || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
  }

  function init() {
    var current = getLang();
    setLang(current, { persist: false, updateUrl: false });
  }

  document.addEventListener('click', onPickerClick);
  document.addEventListener('input', onFilterInput);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('click', propagateLangOnClick);
  document.addEventListener('atlas:mastheadrendered', function () {
    setLang(getLang(), { persist: false, updateUrl: false });
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.ATLAS_I18N = {
    LANGS: LANGS,
    RTL: RTL,
    STORAGE_KEY: STORAGE_KEY,
    getLang: getLang,
    setLang: setLang,
    openPicker: openPicker,
    closePicker: closePicker,
    filterDialog: filterDialog,
    registerPage: registerPage,
    chrome: chrome,
    siteBase: siteBase
  };
})();
