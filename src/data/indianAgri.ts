// State and district lists now come from the official LGD dataset via src/utils/locationUtils.ts


export const SOIL_TYPES = [
  'Alluvial Soil',
  'Black Cotton Soil (Regur)',
  'Red Soil',
  'Loamy Soil',
  'Sandy Loam',
  'Clay Loam',
  'Laterite Soil',
  'Saline / Alkaline Soil',
];

export const IRRIGATION_METHODS = [
  'Drip Irrigation',
  'Sprinkler Irrigation',
  'Furrow / Canal Irrigation',
  'Flood Irrigation',
  'Rainfed Only',
  'Borewell / Tubewell',
];

export const WATER_AVAILABILITY_LEVELS = [
  'Abundant',
  'Moderate',
  'Limited / Scarce',
  'Rain-dependent',
];

export const SEASONS = [
  { id: 'Rabi', en: 'Rabi (Winter: Nov – Mar)', hi: 'रबी (सर्दी: नवंबर – मार्च)' },
  { id: 'Kharif', en: 'Kharif (Monsoon: Jun – Oct)', hi: 'खरीफ (वर्षा: जून – अक्टूबर)' },
  { id: 'Zaid', en: 'Zaid (Summer: Mar – May)', hi: 'जायद (गर्मी: मार्च – मई)' },
];

export const COMMON_CROPS = [
  'Wheat',
  'Rice / Paddy',
  'Mustard',
  'Maize',
  'Cotton',
  'Sugarcane',
  'Soybean',
  'Chickpea (Chana)',
  'Potato',
  'Tomato',
  'Onion',
  'Turmeric',
  'Groundnut',
  'Bajra (Pearl Millet)',
  'Jowar (Sorghum)',
];

export const GROWTH_STAGES = [
  'Land Preparation / Pre-Sowing',
  'Seedling / Germination',
  'Vegetative Growth',
  'Flowering',
  'Fruiting / Grain Filling',
  'Maturity / Pre-Harvest',
];

export interface GovernmentScheme {
  id: string;
  category: 'income' | 'insurance' | 'credit' | 'soil' | 'irrigation' | 'market';
  nameEn: string;
  nameHi: string;
  shortDescEn: string;
  shortDescHi: string;
  eligibilityEn: string;
  eligibilityHi: string;
  benefitsEn: string;
  benefitsHi: string;
  howToApplyEn: string;
  howToApplyHi: string;
  officialUrl: string;
  sourceLabel: string;
}

