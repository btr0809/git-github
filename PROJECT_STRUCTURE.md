# 📁 프로젝트 구조도

## 🏗️ 전체 아키텍처

```
WEBFRAME (풀스택 웹 애플리케이션)
├── 🐍 Backend (FastAPI + PostgreSQL)
├── ⚛️ Frontend (React + Vite + TypeScript)
├── 🗄️ Database (PostgreSQL + Alembic)
└── 📦 기타 설정 파일
```

---

## 📂 상세 디렉토리 구조

```
WEBFRAME/
│
├── 📁 app/                          # 백엔드 애플리케이션
│   ├── __init__.py
│   │
│   ├── 📁 api/                      # API 라우터
│   │   ├── __init__.py
│   │   ├── dependencies.py          # 의존성 주입 (인증 등)
│   │   │
│   │   └── 📁 v1/                   # API v1 버전
│   │       ├── __init__.py
│   │       ├── api.py               # API 라우터 통합
│   │       │
│   │       └── 📁 endpoints/        # 엔드포인트 모듈
│   │           ├── __init__.py
│   │           ├── auth.py          # 인증 (로그인, 회원가입)
│   │           ├── projects.py      # 프로젝트 관리
│   │           ├── csv_data.py      # CSV 데이터 관리
│   │           ├── charts.py        # 차트 생성/관리
│   │           ├── dashboard.py     # 대시보드 통계
│   │           └── analytics.py     # 분석 기능
│   │
│   ├── 📁 core/                     # 핵심 설정
│   │   ├── __init__.py
│   │   ├── config.py                # 환경 변수 설정
│   │   ├── database.py              # 데이터베이스 연결
│   │   └── security.py              # 보안 (JWT, 비밀번호 해싱)
│   │
│   ├── 📁 models/                    # SQLAlchemy 모델
│   │   ├── __init__.py
│   │   ├── user.py                  # 사용자 모델
│   │   ├── project.py               # 프로젝트 모델
│   │   ├── csv_data.py              # CSV 데이터 모델
│   │   └── chart.py                 # 차트 모델
│   │
│   └── 📁 schemas/                   # Pydantic 스키마
│       ├── __init__.py
│       ├── user.py                  # 사용자 스키마
│       ├── project.py               # 프로젝트 스키마
│       ├── csv_data.py              # CSV 데이터 스키마
│       ├── chart.py                 # 차트 스키마
│       └── token.py                 # 토큰 스키마
│
├── 📁 frontend/                     # 프론트엔드 애플리케이션
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts               # Vite 설정
│   ├── tailwind.config.js          # Tailwind CSS 설정
│   ├── tsconfig.json                # TypeScript 설정
│   │
│   └── 📁 src/
│       ├── main.tsx                 # 진입점
│       ├── App.tsx                  # 메인 앱 컴포넌트
│       ├── index.css                # 전역 스타일
│       │
│       ├── 📁 pages/                # 페이지 컴포넌트
│       │   ├── LandingPage.tsx      # 랜딩 페이지
│       │   ├── LoginPage.tsx       # 로그인
│       │   ├── SignupPage.tsx      # 회원가입
│       │   ├── Dashboard.tsx        # 대시보드
│       │   ├── ProjectsPage.tsx    # 프로젝트 목록
│       │   ├── ProjectDetailPage.tsx # 프로젝트 상세
│       │   ├── UploadPage.tsx      # CSV 업로드
│       │   ├── AnalysisPage.tsx    # 데이터 분석
│       │   ├── PreviewPage.tsx     # 미리보기
│       │   ├── ResultPage.tsx      # 결과 페이지
│       │   ├── TemplatesPage.tsx   # 템플릿
│       │   ├── TutorialPage.tsx    # 튜토리얼
│       │   └── NotFoundPage.tsx    # 404 페이지
│       │
│       ├── 📁 components/           # 재사용 컴포넌트
│       │   ├── 📁 ui/               # UI 컴포넌트 (shadcn/ui)
│       │   │   ├── button.tsx
│       │   │   ├── card.tsx
│       │   │   ├── chart.tsx
│       │   │   ├── dialog.tsx
│       │   │   ├── form.tsx
│       │   │   ├── input.tsx
│       │   │   ├── table.tsx
│       │   │   └── ... (48개 컴포넌트)
│       │   │
│       │   └── 📁 figma/
│       │       └── ImageWithFallback.tsx
│       │
│       ├── 📁 services/             # API 서비스
│       │   └── api.ts               # API 통신 모듈
│       │
│       ├── 📁 contexts/             # React Context
│       │   └── ThemeContext.tsx     # 테마 관리
│       │
│       ├── 📁 utils/                # 유틸리티 함수
│       │   ├── projectStorage.ts
│       │   └── templates.ts
│       │
│       └── 📁 styles/               # 스타일 파일
│           └── globals.css
│
├── 📁 alembic/                      # 데이터베이스 마이그레이션
│   ├── env.py
│   ├── script.py.mako
│   └── 📁 versions/                 # 마이그레이션 버전
│
├── 📁 uploads/                      # 업로드된 CSV 파일 저장소
│   └── *.csv                        # 사용자 업로드 파일들
│
├── 📁 venv/                         # Python 가상환경
│
├── main.py                          # FastAPI 애플리케이션 진입점
├── alembic.ini                      # Alembic 설정
├── requirements.txt                 # Python 의존성
├── create_database.sql              # 데이터베이스 생성 스크립트
├── simple_create_tables.sql         # 테이블 생성 스크립트
├── init_database_postgres.py        # 데이터베이스 초기화 스크립트
├── run_server.bat                   # 서버 실행 스크립트
├── README.md                        # 프로젝트 문서
└── SETUP_GUIDE.md                   # 설정 가이드
```

