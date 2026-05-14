/**
 * AI Engine - Rule-Based Disease Prediction
 * 
 * This module analyzes last 30 days of animal data and applies
 * rule-based logic to predict potential diseases.
 * 
 * Architecture is designed to be easily swapped with an ML model:
 * just replace the `analyze()` function with a model inference call.
 */

// ─── Disease Knowledge Base ───────────────────────────────────────────────────
const DISEASE_RULES = {
  // Production-based rules
  'Mastitis': {
    conditions: ['milk_drop_significant', 'poor_milk_quality'],
    applies_to: ['cow', 'buffalo', 'goat'],
    confidence_base: 75,
    description: 'Inflammation of the mammary gland, often caused by bacterial infection',
    symptoms: ['Swollen udder', 'Reduced milk production', 'Abnormal milk consistency', 'Fever'],
    precautions: [
      'Isolate the affected animal immediately',
      'Ensure proper milking hygiene with sanitized equipment',
      'Check and improve bedding conditions',
      'Monitor temperature twice daily',
      'Provide clean fresh water and balanced diet'
    ],
    medicines: [
      { name: 'Amoxicillin', dosage: '10mg/kg body weight', frequency: 'twice_daily', duration: '5 days' },
      { name: 'Oxytocin', dosage: '20 IU', frequency: 'before_milking', duration: '3 days' },
      { name: 'Anti-inflammatory (Meloxicam)', dosage: '0.5mg/kg', frequency: 'once', duration: '3 days' }
    ]
  },

  'Foot and Mouth Disease': {
    conditions: ['food_refusal', 'frequent_disease_records'],
    applies_to: ['cow', 'buffalo', 'goat'],
    confidence_base: 70,
    description: 'Highly contagious viral disease affecting cloven-hoofed animals',
    symptoms: ['Blisters on mouth/feet', 'Drooling', 'Limping', 'Loss of appetite', 'High fever'],
    precautions: [
      'Quarantine all affected animals immediately',
      'Disinfect all surfaces and equipment',
      'Restrict movement of animals and farm workers',
      'Report to local veterinary authority',
      'Vaccinate healthy animals preventively'
    ],
    medicines: [
      { name: 'Analgesic spray for feet', dosage: 'As directed', frequency: 'twice_daily', duration: '7 days' },
      { name: 'Antiseptic mouthwash', dosage: 'Diluted solution', frequency: 'thrice_daily', duration: '5 days' },
      { name: 'Vitamin supplements', dosage: '10ml', frequency: 'once', duration: '10 days' }
    ]
  },

  'Newcastle Disease': {
    conditions: ['egg_drop_significant', 'poor_egg_quality', 'food_refusal'],
    applies_to: ['chicken'],
    confidence_base: 80,
    description: 'Highly contagious viral disease affecting poultry',
    symptoms: ['Sudden drop in egg production', 'Respiratory distress', 'Neurological signs', 'Green watery diarrhea'],
    precautions: [
      'Isolate affected flock immediately',
      'Improve ventilation in poultry house',
      'Disinfect water and feeding containers daily',
      'Avoid introducing new birds to the flock',
      'Vaccinate remaining healthy birds'
    ],
    medicines: [
      { name: 'Newcastle Disease Vaccine (LaSota)', dosage: 'As per label', frequency: 'once', duration: '1 day' },
      { name: 'Electrolyte solution in water', dosage: '1g/liter water', frequency: 'continuous', duration: '7 days' },
      { name: 'Broad-spectrum antibiotic', dosage: 'As per vet advice', frequency: 'twice_daily', duration: '5 days' }
    ]
  },

  'Bloat': {
    conditions: ['food_pattern_change', 'weight_irregularity'],
    applies_to: ['cow', 'buffalo', 'goat'],
    confidence_base: 65,
    description: 'Accumulation of gas in the rumen, causing abdominal distension',
    symptoms: ['Distended left abdomen', 'Discomfort and restlessness', 'Labored breathing', 'Loss of appetite'],
    precautions: [
      'Monitor grazing time on lush pastures',
      'Avoid sudden diet changes',
      'Ensure dry roughage before pasture grazing',
      'Walk animals slowly to stimulate gas release',
      'Keep anti-bloat medication readily available'
    ],
    medicines: [
      { name: 'Simethicone (anti-bloat)', dosage: '250ml oral', frequency: 'once', duration: '1 day' },
      { name: 'Poloxalene drench', dosage: '25g in water', frequency: 'as_needed', duration: 'Until resolved' },
      { name: 'Mineral oil', dosage: '500ml via stomach tube', frequency: 'as_needed', duration: '1 day' }
    ]
  },

  'Respiratory Infection': {
    conditions: ['medicine_frequency_high', 'frequent_disease_records'],
    applies_to: ['cow', 'buffalo', 'goat', 'chicken'],
    confidence_base: 72,
    description: 'Bacterial or viral infection of the respiratory tract',
    symptoms: ['Nasal discharge', 'Coughing', 'Labored breathing', 'Reduced appetite', 'Lethargy'],
    precautions: [
      'Ensure proper ventilation in the barn',
      'Reduce stress factors for animals',
      'Maintain dry bedding conditions',
      'Quarantine infected animals',
      'Keep vaccinations up to date'
    ],
    medicines: [
      { name: 'Oxytetracycline', dosage: '11mg/kg IM injection', frequency: 'once', duration: '3-5 days' },
      { name: 'Tylosin', dosage: '8mg/kg', frequency: 'twice_daily', duration: '5 days' },
      { name: 'Nasal decongestant spray', dosage: '2-3 sprays per nostril', frequency: 'thrice_daily', duration: '3 days' }
    ]
  },

  'General Weakness': {
    conditions: ['low_food_intake', 'poor_appetite'],
    applies_to: ['cow', 'buffalo', 'goat', 'chicken'],
    confidence_base: 60,
    description: 'Nutritional deficiency or generalized weakness due to poor intake',
    symptoms: ['Lethargy', 'Poor body condition', 'Rough coat/feathers', 'Reduced activity', 'Weight loss'],
    precautions: [
      'Improve diet with balanced nutrition',
      'Add mineral and vitamin supplements',
      'Ensure fresh clean water is always available',
      'Reduce competition for food among animals',
      'Consult veterinarian for blood test'
    ],
    medicines: [
      { name: 'Vitamin B-complex injection', dosage: '5ml IM', frequency: 'once', duration: '3 days' },
      { name: 'Iron + Folic acid supplement', dosage: '10ml oral', frequency: 'once', duration: '7 days' },
      { name: 'Liver tonic', dosage: '20ml oral', frequency: 'twice_daily', duration: '10 days' }
    ]
  }
};

