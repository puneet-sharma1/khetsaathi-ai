import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const profiles = pgTable(
  'profiles',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull().default(''),
    phone: text('phone').notNull().default(''),
    preferredLanguage: text('preferred_language').notNull().default('en'),
    state: text('state').notNull().default(''),
    district: text('district').notNull().default(''),
    village: text('village').notNull().default(''),
    notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('profiles_uid_idx').on(table.uid)],
);

export const farms = pgTable(
  'farms',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    farmName: text('farm_name').notNull().default('My Farm'),
    state: text('state').notNull().default(''),
    district: text('district').notNull().default(''),
    landAreaAcres: text('land_area_acres').notNull().default(''),
    soilType: text('soil_type').notNull().default('Loamy'),
    irrigationMethod: text('irrigation_method').notNull().default('Drip Irrigation'),
    waterAvailability: text('water_availability').notNull().default('Moderate'),
    primaryCrops: text('primary_crops').notNull().default(''),
    farmingPreference: text('farming_preference').notNull().default('Balanced'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('farms_profile_idx').on(table.profileId)],
);

export const conversations = pgTable(
  'conversations',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    language: text('language').notNull().default('en'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('conversations_profile_idx').on(table.profileId)],
);

export const messages = pgTable(
  'messages',
  {
    id: serial('id').primaryKey(),
    conversationId: integer('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    role: text('role').notNull(), // 'user' | 'assistant'
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('messages_conversation_idx').on(table.conversationId),
    index('messages_profile_idx').on(table.profileId),
  ],
);

export const cropRecommendations = pgTable(
  'crop_recommendations',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    inputsJson: text('inputs_json').notNull(),
    resultsJson: text('results_json').notNull(),
    language: text('language').notNull().default('en'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('crop_recs_profile_idx').on(table.profileId)],
);

export const diseaseAnalyses = pgTable(
  'disease_analyses',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    fileName: text('file_name').notNull().default('leaf-image'),
    mimeType: text('mime_type').notNull().default('image/jpeg'),
    analysisJson: text('analysis_json').notNull(),
    language: text('language').notNull().default('en'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('disease_analyses_profile_idx').on(table.profileId)],
);

export const savedFarmingRecords = pgTable(
  'saved_farming_records',
  {
    id: serial('id').primaryKey(),
    profileId: integer('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    recordType: text('record_type').notNull(), // 'soil' | 'irrigation' | 'note' | 'scheme'
    title: text('title').notNull(),
    detailsJson: text('details_json').notNull(),
    language: text('language').notNull().default('en'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('saved_records_profile_idx').on(table.profileId)],
);
