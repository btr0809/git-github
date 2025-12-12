# CSV Charts 백엔드 API

FastAPI와 PostgreSQL을 사용한 CSV 데이터 시각화 플랫폼 백엔드

## 주요 기능

- ✅ 사용자 인증 및 관리 (회원가입, 로그인, JWT)
- ✅ CSV 파일 업로드 및 파싱
- ✅ 데이터 유효성 검사 및 분석용 데이터 변환
- ✅ 사용자별 프로젝트 관리 (CRUD)
- ✅ 다양한 차트 생성 API
- ✅ 대시보드 통계 정보 제공

## 기술 스택

- **Framework**: FastAPI 0.104.1
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **Migration**: Alembic 1.12.1
- **Authentication**: JWT (python-jose)
- **Password Hashing**: bcrypt (passlib)
- **Data Processing**: Pandas, NumPy

## 프로젝트 구조

```
WEBFRAME/
├── app/
│   ├── __init__.py
│   ├── api/
│   │   ├── __init__.py
│   │   ├── dependencies.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── api.py
│   │       └── endpoints/
│   │           ├── __init__.py
│   │           ├── auth.py
│   │           ├── projects.py
│   │           ├── csv_data.py
│   │           ├── charts.py
│   │           └── dashboard.py
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── security.py
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── project.py
│   │   ├── csv_data.py
│   │   └── chart.py
│   └── schemas/
│       ├── __init__.py
│       ├── user.py
│       ├── project.py
│       ├── csv_data.py
│       ├── chart.py
│       └── token.py
├── alembic/
│   ├── versions/
│   ├── env.py
│   └── script.py.mako
├── uploads/
├── main.py
├── requirements.txt
├── .env
├── .gitignore
└── alembic.ini
```

## 설치 및 설정

### 1. 가상환경 생성 및 활성화

```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

### 2. 의존성 설치

```bash
pip install -r requirements.txt
```

### 3. PostgreSQL 데이터베이스 설정

DBeaver를 사용하여 PostgreSQL에 데이터베이스 생성:

```sql
CREATE DATABASE csvcharts;
```

### 4. 환경 변수 설정

`.env.example`을 복사하여 `.env` 파일 생성:

```bash
cp .env.example .env
```

`.env` 파일 수정:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/csvcharts
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### 5. 데이터베이스 마이그레이션

```bash
# 마이그레이션 생성
alembic revision --autogenerate -m "Initial migration"

# 마이그레이션 실행
alembic upgrade head
```

### 6. 서버 실행

```bash
python main.py
# 또는
uvicorn main:app --reload
```

서버는 `http://localhost:8000`에서 실행됩니다.
API 문서는 `http://localhost:8000/docs`에서 확인할 수 있습니다.

## API 엔드포인트

### 인증 (Authentication)
- `POST /api/v1/auth/register` - 회원가입
- `POST /api/v1/auth/login` - 로그인
- `GET /api/v1/auth/me` - 현재 사용자 정보

### 프로젝트 (Projects)
- `POST /api/v1/projects` - 프로젝트 생성
- `GET /api/v1/projects` - 프로젝트 목록 조회
- `GET /api/v1/projects/{project_id}` - 프로젝트 상세 조회
- `PUT /api/v1/projects/{project_id}` - 프로젝트 수정
- `DELETE /api/v1/projects/{project_id}` - 프로젝트 삭제

### CSV 데이터 (CSV Data)
- `POST /api/v1/csv/upload/{project_id}` - CSV 파일 업로드
- `GET /api/v1/csv/project/{project_id}` - 프로젝트의 CSV 데이터 조회
- `DELETE /api/v1/csv/{csv_data_id}` - CSV 데이터 삭제

### 차트 (Charts)
- `POST /api/v1/charts/{project_id}` - 차트 생성
- `GET /api/v1/charts/project/{project_id}` - 프로젝트의 차트 목록
- `GET /api/v1/charts/{chart_id}` - 차트 상세 조회
- `DELETE /api/v1/charts/{chart_id}` - 차트 삭제

### 대시보드 (Dashboard)
- `GET /api/v1/dashboard/stats` - 대시보드 통계
- `GET /api/v1/dashboard/recent-projects` - 최근 프로젝트

## API 사용 예시

### 1. 회원가입

```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "홍길동"
  }'
```

### 2. 로그인

```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### 3. 프로젝트 생성 (JWT 토큰 필요)

```bash
curl -X POST "http://localhost:8000/api/v1/projects" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "매출 분석",
    "description": "2024년 매출 데이터 분석"
  }'
```

## 프론트엔드

React + Vite로 구성된 프론트엔드가 포함되어 있습니다.

### 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
```

프론트엔드는 `http://localhost:3000`에서 실행됩니다.

### 프론트엔드 구조

```
frontend/
├── src/
│   ├── pages/          # 페이지 컴포넌트
│   │   ├── Login.jsx   # 로그인/회원가입
│   │   ├── Dashboard.jsx
│   │   ├── Projects.jsx
│   │   └── ProjectDetail.jsx
│   ├── services/
│   │   └── api.js      # API 통신 모듈
│   └── styles/         # 스타일 파일
├── package.json
└── vite.config.js
```

자세한 내용은 `frontend/README.md`를 참고하세요.

## 개발 팁

- FastAPI 자동 문서: `/docs` (Swagger UI), `/redoc` (ReDoc)
- 데이터베이스 관리: DBeaver로 PostgreSQL 연결하여 데이터 확인 가능
- 로그 확인: 콘솔에서 SQL 쿼리 및 요청 로그 확인

## 라이선스

MIT