// ─── General care tips per animal type ───────────────────────────────────────
const GENERAL_PREVENTION = {
  cow: [
    'Vaccinate regularly for FMD, BQ, HS',
    'Deworm every 3 months',
    'Provide clean water (50-80 liters/day)',
    'Feed balanced ration: roughage + concentrate',
    'Regular hoof trimming every 4-6 months'
  ],
  buffalo: [
    'Provide wallowing facility in summer',
    'Vaccinate for FMD and HS annually',
    'Deworm quarterly',
    'Monitor for tick infestations',
    'Ensure 10-12 hours rest daily'
  ],
  goat: [
    'Vaccinate for PPR and enterotoxemia',
    'Deworm every 2 months',
    'Provide browse and clean hay',
    'Separate bucks from does except breeding',
    'Check for external parasites weekly'
  ],
  chicken: [
    'Vaccinate for Newcastle, Marek\'s, IBD',
    'Maintain litter quality and ventilation',
    'Provide 16-18 hours light for layers',
    'Clean water and balanced feed',
    'Weekly inspection for mites/lice'
  ]
};

// ─── Chatbot Knowledge Base ───────────────────────────────────────────────────
const CHATBOT_RESPONSES = {
  feeding: {
    cow: 'Cows need 2-3% of body weight in dry matter daily. Provide 40-60% roughage + quality concentrate. Fresh water 50-80L/day.',
    buffalo: 'Buffaloes need similar diet to cows but are better at utilizing low-quality roughage. Ensure adequate mineral supplements.',
    goat: 'Goats are browsers. Provide mixed diet of hay, leaves, grains. 3-4% of body weight. They prefer variety in feed.',
    chicken: 'Layer chickens need 100-120g feed/day with 16% protein, calcium for shells. Broilers need 150-180g high-protein feed.',
    general: 'Each animal has specific nutritional needs. Provide fresh water always, balanced diet, and regular feeding schedule.'
  },
  disease: {
    common: 'Common farm diseases include FMD, mastitis, bloat, respiratory infections, and parasites. Early detection is key.',
    prevention: 'Regular vaccination, deworming, clean housing, and balanced nutrition prevent most diseases.',
    signs: 'Watch for: loss of appetite, lethargy, abnormal discharge, changes in production, lameness, or unusual behavior.'
  },
  medicine: {
    general: 'Always consult a veterinarian before administering medicine. Keep records of all treatments given.',
    antibiotics: 'Use antibiotics only as prescribed. Overuse causes resistance. Follow withdrawal periods for milk and meat.',
    vaccines: 'Maintain a vaccination schedule. Store vaccines properly at 2-8°C. Never use expired vaccines.'
  }
};

