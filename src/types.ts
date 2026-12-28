export type Language = 'en' | 'hi';

export type NavPageId =
  | 'dashboard'
  | 'guides'
  | 'assistant'
  | 'crops'
  | 'disease'
  | 'weather'
  | 'soil'
  | 'irrigation'
  | 'mandi'
  | 'schemes'
  | 'about'
  | 'contact'
  | 'help'
  | 'profile'
  | 'settings';

export interface ProfileData {
  id?: number;
  uid?: string;
  email: string;
  fullName: string;
  phone: string;
  preferredLanguage: Language;
  state: string;
  district: string;
  village: string;
  notificationsEnabled: boolean;
}

export interface FarmData {
  id?: number;
  farmName: string;
  state: string;
  district: string;
  landAreaAcres: string;
  soilType: string;
  irrigationMethod: string;
  waterAvailability: string;
  primaryCrops: string;
  farmingPreference: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string;
}

export interface ConversationSummary {
  id: number;
  title: string;
  language: string;
  createdAt: string;
  updatedAt: string;
}

export interface CropRecommendationItem {
  cropName: string;
  localName: string;
  suitabilityReason: string;
  growingConditions: string;
  estimatedDuration: string;
  waterRequirement: string;
  precautions: string;
}

export interface CropRecommendationResult {
  summary: string;
  disclaimer: string;
  crops: CropRecommendationItem[];
}

export interface DiseaseAnalysisResult {
  possibleCrop: string;
  possibleIssue: string;
  severityEstimate: string;
  visibleSymptoms: string[];
  possibleCauses: string[];
  suggestedNextSteps: string[];
  preventiveMeasures: string[];
  uncertaintyExplanation: string;
  kvkAdvice: string;
}

export interface SoilGuidanceResult {
  soilConditionSummary: string;
  nutrientRequirements: string[];
  potentialDeficiencies: string[];
  fertilizerConsiderations: string[];
  soilTestingImportance: string;
  safetyNote: string;
}

export interface IrrigationPlanResult {
  scheduleOverview: string;
  recommendedFrequency: string;
  bestTimeOfDay: string;
  waterSavingTips: string[];
  stageSpecificAdvice: string;
  weatherAdjustmentNote: string;
  disclaimer: string;
}

export interface WeatherCurrent {
  city: string;
  country: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  windSpeedKmh: number;
  rainProbability: number | null;
  condition: string;
  description: string;
  pressureHpa: number;
  updatedAt: string;
}

export interface WeatherForecastItem {
  dateLabel: string;
  tempMinC: number;
  tempMaxC: number;
  humidity: number;
  windSpeedKmh: number;
  rainProbability: number;
  condition: string;
}

export interface WeatherAlert {
  level: 'advisory' | 'caution';
  title: string;
  message: string;
}

export interface WeatherResponse {
  configured: boolean;
  needsLocation?: boolean;
  message?: string;
  source?: string;
  current?: WeatherCurrent;
  forecast?: WeatherForecastItem[];
  alerts?: WeatherAlert[];
}

export interface MandiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  arrivalDate: string;
}

export interface MandiResponse {
  configured: boolean;
  message?: string;
  source?: string;
  lastUpdated?: string;
  records: MandiRecord[];
}

export interface SavedFarmingRecord {
  id: number;
  recordType: 'soil' | 'irrigation' | 'note' | 'scheme';
  title: string;
  detailsJson: string;
  language: string;
  createdAt: string;
}

export interface IntegrationStatus {
  gemini: boolean;
  weather: boolean;
  agmarknet: boolean;
  locationsSnapshotDate?: string;
  locationsStateCount?: number;
  locationsDistrictCount?: number;
}