---

## 🔄 데이터 흐름도

```mermaid
graph TB
    A[사용자] -->|HTTP 요청| B[Frontend React App]
    B -->|API 호출| C[FastAPI Backend]
    C -->|인증| D[JWT Token]
    C -->|데이터 조회/저장| E[PostgreSQL Database]
    C -->|파일 처리| F[Uploads Directory]
    B -->|상태 관리| G[React Context/State]
    B -->|UI 렌더링| H[Components/Pages]
    
    style A fill:#e1f5ff
    style B fill:#61dafb
    style C fill:#009688
    style E fill:#336791
    style F fill:#ff9800
```

---

## 🏛️ 백엔드 아키텍처

```mermaid
graph LR
    A[main.py] -->|라우터 등록| B[app/api/v1/api.py]
    B -->|엔드포인트| C[app/api/v1/endpoints/]
    C -->|의존성| D[app/api/dependencies.py]
    C -->|스키마 검증| E[app/schemas/]
    C -->|데이터베이스| F[app/models/]
    F -->|ORM| G[app/core/database.py]
    D -->|인증| H[app/core/security.py]
    D -->|설정| I[app/core/config.py]
    
    style A fill:#ff6b6b
    style B fill:#4ecdc4
    style C fill:#95e1d3
    style E fill:#fce38a
    style F fill:#f38181
```

---

## ⚛️ 프론트엔드 아키텍처

```mermaid
graph TB
    A[main.tsx] -->|렌더링| B[App.tsx]
    B -->|라우팅| C[Pages/]
    C -->|컴포넌트 사용| D[Components/]
    C -->|API 호출| E[services/api.ts]
    E -->|HTTP 요청| F[FastAPI Backend]
    C -->|상태 관리| G[Contexts/ThemeContext.tsx]
    C -->|유틸리티| H[utils/]
    D -->|스타일링| I[Tailwind CSS]
    
    style A fill:#61dafb
    style B fill:#4ecdc4
    style C fill:#95e1d3
    style D fill:#fce38a
    style E fill:#f38181
```

---

## 📊 주요 기능 모듈

### 🔐 인증 모듈
- **Backend**: `app/api/v1/endpoints/auth.py`
- **Frontend**: `frontend/src/pages/LoginPage.tsx`, `SignupPage.tsx`
- **Security**: `app/core/security.py`
- **Schema**: `app/schemas/user.py`, `app/schemas/token.py`