export const VERIFIED_GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'pm-kisan',
    category: 'income',
    nameEn: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameHi: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
    shortDescEn: 'Direct income support scheme by the Ministry of Agriculture & Farmers Welfare.',
    shortDescHi: 'कृषि एवं किसान कल्याण मंत्रालय की प्रत्यक्ष आय सहायता योजना।',
    eligibilityEn:
      'Eligible landholding farmer families across India, subject to official exclusion criteria listed on the portal.',
    eligibilityHi:
      'पोर्टल पर सूचीबद्ध अपात्रता नियमों के अधीन देश के पात्र भूमिधारक किसान परिवार।',
    benefitsEn:
      'Provides financial assistance directly to eligible farmers’ Aadhaar-linked bank accounts in periodic installments as notified by the government.',
    benefitsHi:
      'सरकार द्वारा अधिसूचित किस्तों में पात्र किसानों के आधार से जुड़े बैंक खाते में सीधी आर्थिक सहायता।',
    howToApplyEn:
      'Register online at pmkisan.gov.in with Aadhaar and land records, or visit a nearby Common Service Centre (CSC).',
    howToApplyHi:
      'आधार और भूमि अभिलेखों के साथ pmkisan.gov.in पर ऑनलाइन पंजीकरण करें या नजदीकी सीएससी (CSC) केंद्र पर जाएं।',
    officialUrl: 'https://pmkisan.gov.in/',
    sourceLabel: 'pmkisan.gov.in',
  },
  {
    id: 'pmfby',
    category: 'insurance',
    nameEn: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    nameHi: 'पीएमएफबीवाई (प्रधानमंत्री फसल बीमा योजना)',
    shortDescEn: 'Crop insurance protection against non-preventable natural risks.',
    shortDescHi: 'प्राकृतिक आपदाओं से फसल नुकसान के खिलाफ फसल बीमा सुरक्षा।',
    eligibilityEn:
      'Farmers growing notified crops in notified areas, including sharecroppers and tenant farmers, as per state notifications.',
    eligibilityHi:
      'राज्य अधिसूचना के अनुसार अधिसूचित क्षेत्रों में अधिसूचित फसलें उगाने वाले किसान (बटाईदार व किरायेदार किसानों सहित)।',
    benefitsEn:
      'Insurance coverage against natural calamities, drought, floods, pests, and post-harvest losses per notified policy terms.',
    benefitsHi:
      'अधिसूचित पॉलिसी नियमों के अनुसार सूखा, बाढ़, कीट और कटाई के बाद होने वाले नुकसान पर बीमा सुरक्षा।',
    howToApplyEn:
      'Apply through pmfby.gov.in, your cooperative/commercial bank branch, or an authorized CSC before seasonal cut-off dates.',
    howToApplyHi:
      'सीजन की अंतिम तिथि से पहले pmfby.gov.in, अपने बैंक या अधिकृत सीएससी केंद्र के माध्यम से आवेदन करें।',
    officialUrl: 'https://pmfby.gov.in/',
    sourceLabel: 'pmfby.gov.in',
  },
  {
    id: 'soil-health-card',
    category: 'soil',
    nameEn: 'Soil Health Card Scheme',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना',
    shortDescEn: 'Field-level soil nutrient testing and crop-wise advisory card program.',
    shortDescHi: 'खेत की मिट्टी की जांच और फसल-वार पोषक तत्व सलाह कार्ड योजना।',
    eligibilityEn:
      'All farmers can access soil testing facilities through local Krishi Vigyan Kendras (KVKs) and state soil testing labs.',
    eligibilityHi:
      'सभी किसान स्थानीय कृषि विज्ञान केंद्र (KVK) और राज्य मिट्टी परीक्षण प्रयोगशालाओं के माध्यम से मिट्टी की जांच करा सकते हैं।',
    benefitsEn:
      'Provides a report of macro- and micro-nutrient status plus pH to help avoid overuse of fertilizers and improve soil health.',
    benefitsHi:
      'मिट्टी के पोषक तत्वों और pH की रिपोर्ट मिलती है जिससे अनावश्यक उर्वरक उपयोग से बचा जा सकता है।',
    howToApplyEn:
      'Visit soilhealth.dac.gov.in to locate nearby soil testing laboratories or contact your district agriculture office.',
    howToApplyHi:
      'नजदीकी मिट्टी जांच प्रयोगशाला खोजने के लिए soilhealth.dac.gov.in देखें या जिला कृषि कार्यालय से संपर्क करें।',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    sourceLabel: 'soilhealth.dac.gov.in',
  },
  {
    id: 'pmksy',
    category: 'irrigation',
    nameEn: 'PMKSY – Per Drop More Crop',
    nameHi: 'पीएमकेएसवाई – प्रति बूंद अधिक फसल',
    shortDescEn: 'Promotes efficient micro-irrigation systems such as drip and sprinkler setups.',
    shortDescHi: 'ड्रिप और स्प्रिंकलर जैसी सूक्ष्म सिंचाई प्रणालियों को बढ़ावा देने वाली योजना।',
    eligibilityEn:
      'Farmers interested in adopting micro-irrigation (drip or sprinkler) as per state horticulture/agriculture department norms.',
    eligibilityHi:
      'राज्य कृषि या उद्यानिकी विभाग के मानदंडों के अनुसार ड्रिप या स्प्रिंकलर सिंचाई अपनाने के इच्छुक किसान।',
    benefitsEn:
      'Financial assistance/subsidy support for installing micro-irrigation equipment to save water and boost irrigation efficiency.',
    benefitsHi:
      'पानी बचाने और सिंचाई दक्षता बढ़ाने के लिए सूक्ष्म सिंचाई उपकरण लगाने पर राज्य नियमानुसार अनुदान सहायता।',
    howToApplyEn:
      'Apply through your state agriculture portal or check guidelines at pmksy.gov.in.',
    howToApplyHi:
      'अपने राज्य के कृषि पोर्टल पर आवेदन करें या pmksy.gov.in पर दिशा-निर्देश देखें।',
    officialUrl: 'https://pmksy.gov.in/',
    sourceLabel: 'pmksy.gov.in',
  },
  {
    id: 'enam',
    category: 'market',
    nameEn: 'e-NAM (National Agriculture Market)',
    nameHi: 'ई-नाम (राष्ट्रीय कृषि बाजार)',
    shortDescEn: 'Pan-India electronic trading portal connecting APMC mandis.',
    shortDescHi: 'देशभर की एपीएमसी मंडियों को जोड़ने वाला इलेक्ट्रॉनिक ट्रेडिंग पोर्टल।',
    eligibilityEn:
      'Farmers with valid identity documents, bank details, and produce brought to e-NAM integrated APMC mandis.',
    eligibilityHi:
      'वैध पहचान पत्र, बैंक विवरण और ई-नाम से जुड़ी मंडी में उपज लाने वाले किसान।',
    benefitsEn:
      'Transparent price discovery, competitive online bidding across connected mandis, and direct digital payment settlement.',
    benefitsHi:
      'पारदर्शी मूल्य निर्धारण, ऑनलाइन प्रतिस्पर्धी बोली और सीधे डिजिटल भुगतान की सुविधा।',
    howToApplyEn:
      'Register online at enam.gov.in or at the registration desk of your nearest e-NAM enabled mandi.',
    howToApplyHi:
      'enam.gov.in पर ऑनलाइन या नजदीकी ई-नाम मंडी के पंजीकरण डेस्क पर पंजीकरण करें।',
    officialUrl: 'https://enam.gov.in/',
    sourceLabel: 'enam.gov.in',
  },
  {
    id: 'kcc',
    category: 'credit',
    nameEn: 'Kisan Credit Card (KCC)',
    nameHi: 'किसान क्रेडिट कार्ड (केसीसी)',
    shortDescEn: 'Institutional short-term credit facility for agricultural needs.',
    shortDescHi: 'खेती की जरूरतों के लिए बैंकों से अल्पकालिक ऋण सुविधा।',
    eligibilityEn:
      'Individual/joint owner-cultivators, tenant farmers, oral lessees, sharecroppers, and eligible animal husbandry/fishery farmers.',
    eligibilityHi:
      'व्यक्तिगत या संयुक्त भूमि स्वामी किसान, बटाईदार, पट्टेदार और पात्र पशुपालन/मत्स्य पालन किसान।',
    benefitsEn:
      'Timely working capital for seeds, fertilizers, and farm inputs with applicable government interest subvention terms.',
    benefitsHi:
      'बीज, खाद और कृषि लागत के लिए समय पर ऋण सुविधा तथा लागू सरकारी ब्याज छूट का लाभ।',
    howToApplyEn:
      'Apply at any participating commercial, rural, or cooperative bank branch or verify details on myscheme.gov.in.',
    howToApplyHi:
      'किसी भी वाणिज्यिक, ग्रामीण या सहकारी बैंक शाखा में आवेदन करें या myscheme.gov.in पर जानकारी देखें।',
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    sourceLabel: 'myscheme.gov.in',
  },
];

