import { CrmConfig, CrmPreset, CrmSyncLogEntry, LeadInquiry, ShopUnit, UnitStatus } from '../types';

export const CRM_PRESETS: Record<
  CrmPreset,
  {
    labelAr: string;
    descriptionAr: string;
    defaults: Partial<CrmConfig>;
  }
> = {
  crm8x: {
    labelAr: 'CRM 8x (Preset)',
    descriptionAr: 'قالب جاهز للتكامل مع CRM 8x — أدخل رابط السيرفر (Base URL) ومفتاح الـ API الخاص بشركتك.',
    defaults: {
      authHeader: 'Authorization',
      endpoints: {
        testPath: '/api/v1/ping',
        pushLeadPath: '/api/v1/leads',
        pullInventoryPath: '/api/v1/units',
        syncStatusPath: '/api/v1/units/status',
      },
      fieldMapping: {
        unitCode: 'unit_code',
        status: 'status',
        pricePerSqm: 'price_per_meter',
        leadName: 'customer_name',
        leadPhone: 'mobile',
        leadEmail: 'email',
        leadUnitCode: 'unit_code',
        leadNotes: 'notes',
      },
    },
  },
  generic: {
    labelAr: 'Generic REST API',
    descriptionAr: 'موصل REST عام لأي نظام عقاري أو ERP يعتمد على JSON.',
    defaults: {
      authHeader: 'X-API-Key',
      endpoints: {
        testPath: '/health',
        pushLeadPath: '/leads',
        pullInventoryPath: '/units',
        syncStatusPath: '/units/status',
      },
    },
  },
  webhook: {
    labelAr: 'Webhook Connector (Zapier / Make / n8n)',
    descriptionAr: 'إرسال طلبات الحجز والعملاء مباشرة إلى Webhook URL عند تسجيل أي طلب.',
    defaults: {
      authHeader: 'X-Webhook-Secret',
      endpoints: {
        testPath: '',
        pushLeadPath: '',
        pullInventoryPath: '',
        syncStatusPath: '',
      },
      directions: {
        pushLeadsOut: true,
        pullInventoryIn: false,
        syncUnitStatus: false,
      },
    },
  },
};

function buildHeaders(cfg: CrmConfig): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  try {
    const custom = JSON.parse(cfg.headersJson || '{}');
    if (custom && typeof custom === 'object') {
      Object.entries(custom).forEach(([k, v]) => {
        headers[k] = String(v);
      });
    }
  } catch {
    // ignore invalid custom header json
  }
  if (cfg.apiKey.trim()) {
    const headerName = cfg.authHeader.trim() || 'Authorization';
    headers[headerName] =
      headerName.toLowerCase() === 'authorization' && !cfg.apiKey.startsWith('Bearer ')
        ? `Bearer ${cfg.apiKey.trim()}`
        : cfg.apiKey.trim();
  }
  return headers;
}

function joinUrl(base: string, path: string): string {
  const b = base.trim().replace(/\/+$/, '');
  const p = path.trim();
  if (!p) return b;
  return `${b}${p.startsWith('/') ? p : `/${p}`}`;
}

function formatFetchError(err: unknown): string {
  if (err instanceof TypeError) {
    return 'تعذر الاتصال بالسيرفر (تحقق من صحة الرابط أو إعدادات CORS في سيرفر الـ CRM للسماح بطلبات المتصفح).';
  }
  return err instanceof Error ? err.message : 'خطأ غير متوقع أثناء الاتصال.';
}

export async function testCrmConnection(cfg: CrmConfig): Promise<CrmSyncLogEntry> {
  const timestamp = new Date().toISOString();
  if (!cfg.baseUrl.trim()) {
    return {
      id: `${Date.now()}`,
      timestamp,
      direction: 'TEST',
      status: 'ERROR',
      message: 'يرجى إدخال Base URL أولاً.',
    };
  }

  const targetUrl = joinUrl(cfg.baseUrl, cfg.endpoints.testPath);
  try {
    const res = await fetch(targetUrl, {
      method: 'GET',
      headers: buildHeaders(cfg),
    });

    if (!res.ok) {
      return {
        id: `${Date.now()}`,
        timestamp,
        direction: 'TEST',
        status: 'ERROR',
        message: `فشل الاتصال (HTTP ${res.status})`,
        details: res.status === 401 || res.status === 403 ? 'تأكد من صحة الـ API Key / Token.' : res.statusText,
      };
    }

    return {
      id: `${Date.now()}`,
      timestamp,
      direction: 'TEST',
      status: 'SUCCESS',
      message: `تم الاتصال بنجاح (${res.status} OK)`,
      details: targetUrl,
    };
  } catch (err) {
    return {
      id: `${Date.now()}`,
      timestamp,
      direction: 'TEST',
      status: 'ERROR',
      message: 'فشل اختبار الاتصال',
      details: formatFetchError(err),
    };
  }
}