// ─── Analysis Functions ───────────────────────────────────────────────────────

/**
 * Analyze production trend over time
 * Returns percentage drop from first week to last week
 */
const analyzeProductionTrend = (productionRecords) => {
  if (!productionRecords || productionRecords.length < 5) return null;

  const sorted = [...productionRecords].sort((a, b) => new Date(a.date) - new Date(b.date));
  
  // Compare first week avg vs last week avg
  const week1 = sorted.slice(0, 7);
  const lastWeek = sorted.slice(-7);
  
  const avg1 = week1.reduce((s, r) => s + r.quantity, 0) / week1.length;
  const avg2 = lastWeek.reduce((s, r) => s + r.quantity, 0) / lastWeek.length;
  
  if (avg1 === 0) return 0;
  return ((avg1 - avg2) / avg1) * 100; // positive = drop
};

/**
 * Analyze food intake trend
 */
const analyzeFoodIntake = (foodLogs) => {
  if (!foodLogs || foodLogs.length < 3) return null;
  
  const poorAppetiteCount = foodLogs.filter(f => 
    f.appetite === 'poor' || f.appetite === 'refused'
  ).length;
  
  return {
    poorRatio: poorAppetiteCount / foodLogs.length,
    avgWater: foodLogs.reduce((s, f) => s + (f.waterQuantity || 0), 0) / foodLogs.length
  };
};

/**
 * Detect medicine frequency (many records = chronic issue)
 */
const analyzeMedicineFrequency = (medicineRecords) => {
  return medicineRecords ? medicineRecords.length : 0;
};

/**
 * Check milk/egg quality
 */
const analyzeProductionQuality = (productionRecords) => {
  if (!productionRecords || productionRecords.length === 0) return null;
  const poorQualityCount = productionRecords.filter(r => 
    r.quality === 'poor' || r.quality === 'average'
  ).length;
  return poorQualityCount / productionRecords.length;
};

// ─── Main AI Analysis Function ────────────────────────────────────────────────

/**
 * Analyze 30-day data and predict diseases
 * 
 * @param {Object} params
 * @param {Object} params.animal - Animal document
 * @param {Array}  params.production - Last 30 days production records
 * @param {Array}  params.diseases - Last 30 days disease records
 * @param {Array}  params.medicines - Last 30 days medicine records
 * @param {Array}  params.foodLogs - Last 30 days food logs
 * 
 * @returns {Object} AI prediction result
 */
