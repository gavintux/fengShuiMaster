-- 風水擇日大師 (fengShuiMaster) MariaDB Schema
-- Character Set: utf8mb4 for full Traditional Chinese support

CREATE DATABASE IF NOT EXISTS fengshuimaster
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fengshuimaster;

-- 使用者命盤檔案（可儲存自己、家人、合夥人、客戶生辰）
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 歷史分析與收藏紀錄（擇日吉課、八宅羅盤、車牌選號、財位文昌、辦公桌、穿搭飾品）
CREATE TABLE IF NOT EXISTS analysis_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module ENUM('zeri', 'bazhai', 'plate', 'wealth', 'office', 'wardrobe') NOT NULL,
  title VARCHAR(160) NOT NULL,
  summary TEXT NOT NULL,
  payload_json JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_module_created (module, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