export async function syncWithCrm(
  cfg: CrmConfig,
  shops: ShopUnit[],
  leads: LeadInquiry[]
): Promise<{
  updatedShops: ShopUnit[];
  updatedLeads: LeadInquiry[];
  logs: CrmSyncLogEntry[];
}> {
  const logs: CrmSyncLogEntry[] = [];
  let updatedShops = shops;
  let updatedLeads = leads;

  if (!cfg.enabled || !cfg.baseUrl.trim()) {
    logs.push({
      id: `${Date.now()}-skip`,
      timestamp: new Date().toISOString(),
      direction: 'TEST',
      status: 'ERROR',
      message: 'التكامل غير مفعل أو Base URL غير محدد.',
    });
    return { updatedShops, updatedLeads, logs };
  }

  const headers = buildHeaders(cfg);

  // 1. Push unsynced leads out
  if (cfg.directions.pushLeadsOut) {
    const unsynced = leads.filter((l) => !l.syncedToCrm);
    if (unsynced.length > 0) {
      const url = joinUrl(cfg.baseUrl, cfg.endpoints.pushLeadPath);
      try {
        let pushedCount = 0;
        for (const lead of unsynced) {
          const payload: Record<string, unknown> = {
            [cfg.fieldMapping.leadName]: lead.clientName,
            [cfg.fieldMapping.leadPhone]: lead.phone,
            [cfg.fieldMapping.leadEmail]: lead.email,
            [cfg.fieldMapping.leadUnitCode]: lead.shopCode,
            [cfg.fieldMapping.leadNotes]: `${lead.activityType ? `[${lead.activityType}] ` : ''}${lead.notes}`,
          };
          const res = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
          pushedCount++;
        }
        updatedLeads = leads.map((l) => ({ ...l, syncedToCrm: true }));
        logs.push({
          id: `${Date.now()}-out`,
          timestamp: new Date().toISOString(),
          direction: 'OUT',
          status: 'SUCCESS',
          message: `تم إرسال ${pushedCount} طلب/عميل إلى الـ CRM.`,
        });
      } catch (err) {
        logs.push({
          id: `${Date.now()}-out-err`,
          timestamp: new Date().toISOString(),
          direction: 'OUT',
          status: 'ERROR',
          message: 'فشل إرسال العملاء إلى الـ CRM',
          details: formatFetchError(err),
        });
      }
    }
  }

  // 2. Pull inventory / status updates in
  if (cfg.directions.pullInventoryIn || cfg.directions.syncUnitStatus) {
    const url = joinUrl(cfg.baseUrl, cfg.endpoints.pullInventoryPath);
    if (cfg.endpoints.pullInventoryPath.trim()) {
      try {
        const res = await fetch(url, { method: 'GET', headers });
        if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
        const json = await res.json();
        const records: Record<string, unknown>[] = Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
            ? json.data
            : Array.isArray(json?.units)
              ? json.units
              : [];

        let updatedCount = 0;
        const incomingByCode = new Map<string, Record<string, unknown>>();
        records.forEach((rec) => {
          const codeVal = String(rec[cfg.fieldMapping.unitCode] ?? '').trim().toUpperCase();
          if (codeVal) incomingByCode.set(codeVal, rec);
        });

        updatedShops = shops.map((unit) => {
          const match = incomingByCode.get(unit.code.toUpperCase());
          if (!match) return unit;

          const rawStatus = String(match[cfg.fieldMapping.status] ?? '').toLowerCase();
          let nextStatus: UnitStatus = unit.status;
          if (rawStatus.includes('avail') || rawStatus.includes('متاح')) nextStatus = 'available';
          else if (rawStatus.includes('reserv') || rawStatus.includes('hold') || rawStatus.includes('محجوز')) nextStatus = 'reserved';
          else if (rawStatus.includes('sold') || rawStatus.includes('مباع')) nextStatus = 'sold';

          const rawPrice = Number(match[cfg.fieldMapping.pricePerSqm]);
          const nextPrice = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : unit.pricePerSqm;

          if (nextStatus !== unit.status || nextPrice !== unit.pricePerSqm) updatedCount++;
          return { ...unit, status: nextStatus, pricePerSqm: nextPrice };
        });

        logs.push({
          id: `${Date.now()}-in`,
          timestamp: new Date().toISOString(),
          direction: 'IN',
          status: 'SUCCESS',
          message: `تم سحب بيانات ${records.length} سجل وتحديث ${updatedCount} وحدة.`,
        });
      } catch (err) {
        logs.push({
          id: `${Date.now()}-in-err`,
          timestamp: new Date().toISOString(),
          direction: 'IN',
          status: 'ERROR',
          message: 'فشل سحب تحديثات الوحدات من الـ CRM',
          details: formatFetchError(err),
        });
      }
    }
  }

  return { updatedShops, updatedLeads, logs };
}