export const SEASONAL_TIPS = {
  rabi: {
    en: [
      'Schedule soil testing before applying basal phosphorus and potash in wheat and mustard fields.',
      'Monitor early-morning dew and watch for yellow rust symptoms in wheat; consult your local KVK promptly if spotted.',
      'Avoid excessive late-evening irrigation during cold wave alerts to protect tender foliage.',
    ],
    hi: [
      'गेहूं और सरसों के खेतों में खाद डालने से पहले मिट्टी की जांच अवश्य कराएं।',
      'सुबह की ओस के साथ गेहूं में पीला रतुआ के लक्षणों पर नजर रखें; दिखने पर तुरंत नजदीकी KVK से संपर्क करें।',
      'शीत लहर के दौरान देर शाम अधिक सिंचाई से बचें ताकि कोमल पत्तियों को नुकसान न हो।',
    ],
  },
  kharif: {
    en: [
      'Ensure proper field drainage before heavy monsoon showers to prevent root rot and waterlogging.',
      'Adopt seed treatment recommended by local agricultural officers before sowing paddy or pulses.',
      'Check humidity and wind forecasts before scheduling foliar sprays.',
    ],
    hi: [
      'भारी मानसूनी बारिश से पहले खेत में जल निकासी की उचित व्यवस्था रखें ताकि जड़ सड़न न हो।',
      'धान या दलहन बोने से पहले स्थानीय कृषि अधिकारी की सलाह से बीज उपचार करें।',
      'स्प्रे करने से पहले नमी और हवा के मौसम पूर्वानुमान की जांच करें।',
    ],
  },
  zaid: {
    en: [
      'Water vegetable and fodder crops early morning or late evening to minimize evaporation loss.',
      'Use organic mulching between crop rows to retain soil moisture in high summer heat.',
      'Inspect undersides of leaves regularly for heat-season sucking pests.',
    ],
    hi: [
      'तेज गर्मी में वाष्पीकरण रोकने के लिए सब्जियों और चारे की फसलों की सिंचाई सुबह या शाम करें।',
      'मिट्टी की नमी बनाए रखने के लिए कतारों के बीच मल्चिंग (पलवार) का उपयोग करें।',
      'रस चूसने वाले कीटों के लिए पत्तियों के निचले हिस्से की नियमित जांच करें।',
    ],
  },
};

export const HERO_IMAGES = {
  farmland: '/src/assets/images/hero_indian_farmland_1798382880207.jpg',
  farmer: '/src/assets/images/indian_farmer_field_1798382878982.jpg',
  leaf: '/src/assets/images/healthy_crop_leaf_1798382878359.jpg',
  soil: '/src/assets/images/rich_agricultural_soil_1798382880333.jpg',
  mustard: '/src/assets/images/mustard_wheat_landscape_1798382881992.jpg',
  irrigation: '/src/assets/images/natural_drip_irrigation_1798382881472.jpg',
};
