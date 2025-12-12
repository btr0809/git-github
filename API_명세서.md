# CSV Charts Platform API 명세서

## 개요

CSV 데이터 시각화 플랫폼의 핵심 API 명세서입니다.

**Base URL**: `http://localhost:8000/api/v1`

**인증 방식**: JWT Bearer Token (대부분의 엔드포인트에서 필요)

**API 문서**: `http://localhost:8000/docs` (Swagger UI)

---

## 1. 인증 (Authentication)

### 1.1 회원가입

새로운 사용자를 등록합니다.

**엔드포인트**: `POST /auth/register`

**인증 필요**: ❌

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "홍길동"
}
```

**응답** (201 Created):
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "홍길동",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00"
}
```

**에러 응답**:
- `400 Bad Request`: 이메일이 이미 등록된 경우
- `500 Internal Server Error`: 서버 오류

---

### 1.2 로그인

사용자 인증 후 JWT 토큰을 발급합니다.

**엔드포인트**: `POST /auth/login`

**인증 필요**: ❌

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**응답** (200 OK):
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

**에러 응답**:
- `401 Unauthorized`: 이메일 또는 비밀번호가 잘못된 경우

**사용 예시**:
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

---

### 1.3 현재 사용자 정보 조회

로그인한 사용자의 정보를 조회합니다.

**엔드포인트**: `GET /auth/me`

**인증 필요**: ✅ (Bearer Token)

**헤더**:
```
Authorization: Bearer {access_token}
```

**응답** (200 OK):
```json
{
  "id": 1,
  "email": "user@example.com",
  "name": "홍길동",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00"
}
```

---

## 2. 프로젝트 관리 (Projects)

### 2.1 프로젝트 생성

새로운 프로젝트를 생성합니다.

**엔드포인트**: `POST /projects`

**인증 필요**: ✅

**요청 본문**:
```json
{
  "name": "매출 분석 프로젝트",
  "description": "2024년 매출 데이터 분석",
  "metadata": {}
}
```

**응답** (201 Created):
```json
{
  "id": 1,
  "name": "매출 분석 프로젝트",
  "description": "2024년 매출 데이터 분석",
  "owner_id": 1,
  "metadata": {},
  "created_at": "2024-01-01T00:00:00",
  "updated_at": null
}
```

---

### 2.2 프로젝트 목록 조회

현재 사용자의 모든 프로젝트를 조회합니다.

**엔드포인트**: `GET /projects`

**인증 필요**: ✅

**응답** (200 OK):
```json
[
  {
    "id": 1,
    "name": "매출 분석 프로젝트",
    "description": "2024년 매출 데이터 분석",
    "owner_id": 1,
    "metadata": {},
    "created_at": "2024-01-01T00:00:00",
    "updated_at": null
  }
]
```

---

### 2.3 프로젝트 상세 조회

특정 프로젝트의 상세 정보를 조회합니다.

**엔드포인트**: `GET /projects/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**응답** (200 OK):
```json
{
  "id": 1,
  "name": "매출 분석 프로젝트",
  "description": "2024년 매출 데이터 분석",
  "owner_id": 1,
  "metadata": {},
  "created_at": "2024-01-01T00:00:00",
  "updated_at": null
}
```

**에러 응답**:
- `404 Not Found`: 프로젝트를 찾을 수 없는 경우

---

### 2.4 프로젝트 수정

프로젝트 정보를 수정합니다.

**엔드포인트**: `PUT /projects/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**요청 본문**:
```json
{
  "name": "수정된 프로젝트명",
  "description": "수정된 설명",
  "metadata": {}
}
```

**응답** (200 OK):
```json
{
  "id": 1,
  "name": "수정된 프로젝트명",
  "description": "수정된 설명",
  "owner_id": 1,
  "metadata": {},
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-02T00:00:00"
}
```

---

### 2.5 프로젝트 삭제

프로젝트를 삭제합니다.

**엔드포인트**: `DELETE /projects/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**응답** (204 No Content): 본문 없음

---

## 3. CSV 데이터 관리 (CSV Data)

### 3.1 CSV 파일 업로드

프로젝트에 CSV 파일을 업로드하고 파싱합니다.

**엔드포인트**: `POST /csv/upload/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**요청 형식**: `multipart/form-data`

