import { AppConfig, ShopUnit } from '../types';

/**
 * Optional non-blocking Firebase Firestore REST sync layer.
 * Safely no-ops when firebase.enabled is false or credentials are absent.
 */
export async function syncUnitsToFirebaseOptional(
  config: AppConfig,
  shops: ShopUnit[]
): Promise<{ ok: boolean; message: string }> {
  const fb = config.firebase;
  if (!fb?.enabled || !fb.projectId.trim() || !fb.apiKey.trim()) {
    return { ok: false, message: 'Firebase غير مفعل في الإعدادات (يعمل محلياً Offline بأمان).' };
  }

  const col = fb.collectionName.trim() || 'solaria_units';
  const endpoint = `https://firestore.googleapis.com/v1/projects/${fb.projectId.trim()}/databases/(default)/documents/${col}/inventory?key=${fb.apiKey.trim()}`;

  try {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          updatedAt: { stringValue: new Date().toISOString() },
          unitsJson: { stringValue: JSON.stringify(shops) },
        },
      }),
    });

    if (!res.ok) {
      return { ok: false, message: `تعذر المزامنة مع Firebase (HTTP ${res.status}).` };
    }
    return { ok: true, message: 'تم حفظ نسخة المخزون في Firebase بنجاح.' };
  } catch {
    return { ok: false, message: 'لا يوجد اتصال بالإنترنت — البيانات محفوظة محلياً.' };
  }
}
