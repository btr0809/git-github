# CSV Charts 백엔드 설정 가이드

이 문서는 CSV Charts 백엔드를 처음부터 설정하는 방법을 설명합니다.

## 1단계: Python 환경 설정

### Python 설치 확인
```bash
python --version
# Python 3.8 이상이 필요합니다
```

### 가상환경 생성 및 활성화
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

## 2단계: 의존성 설치

```bash
pip install -r requirements.txt
```

## 3단계: PostgreSQL 및 DBeaver 설정

### PostgreSQL 설치
- PostgreSQL 13 이상 설치 필요
- 설치 시 설정한 비밀번호를 기억해두세요 (예: postgres)

### DBeaver로 데이터베이스 생성

1. DBeaver 실행
2. PostgreSQL 연결 생성:
   - 호스트: localhost
   - 포트: 5432
   - 데이터베이스: postgres (기본)
   - 사용자: postgres
   - 비밀번호: [설치 시 설정한 비밀번호]

3. SQL 편집기 열기

4. 다음 SQL 실행:
```sql
CREATE DATABASE csvcharts;

-- 데이터베이스 선택
\c csvcharts;
```

## 4단계: 환경 변수 설정

### .env 파일 생성
C:\WEBFRAME 폴더에 `.env` 파일을 생성하세요.

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/csvcharts
SECRET_KEY=your-secret-key-change-this-in-production-minimum-32-characters
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

MAX_UPLOAD_SIZE=10485760
UPLOAD_DIRECTORY=./uploads
```

**중요**: 
- `YOUR_PASSWORD`를 PostgreSQL 비밀번호로 변경하세요
- `SECRET_KEY`를 안전한 랜덤 문자열로 변경하세요 (최소 32자)
- `SECRET_KEY` 생성 방법:
  ```bash
  python -c "import secrets; print(secrets.token_urlsafe(32))"
  ```

## 5단계: 데이터베이스 마이그레이션

```bash
# 마이그레이션 디렉토리 생성
mkdir alembic
cd alembic
mkdir versions
cd ..

# alembic.ini의 database_url을 확인하세요
# .env의 DATABASE_URL과 동일해야 합니다

# 마이그레이션 생성
alembic revision --autogenerate -m "Initial migration"

# 마이그레이션 실행
alembic upgrade head
```

### 마이그레이션 오류 발생 시

만약 `alembic revision --autogenerate` 실행 시 오류가 발생한다면:

1. `alembic.ini` 파일의 `sqlalchemy.url` 확인:
   ```ini
   sqlalchemy.url = postgresql://postgres:postgres@localhost:5432/csvcharts
   ```

2. 또는 환경 변수를 통해 설정:
   ```bash
   # Windows PowerShell
   $env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/csvcharts"
   alembic upgrade head
   ```

## 6단계: 서버 실행

```bash
python main.py
```

또는:

```bash
uvicorn main:app --reload
```

서버가 실행되면:
- API: http://localhost:8000
- API 문서: http://localhost:8000/docs (Swagger UI)
- API 문서: http://localhost:8000/redoc (ReDoc)

## 7단계: 데이터베이스 확인 (DBeaver)

1. DBeaver에서 csvcharts 데이터베이스 연결
2. 테이블 확인:
   - users
   - projects
   - csv_data
   - charts

## 8단계: API 테스트

### 1. 서버 헬스 체크
```bash
curl http://localhost:8000/health
```

응답:
```json
{"status":"healthy"}
```

### 2. API 문서 확인
브라우저에서 http://localhost:8000/docs 접속

### 3. 회원가입 테스트
```bash
curl -X POST "http://localhost:8000/api/v1/auth/register" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"test1234\",\"name\":\"테스트 사용자\"}"
```

### 4. 로그인 테스트
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"test1234\"}"
```

응답으로 `access_token`이 반환됩니다.

### 5. 프로젝트 생성 테스트
```bash
curl -X POST "http://localhost:8000/api/v1/projects" ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"테스트 프로젝트\",\"description\":\"설명\"}"
```

## 트러블슈팅

### 문제: "ModuleNotFoundError: No module named 'app'"
**해결**: `C:\WEBFRAME` 디렉토리에서 서버를 실행해야 합니다.

### 문제: "could not connect to server"
**해결**: PostgreSQL이 실행 중인지 확인:
```bash
# Windows
net start postgresql-x64-13
```

### 문제: "permission denied for database"
**해결**: PostgreSQL 사용자에게 권한 부여:
```sql
GRANT ALL PRIVILEGES ON DATABASE csvcharts TO postgres;
```

### 문제: "relation does not exist"
**해결**: 마이그레이션을 실행하지 않았을 수 있습니다:
```bash
alembic upgrade head
```

## 다음 단계

백엔드 설정이 완료되면:
1. `frontend_api_integration.js` 파일을 참고하여 프론트엔드와 연동
2. HTML 파일의 JavaScript 코드를 API 호출 코드로 업데이트
3. CORS 설정 확인 (localhost 허용되어 있음)

## 폴더 구조 확인

프로젝트는 다음과 같은 구조여야 합니다:

```
C:\WEBFRAME\
├── app/                    # 앱 코드
│   ├── api/               # API 엔드포인트
│   ├── core/              # 핵심 설정
│   ├── models/            # 데이터베이스 모델
│   └── schemas/           # Pydantic 스키마
├── alembic/               # 마이그레이션
├── uploads/               # 업로드된 파일 (자동 생성)
├── main.py               # 메인 파일
├── requirements.txt      # 의존성
├── .env                  # 환경 변수
└── alembic.ini          # Alembic 설정
```

## 도움말

문제가 계속 발생하면:
1. FastAPI 로그 확인 (콘솔 출력)
2. DBeaver에서 데이터베이스 연결 및 테이블 확인
3. API 문서 (/docs)에서 API 테스트

성공하면 API가 정상적으로 동작하는 것입니다!