**요청 파라미터**:
- `file` (file): CSV 파일

**응답** (201 Created):
```json
{
  "id": 1,
  "project_id": 1,
  "original_filename": "sales_data.csv",
  "file_path": "uploads/1_sales_data.csv",
  "file_size": 10240,
  "columns": ["날짜", "매출", "지역"],
  "data_types": {
    "날짜": "object",
    "매출": "float64",
    "지역": "object"
  },
  "total_rows": 100,
  "sample_data": [
    {
      "날짜": "2024-01-01",
      "매출": 1000000,
      "지역": "서울"
    }
  ],
  "validation_status": "valid",
  "validation_errors": null,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": null
}
```

**에러 응답**:
- `404 Not Found`: 프로젝트를 찾을 수 없는 경우
- `413 Request Entity Too Large`: 파일 크기가 제한을 초과한 경우
- `400 Bad Request`: CSV 파일 파싱 오류

**지원 인코딩**: UTF-8, CP949, EUC-KR, Latin-1

---

### 3.2 프로젝트의 CSV 데이터 조회

프로젝트에 업로드된 모든 CSV 데이터를 조회합니다.

**엔드포인트**: `GET /csv/project/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**응답** (200 OK):
```json
[
  {
    "id": 1,
    "project_id": 1,
    "original_filename": "sales_data.csv",
    "file_path": "uploads/1_sales_data.csv",
    "file_size": 10240,
    "columns": ["날짜", "매출", "지역"],
    "data_types": {
      "날짜": "object",
      "매출": "float64",
      "지역": "object"
    },
    "total_rows": 100,
    "sample_data": [...],
    "validation_status": "valid",
    "validation_errors": null,
    "created_at": "2024-01-01T00:00:00",
    "updated_at": null
  }
]
```

---

### 3.3 CSV 데이터 삭제

CSV 데이터를 삭제합니다.

**엔드포인트**: `DELETE /csv/{csv_data_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `csv_data_id` (integer): CSV 데이터 ID

**응답** (204 No Content): 본문 없음

---

## 4. 차트 관리 (Charts)

### 4.1 차트 생성

새로운 차트를 생성합니다.

**엔드포인트**: `POST /charts/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**요청 본문**:
```json
{
  "title": "월별 매출 추이",
  "chart_type": "line",
  "config": {
    "xAxis": "날짜",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "data_query": null
}
```

**차트 타입**:
- `line`: 라인 차트
- `bar`: 바 차트
- `pie`: 파이 차트
- `area`: 영역 차트
- `scatter`: 산점도

**응답** (201 Created):
```json
{
  "id": 1,
  "project_id": 1,
  "title": "월별 매출 추이",
  "chart_type": "line",
  "config": {
    "xAxis": "날짜",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "data_query": null,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": null
}
```

---

### 4.2 프로젝트의 차트 목록 조회

프로젝트에 생성된 모든 차트를 조회합니다.

**엔드포인트**: `GET /charts/project/{project_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `project_id` (integer): 프로젝트 ID

**응답** (200 OK):
```json
[
  {
    "id": 1,
    "project_id": 1,
    "title": "월별 매출 추이",
    "chart_type": "line",
    "config": {
      "xAxis": "날짜",
      "yAxis": "매출",
      "groupBy": "none"
    },
    "data_query": null,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00",
    "updated_at": null
  }
]
```

---

### 4.3 차트 상세 조회

특정 차트의 상세 정보를 조회합니다.

**엔드포인트**: `GET /charts/{chart_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `chart_id` (integer): 차트 ID

**응답** (200 OK):
```json
{
  "id": 1,
  "project_id": 1,
  "title": "월별 매출 추이",
  "chart_type": "line",
  "config": {
    "xAxis": "날짜",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "data_query": null,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": null
}
```

---

### 4.4 차트 수정

차트 정보를 수정합니다.

**엔드포인트**: `PUT /charts/{chart_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `chart_id` (integer): 차트 ID

**요청 본문**:
```json
{
  "title": "수정된 차트 제목",
  "chart_type": "bar",
  "config": {
    "xAxis": "지역",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "data_query": null
}
```

**응답** (200 OK):
```json
{
  "id": 1,
  "project_id": 1,
  "title": "수정된 차트 제목",
  "chart_type": "bar",
  "config": {
    "xAxis": "지역",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "data_query": null,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-02T00:00:00"
}
```

---

### 4.5 차트 삭제

차트를 삭제합니다.

**엔드포인트**: `DELETE /charts/{chart_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `chart_id` (integer): 차트 ID

**응답** (204 No Content): 본문 없음

---

## 5. 차트 데이터 조회 (Analytics)

### 5.1 차트 데이터 조회

차트를 렌더링하기 위한 데이터를 조회합니다.

**엔드포인트**: `GET /analytics/chart/{chart_id}`

**인증 필요**: ✅

**경로 파라미터**:
- `chart_id` (integer): 차트 ID

**응답** (200 OK):
```json
{
  "chart_id": 1,
  "chart_type": "line",
  "data": {
    "x": ["2024-01-01", "2024-01-02", "2024-01-03"],
    "y": [1000000, 1200000, 1100000]
  },
  "config": {
    "xAxis": "날짜",
    "yAxis": "매출",
    "groupBy": "none"
  },
  "columns": ["날짜", "매출", "지역"]
}
```

**차트 타입별 데이터 구조**:

**라인/바/영역 차트**:
```json
{
  "x": ["값1", "값2", "값3"],
  "y": [10, 20, 30]
}
```

**파이 차트**:
```json
{
  "values": [10, 20, 30],
  "labels": ["카테고리1", "카테고리2", "카테고리3"]
}
```

**산점도**:
```json
{
  "x": [1, 2, 3],
  "y": [10, 20, 30]
}
```

---

## 6. 에러 응답 형식

모든 에러 응답은 다음 형식을 따릅니다:

```json
{
  "detail": "에러 메시지"
}
```

**HTTP 상태 코드**:
- `200 OK`: 성공
- `201 Created`: 리소스 생성 성공
- `204 No Content`: 삭제 성공 (본문 없음)
- `400 Bad Request`: 잘못된 요청
- `401 Unauthorized`: 인증 실패
- `403 Forbidden`: 권한 없음
- `404 Not Found`: 리소스를 찾을 수 없음
- `413 Request Entity Too Large`: 파일 크기 초과
- `500 Internal Server Error`: 서버 오류

---

## 7. 인증 토큰 사용 방법

대부분의 API 엔드포인트는 JWT Bearer Token 인증이 필요합니다.

**헤더에 토큰 추가**:
```
Authorization: Bearer {access_token}
```

**예시**:
```bash
curl -X GET "http://localhost:8000/api/v1/projects" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## 8. 주요 워크플로우

### 8.1 전체 프로세스

1. **회원가입/로그인** → JWT 토큰 획득
2. **프로젝트 생성** → 프로젝트 ID 획득
3. **CSV 파일 업로드** → CSV 데이터 ID 및 컬럼 정보 획득
4. **차트 생성** → 차트 ID 및 설정 저장
5. **차트 데이터 조회** → 그래프 렌더링용 데이터 획득

### 8.2 예시 시나리오

```bash
# 1. 로그인
TOKEN=$(curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}' \
  | jq -r '.access_token')

# 2. 프로젝트 생성
PROJECT_ID=$(curl -X POST "http://localhost:8000/api/v1/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"테스트 프로젝트","description":"테스트"}' \
  | jq -r '.id')

# 3. CSV 업로드
curl -X POST "http://localhost:8000/api/v1/csv/upload/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@data.csv"

# 4. 차트 생성
CHART_ID=$(curl -X POST "http://localhost:8000/api/v1/charts/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"매출 차트",
    "chart_type":"line",
    "config":{"xAxis":"날짜","yAxis":"매출","groupBy":"none"}
  }' \
  | jq -r '.id')

# 5. 차트 데이터 조회
curl -X GET "http://localhost:8000/api/v1/analytics/chart/$CHART_ID" \
  -H "Authorization: Bearer $TOKEN"
```

---

## 9. 참고사항

- 모든 날짜/시간은 ISO 8601 형식입니다.
- 파일 업로드 최대 크기는 서버 설정에 따라 다릅니다.
- CSV 파일은 UTF-8, CP949, EUC-KR 인코딩을 지원합니다.
- 상세한 API 문서는 `http://localhost:8000/docs`에서 확인할 수 있습니다.


