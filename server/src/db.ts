import fs from 'node:fs';
import path from 'node:path';
import mysql from 'mysql2/promise';

export interface StoredProfile {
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

export interface StoredRecord {
  id: number;
  module: 'zeri' | 'bazhai' | 'plate' | 'wealth' | 'office' | 'wardrobe';
  title: string;
  summary: string;
  payload: unknown;
  createdAt: string;
}

interface JsonStoreData {
  nextProfileId: number;
  nextRecordId: number;
  profiles: StoredProfile[];
  records: StoredRecord[];
}

export interface DataStore {
  mode: 'mariadb' | 'json-local';
  listProfiles(): Promise<StoredProfile[]>;
  createProfile(input: Omit<StoredProfile, 'id' | 'createdAt'>): Promise<StoredProfile>;
  deleteProfile(id: number): Promise<boolean>;
  listRecords(module?: string): Promise<StoredRecord[]>;
  createRecord(input: Omit<StoredRecord, 'id' | 'createdAt'>): Promise<StoredRecord>;
  deleteRecord(id: number): Promise<boolean>;
}

const DEFAULT_SEED_PROFILE: Omit<StoredProfile, 'id' | 'createdAt'> = {
  name: '範例命主（可修改）',
  gender: 'male',
  birthDate: '1984-05-18',
  birthHour: 9,
  birthMinute: 30,
  note: '預設範例生辰，請於上方修改為您自己的國曆生辰',
  isDefault: true,
};

function createJsonLocalStore(): DataStore {
  const dataDir = path.resolve(process.cwd(), 'data');
  const filePath = path.join(dataDir, 'store.json');

  const load = (): JsonStoreData => {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(dataDir, { recursive: true });
      const initial: JsonStoreData = {
        nextProfileId: 2,
        nextRecordId: 1,
        profiles: [
          {
            id: 1,
            ...DEFAULT_SEED_PROFILE,
            createdAt: new Date().toISOString(),
          },
        ],
        records: [],
      };
      fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as JsonStoreData;
  };

  const save = (data: JsonStoreData) => {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  };

  return {
    mode: 'json-local',
    async listProfiles() {
      return load().profiles;
    },
    async createProfile(input) {
      const data = load();
      if (input.isDefault) {
        data.profiles.forEach((p) => {
          p.isDefault = false;
        });
      }
      const created: StoredProfile = {
        ...input,
        id: data.nextProfileId++,
        createdAt: new Date().toISOString(),
      };
      data.profiles.unshift(created);
      save(data);
      return created;
    },
    async deleteProfile(id) {
      const data = load();
      const before = data.profiles.length;
      data.profiles = data.profiles.filter((p) => p.id !== id);
      save(data);
      return data.profiles.length < before;
    },
    async listRecords(module) {
      const recs = load().records;
      return module ? recs.filter((r) => r.module === module) : recs;
    },
    async createRecord(input) {
      const data = load();
      const created: StoredRecord = {
        ...input,
        id: data.nextRecordId++,
        createdAt: new Date().toISOString(),
      };
      data.records.unshift(created);
      if (data.records.length > 200) data.records = data.records.slice(0, 200);
      save(data);
      return created;
    },
    async deleteRecord(id) {
      const data = load();
      const before = data.records.length;
      data.records = data.records.filter((r) => r.id !== id);
      save(data);
      return data.records.length < before;
    },
  };
}

export async function initDataStore(): Promise<DataStore> {
  const host = process.env.DB_HOST?.trim();
  if (!host) {
    console.log('[DB] 未設定 DB_HOST，啟用本機 JSON 儲存模式（部署至 Hetzner 時填入 .env 即可自動切換 MariaDB）');
    return createJsonLocalStore();
  }

  try {
    const pool = mysql.createPool({
      host,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'fengshui',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'fengshuimaster',
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
      dateStrings: true,
    });

    await pool.query('SELECT 1');

    // 自動建表（若尚未初始化）
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        gender ENUM('male', 'female') NOT NULL DEFAULT 'male',
        birth_date DATE NOT NULL,
        birth_hour TINYINT NOT NULL DEFAULT 12,
        birth_minute TINYINT NOT NULL DEFAULT 0,
        note VARCHAR(255) DEFAULT '',
        is_default TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS analysis_records (
        id INT AUTO_INCREMENT PRIMARY KEY,
        module ENUM('zeri', 'bazhai', 'plate', 'wealth', 'office', 'wardrobe') NOT NULL,
        title VARCHAR(160) NOT NULL,
        summary TEXT NOT NULL,
        payload_json JSON NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_module_created (module, created_at DESC)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // 確保既有的 MariaDB 資料表自動擴充 wardrobe 模組
    try {
      await pool.query(`
        ALTER TABLE analysis_records
        MODIFY COLUMN module ENUM('zeri', 'bazhai', 'plate', 'wealth', 'office', 'wardrobe') NOT NULL
      `);
    } catch {
      // ignore if already up-to-date or restricted
    }

    console.log(`[DB] 已連線至 MariaDB (${host}/${process.env.DB_NAME || 'fengshuimaster'})`);

    return {
      mode: 'mariadb',
      async listProfiles() {
        const [rows] = await pool.query<mysql.RowDataPacket[]>(
          'SELECT id, name, gender, birth_date, birth_hour, birth_minute, note, is_default, created_at FROM user_profiles ORDER BY is_default DESC, id DESC',
        );
        return rows.map((r) => ({
          id: Number(r.id),
          name: String(r.name),
          gender: r.gender === 'female' ? 'female' : 'male',
          birthDate: String(r.birth_date).slice(0, 10),
          birthHour: Number(r.birth_hour),
          birthMinute: Number(r.birth_minute),
          note: String(r.note ?? ''),
          isDefault: Boolean(r.is_default),
          createdAt: String(r.created_at),
        }));
      },
      async createProfile(input) {
        if (input.isDefault) {
          await pool.query('UPDATE user_profiles SET is_default = 0');
        }
        const [res] = await pool.query<mysql.ResultSetHeader>(
          'INSERT INTO user_profiles (name, gender, birth_date, birth_hour, birth_minute, note, is_default) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [
            input.name,
            input.gender,
            input.birthDate,
            input.birthHour,
            input.birthMinute,
            input.note,
            input.isDefault ? 1 : 0,
          ],
        );
        return {
          ...input,
          id: res.insertId,
          createdAt: new Date().toISOString(),
        };
      },
      async deleteProfile(id) {
        const [res] = await pool.query<mysql.ResultSetHeader>(
          'DELETE FROM user_profiles WHERE id = ?',
          [id],
        );
        return res.affectedRows > 0;
      },
      async listRecords(module) {
        const sql = module
          ? 'SELECT id, module, title, summary, payload_json, created_at FROM analysis_records WHERE module = ? ORDER BY id DESC LIMIT 100'
          : 'SELECT id, module, title, summary, payload_json, created_at FROM analysis_records ORDER BY id DESC LIMIT 100';
        const params = module ? [module] : [];
        const [rows] = await pool.query<mysql.RowDataPacket[]>(sql, params);
        return rows.map((r) => ({
          id: Number(r.id),
          module: r.module,
          title: String(r.title),
          summary: String(r.summary),
          payload: typeof r.payload_json === 'string' ? JSON.parse(r.payload_json) : r.payload_json,
          createdAt: String(r.created_at),
        }));
      },
      async createRecord(input) {
        const [res] = await pool.query<mysql.ResultSetHeader>(
          'INSERT INTO analysis_records (module, title, summary, payload_json) VALUES (?, ?, ?, ?)',
          [input.module, input.title, input.summary, JSON.stringify(input.payload)],
        );
        return {
          ...input,
          id: res.insertId,
          createdAt: new Date().toISOString(),
        };
      },
      async deleteRecord(id) {
        const [res] = await pool.query<mysql.ResultSetHeader>(
          'DELETE FROM analysis_records WHERE id = ?',
          [id],
        );
        return res.affectedRows > 0;
      },
    };
  } catch (err) {
    console.warn('[DB] 無法連線 MariaDB，自動降級為本機 JSON 檔案模式：', (err as Error).message);
    return createJsonLocalStore();
  }
}