### 📁 프로젝트 관리 모듈
- **Backend**: `app/api/v1/endpoints/projects.py`
- **Frontend**: `frontend/src/pages/ProjectsPage.tsx`, `ProjectDetailPage.tsx`
- **Model**: `app/models/project.py`
- **Schema**: `app/schemas/project.py`

### 📊 CSV 데이터 처리 모듈
- **Backend**: `app/api/v1/endpoints/csv_data.py`
- **Frontend**: `frontend/src/pages/UploadPage.tsx`
- **Model**: `app/models/csv_data.py`
- **Schema**: `app/schemas/csv_data.py`
- **Storage**: `uploads/` 디렉토리

### 📈 차트 생성 모듈
- **Backend**: `app/api/v1/endpoints/charts.py`
- **Frontend**: `frontend/src/pages/AnalysisPage.tsx`, `ResultPage.tsx`
- **Model**: `app/models/chart.py`
- **Schema**: `app/schemas/chart.py`
- **UI Component**: `frontend/src/components/ui/chart.tsx`

### 📊 대시보드 모듈
- **Backend**: `app/api/v1/endpoints/dashboard.py`
- **Frontend**: `frontend/src/pages/Dashboard.tsx`
- **Analytics**: `app/api/v1/endpoints/analytics.py`

---

## 🗄️ 데이터베이스 스키마

```mermaid
erDiagram
    User ||--o{ Project : "생성"
    User ||--o{ CSVData : "업로드"
    Project ||--o{ CSVData : "포함"
    Project ||--o{ Chart : "생성"
    CSVData ||--o{ Chart : "사용"
    
    User {
        int id PK
        string email
        string name
        string hashed_password
        datetime created_at
    }
    
    Project {
        int id PK
        int user_id FK
        string name
        string description
        datetime created_at
    }
    
    CSVData {
        int id PK
        int project_id FK
        int user_id FK
        string filename
        string filepath
        json columns
        int row_count
        datetime uploaded_at
    }
    
    Chart {
        int id PK
        int project_id FK
        int csv_data_id FK
        string chart_type
        json config
        datetime created_at
    }
```

---

## 🚀 실행 흐름

### 백엔드 시작
1. `main.py` 실행
2. FastAPI 앱 초기화
3. 데이터베이스 연결 (`app/core/database.py`)
4. API 라우터 등록 (`app/api/v1/api.py`)
5. 서버 시작 (포트 8000)

### 프론트엔드 시작
1. `frontend/src/main.tsx` 실행
2. React 앱 초기화
3. 라우터 설정
4. 개발 서버 시작 (포트 3000)

---

## 📦 기술 스택 요약

### Backend
- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **Migration**: Alembic
- **Authentication**: JWT (python-jose)
- **Password**: bcrypt (passlib)
- **Data Processing**: Pandas, NumPy

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React Context API

### DevOps
- **Database Migration**: Alembic
- **Package Manager**: pip (Python), npm (Node.js)
- **Virtual Environment**: venv (Python)

---

## 📝 주요 파일 설명

| 파일/디렉토리 | 설명 |
|--------------|------|
| `main.py` | FastAPI 애플리케이션 진입점 |
| `app/core/config.py` | 환경 변수 및 설정 관리 |
| `app/core/database.py` | 데이터베이스 연결 및 세션 관리 |
| `app/core/security.py` | JWT 토큰 및 비밀번호 해싱 |
| `app/api/dependencies.py` | 인증 의존성 주입 |
| `frontend/src/services/api.ts` | API 통신 모듈 |
| `frontend/src/App.tsx` | 메인 React 컴포넌트 |
| `alembic.ini` | Alembic 마이그레이션 설정 |
| `requirements.txt` | Python 패키지 의존성 |
| `frontend/package.json` | Node.js 패키지 의존성 |

---

*이 문서는 프로젝트의 전체 구조를 시각화하여 이해를 돕기 위해 작성되었습니다.*







