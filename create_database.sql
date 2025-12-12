-- ===================================================================
-- PostgreSQL 데이터베이스 및 테이블 생성 스크립트
-- DBeaver에서 실행하세요
-- ===================================================================
-- 
-- 📌 사용 방법:
-- 1. DBeaver에서 PostgreSQL 연결 (localhost:6374)
-- 2. 'postgres' 데이터베이스에 연결
-- 3. csvcharts 데이터베이스가 없으면 아래 명령 실행:
--    CREATE DATABASE csvcharts;
-- 4. 'csvcharts' 데이터베이스로 연결 변경
-- 5. 이 SQL 스크립트 전체를 실행
-- 
-- ===================================================================

-- 기존 테이블 삭제 (주의: 모든 데이터가 삭제됩니다)
-- DROP TABLE IF EXISTS charts CASCADE;
-- DROP TABLE IF EXISTS csv_data CASCADE;
-- DROP TABLE IF EXISTS projects CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

-- 데이터베이스 확인 (현재 연결된 데이터베이스)
SELECT current_database() AS current_db;

-- Users 테이블
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    hashed_password VARCHAR NOT NULL,
    name VARCHAR NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Projects 테이블
CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    name VARCHAR NOT NULL,
    description VARCHAR,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'
);

-- CSV Data 테이블
CREATE TABLE IF NOT EXISTS csv_data (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    original_filename VARCHAR NOT NULL,
    file_path VARCHAR NOT NULL,
    file_size INTEGER NOT NULL,
    columns JSONB,
    data_types JSONB,
    total_rows INTEGER,
    sample_data JSONB,
    validation_status VARCHAR DEFAULT 'pending',
    validation_errors JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Charts 테이블
CREATE TABLE IF NOT EXISTS charts (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR NOT NULL,
    chart_type VARCHAR NOT NULL,
    config JSONB NOT NULL,
    data_query JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

-- ===================================================================
-- 인덱스 생성 (성능 최적화)
-- ===================================================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_projects_owner_id ON projects(owner_id);
CREATE INDEX IF NOT EXISTS idx_csv_data_project_id ON csv_data(project_id);
CREATE INDEX IF NOT EXISTS idx_charts_project_id ON charts(project_id);

-- ===================================================================
-- 테이블 및 컬럼 정보 확인
-- ===================================================================

-- 생성된 테이블 목록 확인
SELECT 
    table_name AS "테이블명",
    table_type AS "타입"
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- 모든 테이블의 컬럼 정보 확인
SELECT 
    t.table_name AS "테이블명",
    c.column_name AS "컬럼명",
    c.data_type AS "데이터타입",
    c.is_nullable AS "NULL허용",
    c.column_default AS "기본값",
    c.character_maximum_length AS "최대길이"
FROM information_schema.tables t
JOIN information_schema.columns c ON t.table_name = c.table_name
WHERE t.table_schema = 'public'
ORDER BY t.table_name, c.ordinal_position;

-- 외래키 제약조건 확인
SELECT
    tc.table_name AS "테이블명",
    kcu.column_name AS "컬럼명",
    ccu.table_name AS "참조테이블",
    ccu.column_name AS "참조컬럼"
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_schema = 'public'
ORDER BY tc.table_name;

-- 인덱스 정보 확인
SELECT
    tablename AS "테이블명",
    indexname AS "인덱스명",
    indexdef AS "인덱스정의"
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- ===================================================================
-- 테이블 생성 완료!
-- ===================================================================


