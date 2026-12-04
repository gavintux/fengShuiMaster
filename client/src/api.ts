import type {
  BazhaiAnalysisResult,
  BazhaiRequest,
  FiveElementDetail,
  GlossaryEntry,
  OfficeAnalysisResult,
  OfficeRequest,
  PersonalProfile,
  PersonInput,
  PhoneAdvisorRequest,
  PhoneAdvisorResult,
  PlateAnalysisResult,
  PlateRequest,
  WardrobeAnalysisResult,
  WardrobeItemCheckRequest,
  WardrobeItemCheckResult,
  WardrobeRequest,
  WealthWenchangRequest,
  WealthWenchangResult,
  ZeriAnalysisResult,
  ZeriRequest,
} from '@fengshui/shared';

export interface SavedProfile {
  id: number;
  name: string;
  gender: 'male' | 'female';
  birthDate: string;
  birthHour: number;
  birthMinute: number;
  note: string;
  isDefault: boolean;
  createdAt: string;
}

export interface SavedRecord {
  id: number;
  module: 'zeri' | 'bazhai' | 'plate' | 'wealth' | 'office' | 'wardrobe';
  title: string;
  summary: string;
  payload: unknown;
  createdAt: string;
}

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
const API_BASE = `${BASE_PREFIX}/api`;

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const fullUrl = url.startsWith('/api') ? `${API_BASE}${url.slice(4)}` : url;
  const res = await fetch(fullUrl, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `請求失敗 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => requestJson<{ ok: boolean; dbMode: string }>('/api/health'),
  computeProfile: (person: PersonInput) =>
    requestJson<PersonalProfile>('/api/engine/profile', {
      method: 'POST',
      body: JSON.stringify(person),
    }),
  analyzeZeri: (req: ZeriRequest) =>
    requestJson<ZeriAnalysisResult>('/api/engine/zeri', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzeBazhai: (req: BazhaiRequest) =>
    requestJson<BazhaiAnalysisResult>('/api/engine/bazhai', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzePlates: (req: PlateRequest) =>
    requestJson<PlateAnalysisResult>('/api/engine/plate', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzePhoneAdvisor: (req: PhoneAdvisorRequest) =>
    requestJson<PhoneAdvisorResult>('/api/engine/phone-advisor', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzeWealthWenchang: (req: WealthWenchangRequest) =>
    requestJson<WealthWenchangResult>('/api/engine/wealth-wenchang', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzeOffice: (req: OfficeRequest) =>
    requestJson<OfficeAnalysisResult>('/api/engine/office', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  analyzeWardrobe: (req: WardrobeRequest) =>
    requestJson<WardrobeAnalysisResult>('/api/engine/wardrobe', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  evaluateWardrobeItem: (req: WardrobeItemCheckRequest) =>
    requestJson<WardrobeItemCheckResult>('/api/engine/wardrobe/evaluate', {
      method: 'POST',
      body: JSON.stringify(req),
    }),
  searchEncyclopedia: (q = '', category = '') => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    return requestJson<{ entries: GlossaryEntry[]; fiveElements: FiveElementDetail[] }>(
      `/api/encyclopedia?${params.toString()}`,
    );
  },
  listProfiles: () => requestJson<{ profiles: SavedProfile[]; dbMode: string }>('/api/profiles'),
  createProfile: (input: Omit<SavedProfile, 'id' | 'createdAt'>) =>
    requestJson<SavedProfile>('/api/profiles', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deleteProfile: (id: number) =>
    requestJson<{ deleted: boolean }>(`/api/profiles/${id}`, { method: 'DELETE' }),
  listRecords: (module?: string) =>
    requestJson<{ records: SavedRecord[]; dbMode: string }>(
      module ? `/api/records?module=${module}` : '/api/records',
    ),
  createRecord: (input: Omit<SavedRecord, 'id' | 'createdAt'>) =>
    requestJson<SavedRecord>('/api/records', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  deleteRecord: (id: number) =>
    requestJson<{ deleted: boolean }>(`/api/records/${id}`, { method: 'DELETE' }),
};
