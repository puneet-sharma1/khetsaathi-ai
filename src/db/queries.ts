import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  conversations,
  cropRecommendations,
  diseaseAnalyses,
  farms,
  messages,
  profiles,
  savedFarmingRecords,
} from './schema.ts';

function dbError(label: string, error: unknown): Error {
  console.error(`Database ${label} failed:`, error);
  return new Error('Database request failed. Please try again later.', { cause: error });
}

export async function getOrCreateProfile(uid: string, email: string, fullName?: string) {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (existing.length > 0) {
      return existing[0];
    }
    const inserted = await db
      .insert(profiles)
      .values({
        uid,
        email,
        fullName: fullName || email.split('@')[0] || 'Farmer',
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw dbError('profile upsert', error);
  }
}

export async function updateProfileByUid(
  uid: string,
  email: string,
  data: {
    fullName?: string;
    phone?: string;
    preferredLanguage?: string;
    state?: string;
    district?: string;
    village?: string;
    notificationsEnabled?: boolean;
  },
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const updated = await db
      .update(profiles)
      .set({
        fullName: data.fullName ?? profile.fullName,
        phone: data.phone ?? profile.phone,
        preferredLanguage: data.preferredLanguage ?? profile.preferredLanguage,
        state: data.state ?? profile.state,
        district: data.district ?? profile.district,
        village: data.village ?? profile.village,
        notificationsEnabled:
          typeof data.notificationsEnabled === 'boolean'
            ? data.notificationsEnabled
            : profile.notificationsEnabled,
        updatedAt: new Date(),
      })
      .where(eq(profiles.id, profile.id))
      .returning();
    return updated[0];
  } catch (error) {
    throw dbError('profile update', error);
  }
}

export async function getFarmByUid(uid: string, email: string) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const rows = await db
      .select()
      .from(farms)
      .where(eq(farms.profileId, profile.id))
      .orderBy(desc(farms.updatedAt))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    throw dbError('farm fetch', error);
  }
}

export async function upsertFarmByUid(
  uid: string,
  email: string,
  data: {
    farmName: string;
    state: string;
    district: string;
    landAreaAcres: string;
    soilType: string;
    irrigationMethod: string;
    waterAvailability: string;
    primaryCrops: string;
    farmingPreference: string;
  },
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const existing = await db
      .select()
      .from(farms)
      .where(eq(farms.profileId, profile.id))
      .limit(1);

    if (existing.length > 0) {
      const updated = await db
        .update(farms)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(farms.id, existing[0].id), eq(farms.profileId, profile.id)))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(farms)
      .values({ ...data, profileId: profile.id })
      .returning();
    return inserted[0];
  } catch (error) {
    throw dbError('farm upsert', error);
  }
}

export async function listConversationsByUid(uid: string, email: string) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    return await db
      .select()
      .from(conversations)
      .where(eq(conversations.profileId, profile.id))
      .orderBy(desc(conversations.updatedAt))
      .limit(30);
  } catch (error) {
    throw dbError('conversations list', error);
  }
}

export async function getConversationMessages(uid: string, email: string, conversationId: number) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const conv = await db
      .select()
      .from(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.profileId, profile.id)))
      .limit(1);
    if (conv.length === 0) return null;

    const msgs = await db
      .select()
      .from(messages)
      .where(
        and(eq(messages.conversationId, conversationId), eq(messages.profileId, profile.id)),
      )
      .orderBy(messages.createdAt);
    return { conversation: conv[0], messages: msgs };
  } catch (error) {
    throw dbError('conversation messages', error);
  }
}

