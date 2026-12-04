import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { z } from 'zod';
import {
  analyzeBazhai,
  analyzeOffice,
  analyzePhoneAdvisor,
  analyzePlates,
  analyzeWardrobe,
  analyzeWealthWenchang,
  analyzeZeri,
  calculatePersonalProfile,
  evaluateWardrobeItem,
  FIVE_ELEMENTS_DETAIL,
  getGlossaryById,
  GLOSSARY_ENTRIES,
  MOUNTAINS_24,
  searchGlossary,
  ZERI_EVENT_CONFIGS,
} from '@fengshui/shared';
import { initDataStore } from './db.js';

dotenv.config();

const PersonSchema = z.object({
  name: z.string().max(80).optional(),
  gender: z.enum(['male', 'female']),
  birthDate: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/),
  birthHour: z.number().int().min(0).max(23),
  birthMinute: z.number().int().min(0).max(59).optional(),
});

const Direction8Schema = z.enum(['正北', '東北', '正東', '東南', '正南', '西南', '正西', '西北']);

async function bootstrap() {
  const store = await initDataStore();
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'fengShuiMaster',
      dbMode: store.mode,
      timestamp: new Date().toISOString(),
    });
  });

  // ====== 基礎靜態資料 ======
  app.get('/api/meta', (_req, res) => {
    res.json({
      mountains24: MOUNTAINS_24,
      zeriEvents: Object.entries(ZERI_EVENT_CONFIGS).map(([key, val]) => ({
        id: key,
        label: val.label,
      })),
      fiveElements: FIVE_ELEMENTS_DETAIL,
      glossaryCount: GLOSSARY_ENTRIES.length,
    });
  });

  // ====== 1. 個人命盤（八字 + 東西四命 + 喜用神） ======
  app.post('/api/engine/profile', (req, res) => {
    const parsed = PersonSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '生辰資料格式不正確', details: parsed.error.flatten() });
    }
    try {
      const result = calculatePersonalProfile(parsed.data);
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 2. 紅書擇日 ======
  app.post('/api/engine/zeri', (req, res) => {
    const schema = z.object({
      person: PersonSchema,
      eventType: z.enum([
        'kaigong',
        'ruzai',
        'dongtu',
        'qianyue',
        'anchuang',
        'jiaqu',
        'anshen',
        'chuxing',
        'qifu',
      ]),
      startDate: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/),
      endDate: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/),
      siteMountain: z.string().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '擇日參數格式錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzeZeri(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 3. 八宅明鏡與二十四山 ======
  app.post('/api/engine/bazhai', (req, res) => {
    const schema = z.object({
      degree: z.number().optional(),
      mountain: z.string().optional(),
      inputMode: z.enum(['sitting', 'facing']).default('sitting'),
      doorDirection: Direction8Schema.optional(),
      person: PersonSchema.optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '八宅方位參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzeBazhai(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 4. 游年星訣選號（車牌 / 手機門號） ======
  app.post('/api/engine/plate', (req, res) => {
    const schema = z.object({
      person: PersonSchema,
      mode: z.enum(['range', 'candidates']),
      purpose: z.enum(['car', 'phone', 'general']).default('car'),
      prefix: z.string().max(12).optional(),
      rangeStart: z.number().int().min(0).max(999999).optional(),
      rangeEnd: z.number().int().min(0).max(999999).optional(),
      digitLength: z.union([z.literal(3), z.literal(4), z.literal(6)]).optional(),
      candidates: z.array(z.string()).max(500).optional(),
      limit: z.number().int().min(1).max(100).optional(),
      phoneGoal: z.enum(['balanced', 'wealth', 'career', 'romance', 'study']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '選號參數格式錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzePlates(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 4.5 通訊行實戰：手機品牌、顏色、保護殼通關與門號關鍵字推薦 ======
  app.post('/api/engine/phone-advisor', (req, res) => {
    const schema = z.object({
      person: PersonSchema,
      goal: z.enum(['balanced', 'wealth', 'career', 'romance', 'study']).optional(),
      inStockBodyColorElement: z.enum(['木', '火', '土', '金', '水']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '手機購機推薦參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzePhoneAdvisor(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 5. 台灣多門派財位與文昌位 ======
  app.post('/api/engine/wealth-wenchang', (req, res) => {
    const schema = z.object({
      sittingMountain: z.string().min(1),
      doorDirection: Direction8Schema,
      doorPosition: z.enum(['left', 'center', 'right']).optional(),
      year: z.number().int().min(1950).max(2099),
      person: PersonSchema.optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '財位文昌參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzeWealthWenchang(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 6. 辦公空間與辦公桌佈局 ======
  app.post('/api/engine/office', (req, res) => {
    const schema = z.object({
      roomSittingMountain: z.string().min(1),
      doorDirection: Direction8Schema,
      windowDirection: Direction8Schema.optional(),
      person: PersonSchema,
      roleType: z.enum(['executive', 'creative', 'sales', 'tech', 'general']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '辦公空間參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzeOffice(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 6.5 五行穿搭、品牌 Logo 與開運飾品 ======
  app.post('/api/engine/wardrobe', (req, res) => {
    const schema = z.object({
      person: PersonSchema,
      date: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/).optional(),
      occasion: z
        .enum(['daily', 'business', 'wealth', 'romance', 'study', 'protection', 'wellness'])
        .optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '穿搭飾品參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(analyzeWardrobe(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  app.post('/api/engine/wardrobe/evaluate', (req, res) => {
    const schema = z.object({
      person: PersonSchema,
      itemCategory: z.enum(['clothing', 'bracelet_watch', 'charm_pendant', 'ornament']),
      itemName: z.string().max(80).optional(),
      colorElement: z.enum(['木', '火', '土', '金', '水']),
      shapeStyle: z.enum([
        'round_arc',
        'long_vertical',
        'pointed_triangle',
        'square_block',
        'wave_fluid',
        'irregular_hollow',
      ]),
      materialStyle: z.enum([
        'cotton_linen',
        'wood_agarwood',
        'silk_velvet',
        'leather',
        'wool_knit',
        'jade_ceramic',
        'precious_metal',
        'crystal_clear',
        'crystal_colored',
        'obsidian_water',
      ]),
      animalZodiac: z.string().max(10).optional(),
      motifType: z
        .enum([
          'none',
          'plant_flower',
          'geometric',
          'mountain_star',
          'gourd_peace',
          'pixiu_dragon',
          'cross_skull',
          'animal',
        ])
        .optional(),
      brandId: z.string().max(50).optional(),
      occasion: z
        .enum(['daily', 'business', 'wealth', 'romance', 'study', 'protection', 'wellness'])
        .optional(),
      date: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '單品診斷參數錯誤', details: parsed.error.flatten() });
    }
    try {
      return res.json(evaluateWardrobeItem(parsed.data));
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ====== 7. 命理風水百科 ======
  app.get('/api/encyclopedia', (req, res) => {
    const q = String(req.query.q ?? '');
    const category = req.query.category ? String(req.query.category) : undefined;
    res.json({
      entries: searchGlossary(q, category),
      fiveElements: FIVE_ELEMENTS_DETAIL,
    });
  });

  app.get('/api/encyclopedia/:id', (req, res) => {
    const entry = getGlossaryById(req.params.id);
    if (!entry) return res.status(404).json({ error: '找不到此詞條' });
    return res.json(entry);
  });

  // ====== 8. 命盤檔案 CRUD (MariaDB) ======
  app.get('/api/profiles', async (_req, res) => {
    const profiles = await store.listProfiles();
    res.json({ profiles, dbMode: store.mode });
  });

  app.post('/api/profiles', async (req, res) => {
    const schema = z.object({
      name: z.string().min(1).max(80),
      gender: z.enum(['male', 'female']),
      birthDate: z.string().regex(/^\d{4}-\d{1,2}-\d{1,2}$/),
      birthHour: z.number().int().min(0).max(23),
      birthMinute: z.number().int().min(0).max(59).default(0),
      note: z.string().max(255).default(''),
      isDefault: z.boolean().default(false),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '檔案資料不正確', details: parsed.error.flatten() });
    }
    const created = await store.createProfile(parsed.data);
    return res.status(201).json(created);
  });

  app.delete('/api/profiles/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: '無效 ID' });
    const ok = await store.deleteProfile(id);
    return res.json({ deleted: ok });
  });

  // ====== 9. 收藏紀錄 CRUD (MariaDB) ======
  app.get('/api/records', async (req, res) => {
    const module = req.query.module ? String(req.query.module) : undefined;
    const records = await store.listRecords(module);
    res.json({ records, dbMode: store.mode });
  });

  app.post('/api/records', async (req, res) => {
    const schema = z.object({
      module: z.enum(['zeri', 'bazhai', 'plate', 'wealth', 'office', 'wardrobe']),
      title: z.string().min(1).max(160),
      summary: z.string().min(1).max(2000),
      payload: z.unknown(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: '紀錄格式錯誤', details: parsed.error.flatten() });
    }
    const created = await store.createRecord({
      module: parsed.data.module,
      title: parsed.data.title,
      summary: parsed.data.summary,
      payload: parsed.data.payload ?? {},
    });
    return res.status(201).json(created);
  });

  app.delete('/api/records/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: '無效 ID' });
    const ok = await store.deleteRecord(id);
    return res.json({ deleted: ok });
  });

  // ====== 靜態前端打包檔案 (支援 /fsm/ 子路徑與根路徑存取) ======
  const clientDist = path.resolve(process.cwd(), '../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use('/fsm', express.static(clientDist));
    app.get('/fsm/*', (req, res, next) => {
      if (req.path.startsWith('/fsm/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });

    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3100);
  app.listen(port, '0.0.0.0', () => {
    console.log(`[fengShuiMaster API] 服務已啟動：http://localhost:${port} (儲存模式：${store.mode})`);
  });
}

bootstrap().catch((err) => {
  console.error('伺服器啟動失敗:', err);
  process.exit(1);
});