const analyze = (params) => {
  const { animal, production = [], diseases = [], medicines = [], foodLogs = [] } = params;

  // ── Compute indicators ──────────────────────────────────────────────────────
  const productionDrop    = analyzeProductionTrend(production);
  const qualityRatio      = analyzeProductionQuality(production);
  const foodStats         = analyzeFoodIntake(foodLogs);
  const medicineCount     = analyzeMedicineFrequency(medicines);

  // ── Determine active conditions ─────────────────────────────────────────────
  const activeConditions = new Set();

  if (productionDrop !== null && productionDrop > 20) {
    if (animal.type === 'chicken') activeConditions.add('egg_drop_significant');
    else activeConditions.add('milk_drop_significant');
  }

  if (qualityRatio !== null && qualityRatio > 0.4) {
    if (animal.type === 'chicken') activeConditions.add('poor_egg_quality');
    else activeConditions.add('poor_milk_quality');
  }

  if (foodStats && foodStats.poorRatio > 0.3) {
    activeConditions.add('low_food_intake');
    activeConditions.add('poor_appetite');
    activeConditions.add('food_refusal');
  }

  if (medicineCount >= 5) activeConditions.add('medicine_frequency_high');
  if (diseases.length >= 3) activeConditions.add('frequent_disease_records');
  if (productionDrop !== null && Math.abs(productionDrop) > 10) activeConditions.add('food_pattern_change');

  // ── Score each disease against active conditions ────────────────────────────
  const scores = [];

  for (const [diseaseName, rule] of Object.entries(DISEASE_RULES)) {
    // Check if this disease applies to this animal type
    if (!rule.applies_to.includes(animal.type)) continue;

    const matchCount = rule.conditions.filter(c => activeConditions.has(c)).length;
    if (matchCount === 0) continue;

    const matchRatio = matchCount / rule.conditions.length;
    const confidence = Math.min(95, Math.round(rule.confidence_base * matchRatio +
      (activeConditions.size * 2) + // bonus for more symptoms
      (productionDrop > 30 ? 10 : 0) + // severe drop bonus
      (medicineCount > 7 ? 5 : 0)  // frequent meds bonus
    ));

    scores.push({ diseaseName, confidence, rule, matchCount });
  }

  // Sort by confidence
  scores.sort((a, b) => b.confidence - a.confidence);

  // ── Build result ─────────────────────────────────────────────────────────────
  const healthScore = computeHealthScore(activeConditions, productionDrop, foodStats, medicineCount);

  if (scores.length === 0) {
    return {
      status: 'healthy',
      disease: 'No significant issues detected',
      confidence: `${healthScore}%`,
      healthScore,
      description: 'Based on the last 30 days of data, this animal appears to be in good health.',
      symptoms: ['No abnormal symptoms detected'],
      precautions: GENERAL_PREVENTION[animal.type] || ['Maintain regular health monitoring'],
      medicines: [],
      indicators: buildIndicators(productionDrop, foodStats, medicineCount, diseases.length),
      recommendations: ['Continue regular monitoring', 'Maintain vaccination schedule', 'Keep records updated']
    };
  }

  const top = scores[0];

  return {
    status: top.confidence > 70 ? 'high_risk' : top.confidence > 50 ? 'medium_risk' : 'low_risk',
    disease: top.diseaseName,
    confidence: `${top.confidence}%`,
    confidenceValue: top.confidence,
    healthScore,
    description: top.rule.description,
    symptoms: top.rule.symptoms,
    precautions: top.rule.precautions,
    medicines: top.rule.medicines,
    alternativeDiseases: scores.slice(1, 3).map(s => ({
      name: s.diseaseName,
      confidence: `${s.confidence}%`
    })),
    indicators: buildIndicators(productionDrop, foodStats, medicineCount, diseases.length),
    recommendations: [
      'Consult a veterinarian for proper diagnosis',
      ...top.rule.precautions.slice(0, 2)
    ],
    dataAnalyzed: {
      productionRecords: production.length,
      diseaseRecords: diseases.length,
      medicineRecords: medicines.length,
      foodLogs: foodLogs.length,
      periodDays: 30
    }
  };
};

