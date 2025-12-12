import os
import pandas as pd
from typing import List
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.models.user import User
from app.models.project import Project
from app.models.csv_data import CSVData
from app.schemas.csv_data import CSVDataResponse
from app.api.dependencies import get_current_active_user

router = APIRouter()

# Upload 디렉토리 생성
os.makedirs(settings.UPLOAD_DIRECTORY, exist_ok=True)

@router.post("/upload/{project_id}", response_model=CSVDataResponse, status_code=status.HTTP_201_CREATED)
async def upload_csv(
    project_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """CSV 파일 업로드 및 파싱"""
    # 프로젝트 확인
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    # 파일 크기 확인
    contents = await file.read()
    if len(contents) > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File too large"
        )
    
    # 파일 저장
    file_path = os.path.join(settings.UPLOAD_DIRECTORY, f"{project_id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(contents)
    
    try:
        # CSV 파싱 (여러 인코딩 시도)
        from io import BytesIO
        
        # 인코딩 자동 감지 시도 (chardet이 있는 경우)
        encodings_to_try = ['utf-8', 'cp949', 'euc-kr', 'latin-1', 'utf-8-sig']
        
        try:
            import chardet
            detected = chardet.detect(contents)
            encoding = detected.get('encoding', 'utf-8')
            confidence = detected.get('confidence', 0)
            
            # 인코딩 시도 순서: 감지된 인코딩 → UTF-8 → CP949 → EUC-KR
            if encoding and confidence > 0.7 and encoding not in encodings_to_try:
                encodings_to_try.insert(0, encoding)
        except ImportError:
            # chardet이 없으면 기본 인코딩만 사용
            pass
        except Exception:
            # chardet 감지 실패 시 기본 인코딩만 사용
            pass
        
        df = None
        last_error = None
        last_error_type = None
        
        for enc in encodings_to_try:
            try:
                # BytesIO를 사용하여 메모리에서 읽기
                # pandas 버전에 따라 파라미터가 다를 수 있으므로 여러 방법 시도
                try:
                    # pandas 1.3.0 이상
                    df = pd.read_csv(
                        BytesIO(contents), 
                        encoding=enc,
                        on_bad_lines='skip',
                        engine='python'
                    )
                except TypeError:
                    try:
                        # pandas < 1.3.0 (error_bad_lines 사용)
                        df = pd.read_csv(
                            BytesIO(contents), 
                            encoding=enc,
                            error_bad_lines=False,
                            warn_bad_lines=False,
                            engine='python'
                        )
                    except TypeError:
                        # 최신/최신 파라미터 없이 시도
                        df = pd.read_csv(
                            BytesIO(contents), 
                            encoding=enc,
                            engine='python'
                        )
                break
            except UnicodeDecodeError as e:
                last_error = e
                last_error_type = "UnicodeDecodeError"
                continue
            except pd.errors.ParserError as e:
                last_error = e
                last_error_type = "ParserError"
                # 다른 인코딩도 시도해볼 수 있음
                continue
            except Exception as e:
                last_error = e
                last_error_type = type(e).__name__
                continue
        
        if df is None:
            error_detail = f"CSV 파일을 읽을 수 없습니다."
            if last_error:
                error_detail += f" 마지막 시도 오류 ({last_error_type}): {str(last_error)}"
            error_detail += f" 시도한 인코딩: {', '.join(encodings_to_try)}"
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_detail
            )
        
        # 데이터 유효성 검사
        validation_errors = []
        
        # 컬럼과 데이터 타입 추출
        columns = df.columns.tolist()
        data_types = {}
        for col in columns:
            try:
                dtype_str = str(df[col].dtype)
                data_types[col] = dtype_str
            except Exception:
                data_types[col] = "object"
        
        # 샘플 데이터 (최대 5개 행) - NaN 값 처리
        sample_data = []
        for _, row in df.head(5).iterrows():
            record = {}
            for col in columns:
                value = row[col]
                # NaN 값을 None으로 변환 (JSON 직렬화를 위해)
                if pd.isna(value):
                    record[col] = None
                elif isinstance(value, (int, float)):
                    record[col] = float(value) if pd.notna(value) else None
                else:
                    record[col] = str(value) if pd.notna(value) else None
            sample_data.append(record)
        
        # 빈 데이터 확인
        if df.empty:
            validation_errors.append("CSV file is empty")
        
        # 중복 컬럼 확인
        if len(columns) != len(set(columns)):
            validation_errors.append("Duplicate column names found")
        
        validation_status = "valid" if len(validation_errors) == 0 else "invalid"
        
        # 데이터베이스에 저장
        csv_data = CSVData(
            project_id=project_id,
            original_filename=file.filename,
            file_path=file_path,
            file_size=len(contents),
            columns=columns,
            data_types=data_types,
            total_rows=len(df),
            sample_data=sample_data,
            validation_status=validation_status,
            validation_errors={"errors": validation_errors} if validation_errors else None
        )
        
        db.add(csv_data)
        db.commit()
        db.refresh(csv_data)
        
        return csv_data
        
    except pd.errors.EmptyDataError:
        # 파일 삭제
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV 파일이 비어있거나 유효하지 않습니다."
        )
    except HTTPException:
        # 파일 삭제
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass
        raise
    except Exception as e:
        import traceback
        import logging
        logger = logging.getLogger(__name__)
        error_trace = traceback.format_exc()
        logger.error(f"CSV 업로드 오류 (project_id={project_id}, filename={file.filename}): {str(e)}\n{error_trace}")
        
        # 파일 삭제
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass
        
        error_msg = f"CSV 파일 처리 중 오류가 발생했습니다: {str(e)}"
        if "encoding" in str(e).lower() or "decode" in str(e).lower():
            error_msg += " 인코딩 문제일 수 있습니다. UTF-8 또는 CP949 인코딩으로 저장해주세요."
        
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg
        )

@router.get("/project/{project_id}", response_model=List[CSVDataResponse])
async def get_csv_data(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """프로젝트의 모든 CSV 데이터 조회"""
    # 프로젝트 확인
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()
    
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    csv_data_list = db.query(CSVData).filter(CSVData.project_id == project_id).all()
    return csv_data_list

@router.delete("/{csv_data_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_csv_data(
    csv_data_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """CSV 데이터 삭제"""
    csv_data = db.query(CSVData).filter(CSVData.id == csv_data_id).first()
    
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    # 파일 삭제
    if os.path.exists(csv_data.file_path):
        os.remove(csv_data.file_path)
    
    db.delete(csv_data)
    db.commit()
    
    return None