export async function saveChatExchange(
  uid: string,
  email: string,
  params: {
    conversationId?: number;
    title: string;
    language: string;
    userText: string;
    assistantText: string;
  },
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    let activeConversationId = params.conversationId;

    if (activeConversationId) {
      const check = await db
        .select()
        .from(conversations)
        .where(
          and(
            eq(conversations.id, activeConversationId),
            eq(conversations.profileId, profile.id),
          ),
        )
        .limit(1);
      if (check.length === 0) {
        activeConversationId = undefined;
      }
    }

    if (!activeConversationId) {
      const created = await db
        .insert(conversations)
        .values({
          profileId: profile.id,
          title: params.title.slice(0, 80),
          language: params.language,
        })
        .returning();
      activeConversationId = created[0].id;
    } else {
      await db
        .update(conversations)
        .set({ updatedAt: new Date() })
        .where(
          and(
            eq(conversations.id, activeConversationId),
            eq(conversations.profileId, profile.id),
          ),
        );
    }

    await db.insert(messages).values([
      {
        conversationId: activeConversationId,
        profileId: profile.id,
        role: 'user',
        content: params.userText,
      },
      {
        conversationId: activeConversationId,
        profileId: profile.id,
        role: 'assistant',
        content: params.assistantText,
      },
    ]);

    return activeConversationId;
  } catch (error) {
    throw dbError('chat exchange save', error);
  }
}

export async function deleteConversationByUid(uid: string, email: string, conversationId: number) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    await db
      .delete(conversations)
      .where(and(eq(conversations.id, conversationId), eq(conversations.profileId, profile.id)));
  } catch (error) {
    throw dbError('conversation delete', error);
  }
}

export async function saveCropRecommendation(
  uid: string,
  email: string,
  inputs: unknown,
  results: unknown,
  language: string,
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(cropRecommendations)
      .values({
        profileId: profile.id,
        inputsJson: JSON.stringify(inputs),
        resultsJson: JSON.stringify(results),
        language,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw dbError('crop recommendation save', error);
  }
}

export async function listCropRecommendations(uid: string, email: string) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    return await db
      .select()
      .from(cropRecommendations)
      .where(eq(cropRecommendations.profileId, profile.id))
      .orderBy(desc(cropRecommendations.createdAt))
      .limit(20);
  } catch (error) {
    throw dbError('crop recommendation list', error);
  }
}

export async function saveDiseaseAnalysis(
  uid: string,
  email: string,
  fileName: string,
  mimeType: string,
  analysis: unknown,
  language: string,
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(diseaseAnalyses)
      .values({
        profileId: profile.id,
        fileName: fileName.slice(0, 120),
        mimeType,
        analysisJson: JSON.stringify(analysis),
        language,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw dbError('disease analysis save', error);
  }
}

export async function listDiseaseAnalyses(uid: string, email: string) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    return await db
      .select()
      .from(diseaseAnalyses)
      .where(eq(diseaseAnalyses.profileId, profile.id))
      .orderBy(desc(diseaseAnalyses.createdAt))
      .limit(20);
  } catch (error) {
    throw dbError('disease analysis list', error);
  }
}

export async function saveFarmingRecord(
  uid: string,
  email: string,
  recordType: string,
  title: string,
  details: unknown,
  language: string,
) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(savedFarmingRecords)
      .values({
        profileId: profile.id,
        recordType,
        title: title.slice(0, 140),
        detailsJson: JSON.stringify(details),
        language,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    throw dbError('farming record save', error);
  }
}

export async function listFarmingRecords(uid: string, email: string, recordType?: string) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    const condition = recordType
      ? and(
          eq(savedFarmingRecords.profileId, profile.id),
          eq(savedFarmingRecords.recordType, recordType),
        )
      : eq(savedFarmingRecords.profileId, profile.id);

    return await db
      .select()
      .from(savedFarmingRecords)
      .where(condition)
      .orderBy(desc(savedFarmingRecords.createdAt))
      .limit(30);
  } catch (error) {
    throw dbError('farming record list', error);
  }
}

export async function deleteFarmingRecord(uid: string, email: string, id: number) {
  try {
    const profile = await getOrCreateProfile(uid, email);
    await db
      .delete(savedFarmingRecords)
      .where(and(eq(savedFarmingRecords.id, id), eq(savedFarmingRecords.profileId, profile.id)));
  } catch (error) {
    throw dbError('farming record delete', error);
  }
}