// ─── Helper: Compute overall health score (0-100) ─────────────────────────────
const computeHealthScore = (activeConditions, productionDrop, foodStats, medicineCount) => {
  let score = 100;
  if (productionDrop > 10) score -= Math.min(25, productionDrop / 2);
  if (foodStats && foodStats.poorRatio > 0.2) score -= 20;
  if (medicineCount > 3) score -= Math.min(20, medicineCount * 2);
  if (activeConditions.has('frequent_disease_records')) score -= 15;
  return Math.max(0, Math.round(score));
};

// ─── Helper: Build indicator summary for UI ───────────────────────────────────
const buildIndicators = (productionDrop, foodStats, medicineCount, diseaseCount) => {
  return [
    {
      name: 'Production Trend',
      value: productionDrop !== null ? `${productionDrop > 0 ? '-' : '+'}${Math.abs(Math.round(productionDrop))}%` : 'N/A',
      status: productionDrop > 20 ? 'critical' : productionDrop > 10 ? 'warning' : 'normal'
    },
    {
      name: 'Food Appetite',
      value: foodStats ? (foodStats.poorRatio > 0.3 ? 'Poor' : 'Good') : 'N/A',
      status: foodStats && foodStats.poorRatio > 0.3 ? 'warning' : 'normal'
    },
    {
      name: 'Medicine Usage',
      value: `${medicineCount} treatments`,
      status: medicineCount >= 5 ? 'critical' : medicineCount >= 3 ? 'warning' : 'normal'
    },
    {
      name: 'Disease Events',
      value: `${diseaseCount} recorded`,
      status: diseaseCount >= 3 ? 'critical' : diseaseCount >= 1 ? 'warning' : 'normal'
    }
  ];
};

// ─── Chatbot Response Generator ───────────────────────────────────────────────
const getChatbotResponse = (message) => {
  const msg = message.toLowerCase();

  if (msg.includes('feed') || msg.includes('food') || msg.includes('eat')) {
    if (msg.includes('cow') || msg.includes('buffalo')) return CHATBOT_RESPONSES.feeding.cow;
    if (msg.includes('goat')) return CHATBOT_RESPONSES.feeding.goat;
    if (msg.includes('chicken') || msg.includes('poultry')) return CHATBOT_RESPONSES.feeding.chicken;
    return CHATBOT_RESPONSES.feeding.general;
  }

  if (msg.includes('disease') || msg.includes('sick') || msg.includes('ill')) {
    if (msg.includes('prevent') || msg.includes('avoid')) return CHATBOT_RESPONSES.disease.prevention;
    if (msg.includes('sign') || msg.includes('symptom')) return CHATBOT_RESPONSES.disease.signs;
    return CHATBOT_RESPONSES.disease.common;
  }

  if (msg.includes('medicine') || msg.includes('drug') || msg.includes('treat')) {
    if (msg.includes('antibiotic')) return CHATBOT_RESPONSES.medicine.antibiotics;
    if (msg.includes('vaccin')) return CHATBOT_RESPONSES.medicine.vaccines;
    return CHATBOT_RESPONSES.medicine.general;
  }

  if (msg.includes('water')) {
    return 'Fresh clean water must be available at all times. Cows need 50-80L/day, goats 3-5L, chickens ~200ml per bird.';
  }

  return 'I can help with feeding advice, disease information, and medicine guidance. Try asking about feeding, diseases, or medications for your farm animals.';
};

// ─── Prevention Tips ──────────────────────────────────────────────────────────
const getPreventionTips = (animalType) => {
  return GENERAL_PREVENTION[animalType] || GENERAL_PREVENTION.cow;
};

module.exports = { analyze, getChatbotResponse, getPreventionTips, DISEASE_RULES };
