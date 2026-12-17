// src/lib/db/catalogs.ts
import 'server-only';
import { unstable_cache } from 'next/cache';
import { COLLECTIONS, getDb } from '@/lib/firebaseAdmin';
import type {
  ActivityLogDoc,
  CourseCatalogDoc,
  CoursePlan,
  SettingsCatalogDoc,
  SummaryStatsDoc,
  SurveyDoc,
} from '@/types/firestore';
import type { Rol } from '@/types/crm';

export const CATALOG_CACHE_TAG = 'firestore-catalogs';

const getCachedCoursesCatalog = unstable_cache(
  async (): Promise<CourseCatalogDoc | null> => {
    const snap = await getDb().collection(COLLECTIONS.catalogs).doc('courses').get();
    return snap.exists ? (snap.data() as CourseCatalogDoc) : null;
  },
  ['firestore-catalog-courses'],
  { revalidate: 1800, tags: [CATALOG_CACHE_TAG] }
);

const getCachedSettingsCatalog = unstable_cache(
  async (): Promise<SettingsCatalogDoc> => {
    const snap = await getDb().collection(COLLECTIONS.catalogs).doc('settings').get();
    if (!snap.exists) {
      return { inactivityThresholdDays: 3, raw: {}, updatedAt: '' };
    }
    return snap.data() as SettingsCatalogDoc;
  },
  ['firestore-catalog-settings'],
  { revalidate: 1800, tags: [CATALOG_CACHE_TAG] }
);

export async function getPlansByCourseFromDb(course: string): Promise<CoursePlan[]> {
  const key = course.trim().toLowerCase();
  if (!key) return [];
  const catalog = await getCachedCoursesCatalog();
  if (!catalog?.courses) return [];
  return catalog.courses[key]?.plans ?? [];
}

export async function getSettingsFromDb(): Promise<SettingsCatalogDoc> {
  return getCachedSettingsCatalog();
}

export async function appendActivityLog(entry: Omit<ActivityLogDoc, 'id' | 'createdAt'>): Promise<void> {
  const db = getDb();
  const ref = db.collection(COLLECTIONS.activityLogs).doc();
  const doc: ActivityLogDoc = {
    id: ref.id,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  await ref.set(doc);
}

export async function getActivityLogsFromDb(
  email: string,
  role: Rol,
  limitCount = 30
): Promise<ActivityLogDoc[]> {
  const col = getDb().collection(COLLECTIONS.activityLogs);

  if (role === 'Administrador') {
    const snap = await col.orderBy('createdAt', 'desc').limit(limitCount).get();
    return snap.docs.map((d) => d.data() as ActivityLogDoc);
  }

  let snap: FirebaseFirestore.QuerySnapshot;
  if (role === 'Gerente_Ventas') {
    snap = await col.where('area', '==', 'Ventas').limit(200).get();
  } else if (role === 'Coordinador_Academico') {
    snap = await col.where('area', '==', 'Academico').limit(200).get();
  } else {
    snap = await col.where('userEmail', '==', email.trim().toLowerCase()).limit(200).get();
  }

  return snap.docs
    .map((d) => d.data() as ActivityLogDoc)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, limitCount);
}

export async function getSurveysFromDb(limitCount = 200): Promise<SurveyDoc[]> {
  const snap = await getDb()
    .collection(COLLECTIONS.surveys)
    .orderBy('date', 'desc')
    .limit(limitCount)
    .get();
  return snap.docs.map((d) => d.data() as SurveyDoc);
}

export async function getSummaryStatsFromDb(): Promise<SummaryStatsDoc | null> {
  const snap = await getDb().collection(COLLECTIONS.stats).doc('summary').get();
  return snap.exists ? (snap.data() as SummaryStatsDoc) : null;
}
