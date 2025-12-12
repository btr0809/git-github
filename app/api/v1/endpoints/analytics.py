import os
import traceback
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from scipy import stats
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score
from app.core.database import get_db
from app.models.user import User
from app.models.csv_data import CSVData
from app.models.project import Project
from app.models.chart import Chart
from app.api.dependencies import get_current_active_user

router = APIRouter()

@router.get("/stats/{csv_data_id}")
async def get_csv_statistics(
    csv_data_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """CSV 데이터의 통계 정보"""
    csv_data = db.query(CSVData).filter(CSVData.id == csv_data_id).first()
    
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == csv_data.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    try:
        # CSV 파일 읽기
        df = pd.read_csv(csv_data.file_path)
        
        statistics = {}
        
        for column in df.columns:
            col_data = df[column]
            
            # 기본 통계
            stats = {
                "dtype": str(col_data.dtype),
                "non_null_count": col_data.notna().sum(),
                "null_count": col_data.isna().sum(),
                "null_percentage": (col_data.isna().sum() / len(col_data)) * 100
            }
            
            # 숫자형 데이터의 경우 추가 통계
            if pd.api.types.is_numeric_dtype(col_data):
                stats.update({
                    "mean": float(col_data.mean()) if col_data.notna().sum() > 0 else None,
                    "median": float(col_data.median()) if col_data.notna().sum() > 0 else None,
                    "std": float(col_data.std()) if col_data.notna().sum() > 0 else None,
                    "min": float(col_data.min()) if col_data.notna().sum() > 0 else None,
                    "max": float(col_data.max()) if col_data.notna().sum() > 0 else None,
                    "q25": float(col_data.quantile(0.25)) if col_data.notna().sum() > 0 else None,
                    "q75": float(col_data.quantile(0.75)) if col_data.notna().sum() > 0 else None,
                })
            
            # 문자열 데이터의 경우
            elif pd.api.types.is_object_dtype(col_data):
                unique_values = col_data.value_counts()
                stats.update({
                    "unique_count": col_data.nunique(),
                    "top_values": unique_values.head(10).to_dict(),
                    "min_length": int(col_data.str.len().min()) if col_data.notna().sum() > 0 else None,
                    "max_length": int(col_data.str.len().max()) if col_data.notna().sum() > 0 else None,
                })
            
            # 날짜 데이터의 경우
            elif pd.api.types.is_datetime64_any_dtype(col_data):
                stats.update({
                    "min_date": str(col_data.min()) if col_data.notna().sum() > 0 else None,
                    "max_date": str(col_data.max()) if col_data.notna().sum() > 0 else None,
                })
            
            statistics[column] = stats
        
        return {
            "csv_data_id": csv_data_id,
            "total_rows": len(df),
            "total_columns": len(df.columns),
            "column_statistics": statistics
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing CSV: {str(e)}"
        )

@router.get("/correlation/{csv_data_id}")
async def get_correlation_matrix(
    csv_data_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """CSV 데이터의 상관관계 매트릭스"""
    csv_data = db.query(CSVData).filter(CSVData.id == csv_data_id).first()
    
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == csv_data.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    try:
        df = pd.read_csv(csv_data.file_path)
        
        # 숫자형 컬럼만 선택
        numeric_df = df.select_dtypes(include=[np.number])
        
        if numeric_df.empty:
            return {
                "message": "No numeric columns found",
                "correlation_matrix": {}
            }
        
        # 상관관계 계산
        correlation_matrix = numeric_df.corr()
        
        return {
            "csv_data_id": csv_data_id,
            "columns": list(correlation_matrix.columns),
            "correlation_matrix": correlation_matrix.to_dict()
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error calculating correlation: {str(e)}"
        )

@router.get("/{project_id}")
async def get_analytics(
    project_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """프로젝트의 분석 정보 조회"""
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
    
    # 프로젝트의 CSV 데이터와 차트 정보
    csv_data_list = db.query(CSVData).filter(CSVData.project_id == project_id).all()
    charts = db.query(Chart).filter(Chart.project_id == project_id).all()
    
    return {
        "project_id": project_id,
        "csv_files_count": len(csv_data_list),
        "charts_count": len(charts),
        "csv_data": [
            {
                "id": csv.id,
                "filename": csv.original_filename,
                "total_rows": csv.total_rows,
                "columns": csv.columns
            }
            for csv in csv_data_list
        ],
        "charts": [
            {
                "id": chart.id,
                "title": chart.title,
                "chart_type": chart.chart_type
            }
            for chart in charts
        ]
    }

@router.get("/chart/{chart_id}")
async def get_chart_data(
    chart_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """특정 차트의 데이터 조회"""
    chart = db.query(Chart).filter(Chart.id == chart_id).first()
    
    if not chart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chart not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == chart.project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found"
        )
    
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    # 차트 설정에서 필요한 정보 추출
    config = chart.config or {}
    chart_type = chart.chart_type
    
    # CSV 데이터 조회
    csv_data = db.query(CSVData).filter(CSVData.project_id == chart.project_id).first()
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found for this chart"
        )
    
    # 파일 경로 확인 및 절대 경로 변환
    file_path = csv_data.file_path
    if not file_path:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV file path is not set"
        )
    
    # 상대 경로인 경우 절대 경로로 변환
    if not os.path.isabs(file_path):
        # UPLOAD_DIRECTORY 기준으로 절대 경로 생성
        from app.core.config import settings
        file_path = os.path.join(os.path.abspath(settings.UPLOAD_DIRECTORY), os.path.basename(file_path))
    
    if not os.path.exists(file_path):
        # 원본 경로도 시도
        original_path = csv_data.file_path
        if os.path.exists(original_path):
            file_path = original_path
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"CSV file not found at path: {csv_data.file_path} (tried: {file_path})"
            )
    
    try:
        # 여러 인코딩 시도
        encodings = ['utf-8', 'cp949', 'euc-kr', 'latin-1']
        df = None
        last_error = None
        
        for encoding in encodings:
            try:
                df = pd.read_csv(file_path, encoding=encoding)
                break
            except UnicodeDecodeError as e:
                last_error = e
                continue
            except Exception as e:
                last_error = e
                continue
        
        if df is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to read CSV file with any encoding. Last error: {str(last_error)}"
            )
        
        if df.empty:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="CSV file is empty"
            )
        
        # 차트 타입에 따른 데이터 처리
        chart_data = {}
        
        if chart_type in ["line", "bar", "barh", "area", "scatter"]:
            x_axis = config.get("xAxis")
            y_axis = config.get("yAxis")
            
            # X축 설정
            if x_axis and x_axis in df.columns:
                if chart_type == "scatter":
                    # 산점도는 숫자형으로 변환
                    x_values = pd.to_numeric(df[x_axis], errors='coerce').fillna(0)
                    chart_data["x"] = [float(v) if pd.notna(v) else 0.0 for v in x_values.tolist()]
                else:
                    x_values = df[x_axis].fillna("").tolist()
                    chart_data["x"] = [str(v) if pd.notna(v) else "" for v in x_values]
            elif len(df.columns) > 0:
                # 첫 번째 컬럼을 X축으로 사용
                x_values = df[df.columns[0]].fillna("").tolist()
                chart_data["x"] = [str(v) if pd.notna(v) else "" for v in x_values]
            else:
                chart_data["x"] = [str(i) for i in df.index.tolist()]
            
            # Y축 설정
            if y_axis and y_axis in df.columns:
                y_values = df[y_axis].fillna(0)
                chart_data["y"] = [float(v) if pd.notna(v) else 0.0 for v in y_values.tolist()]
            elif len(df.columns) > 1:
                # 두 번째 컬럼을 Y축으로 사용
                y_values = df[df.columns[1]].fillna(0)
                chart_data["y"] = [float(v) if pd.notna(v) else 0.0 for v in y_values.tolist()]
            elif len(df.columns) > 0:
                # 숫자형 컬럼을 찾아서 사용
                numeric_cols = df.select_dtypes(include=[np.number]).columns
                if len(numeric_cols) > 0:
                    y_values = df[numeric_cols[0]].fillna(0)
                    chart_data["y"] = [float(v) if pd.notna(v) else 0.0 for v in y_values.tolist()]
                else:
                    # 첫 번째 컬럼을 숫자로 변환 시도
                    try:
                        y_values = pd.to_numeric(df[df.columns[0]], errors='coerce').fillna(0)
                        chart_data["y"] = [float(v) if pd.notna(v) else 0.0 for v in y_values.tolist()]
                    except:
                        chart_data["y"] = [0.0] * len(chart_data["x"])
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="No suitable columns found for chart data"
                )
        
        elif chart_type == "pie":
            x_axis = config.get("xAxis")
            y_axis = config.get("yAxis") or config.get("value")
            
            # 라벨 컬럼
            if x_axis and x_axis in df.columns:
                labels_col = x_axis
            elif len(df.columns) > 0:
                labels_col = df.columns[0]
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="No columns found for pie chart labels"
                )
            
            # 값 컬럼
            if y_axis and y_axis in df.columns:
                values_col = y_axis
            else:
                # 숫자형 컬럼 찾기
                numeric_cols = df.select_dtypes(include=[np.number]).columns
                if len(numeric_cols) > 0:
                    values_col = numeric_cols[0]
                elif len(df.columns) > 1:
                    values_col = df.columns[1]
                else:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="No suitable numeric column found for pie chart values"
                    )
            
            # NaN 값 처리
            values = pd.to_numeric(df[values_col], errors='coerce').fillna(0)
            labels = df[labels_col].fillna("Unknown")
            
            chart_data["values"] = [float(v) if pd.notna(v) else 0.0 for v in values.tolist()]
            chart_data["labels"] = [str(v) if pd.notna(v) else "Unknown" for v in labels.tolist()]
        
        else:
            # 기본 처리: 첫 두 컬럼 사용
            if len(df.columns) >= 2:
                chart_data["x"] = df[df.columns[0]].tolist()
                chart_data["y"] = df[df.columns[1]].tolist()
            elif len(df.columns) == 1:
                chart_data["x"] = df.index.tolist()
                chart_data["y"] = df[df.columns[0]].tolist()
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Insufficient columns for chart data"
                )
        
        return {
            "chart_id": chart_id,
            "chart_type": chart_type,
            "data": chart_data,
            "config": config,
            "columns": list(df.columns)
        }
    
    except HTTPException:
        raise
    except pd.errors.EmptyDataError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CSV file is empty or has no valid data"
        )
    except pd.errors.ParserError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error parsing CSV file: {str(e)}"
        )
    except Exception as e:
        error_trace = traceback.format_exc()
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Error processing chart data for chart_id={chart_id}: {str(e)}\n{error_trace}")
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chart data: {str(e)}"
        )

@router.post("/insights/{project_id}")
async def generate_insights(
    project_id: int,
    data: Dict[str, Any],
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """프로젝트에 대한 인사이트 생성"""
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
    
    # CSV 데이터 조회
    csv_data = db.query(CSVData).filter(CSVData.project_id == project_id).first()
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    try:
        df = pd.read_csv(csv_data.file_path)
        
        insights = {
            "project_id": project_id,
            "total_rows": len(df),
            "total_columns": len(df.columns),
            "data_quality": {
                "missing_values": df.isnull().sum().to_dict(),
                "duplicate_rows": df.duplicated().sum()
            },
            "statistical_summary": {}
        }
        
        # 숫자형 컬럼에 대한 통계
        numeric_columns = df.select_dtypes(include=[np.number]).columns
        for col in numeric_columns:
            insights["statistical_summary"][col] = {
                "mean": float(df[col].mean()),
                "median": float(df[col].median()),
                "std": float(df[col].std()),
                "min": float(df[col].min()),
                "max": float(df[col].max())
            }
        
        return insights
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating insights: {str(e)}"
        )

@router.post("/chart-data/{csv_data_id}")
async def get_chart_data_by_csv(
    csv_data_id: int,
    columns: List[str],
    chart_type: str,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """차트 생성을 위한 데이터 추출"""
    csv_data = db.query(CSVData).filter(CSVData.id == csv_data_id).first()
    
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == csv_data.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    try:
        df = pd.read_csv(csv_data.file_path)
        
        # 요청한 컬럼만 선택
        available_columns = [col for col in columns if col in df.columns]
        
        if not available_columns:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="None of the requested columns exist"
            )
        
        chart_data = {}
        
        if chart_type in ["line", "bar", "barh"]:
            # 라인/바 차트용 데이터
            for col in available_columns:
                chart_data[col] = df[col].tolist()
            
            if len(df) > 0:
                chart_data["labels"] = df.index.tolist()
        
        elif chart_type == "pie":
            # 파이 차트용 데이터 (첫 번째 숫자형 컬럼 사용)
            numeric_cols = df[available_columns[0]].astype(float)
            chart_data["values"] = numeric_cols.tolist()
            chart_data["labels"] = df.index.tolist()
        
        elif chart_type in ["scatter", "bubble"]:
            # 산점도용 데이터
            if len(available_columns) >= 2:
                chart_data["x"] = df[available_columns[0]].tolist()
                chart_data["y"] = df[available_columns[1]].tolist()
            
            if len(available_columns) >= 3:
                chart_data["size"] = df[available_columns[2]].tolist()
        
        elif chart_type == "histogram":
            # 히스토그램용 데이터
            chart_data["values"] = df[available_columns[0]].tolist()
        
        return {
            "csv_data_id": csv_data_id,
            "chart_type": chart_type,
            "data": chart_data,
            "total_rows": len(df)
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error preparing chart data: {str(e)}"
        )

class CorrelationAnalysisRequest(BaseModel):
    x_column: str
    y_column: str
    method: str = "pearson"  # "pearson" or "spearman"

@router.post("/correlation-analysis/{csv_data_id}")
async def correlation_analysis(
    csv_data_id: int,
    request: CorrelationAnalysisRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """두 변수 간 상관관계 분석 (상관계수, p-value, 회귀분석)"""
    csv_data = db.query(CSVData).filter(CSVData.id == csv_data_id).first()
    
    if not csv_data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="CSV data not found"
        )
    
    # 권한 확인
    project = db.query(Project).filter(Project.id == csv_data.project_id).first()
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )
    
    try:
        # 파일 경로 확인 및 절대 경로 변환
        file_path = csv_data.file_path
        if not file_path:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="CSV file path is not set"
            )
        
        # 상대 경로인 경우 절대 경로로 변환
        if not os.path.isabs(file_path):
            from app.core.config import settings
            file_path = os.path.join(os.path.abspath(settings.UPLOAD_DIRECTORY), os.path.basename(file_path))
        
        if not os.path.exists(file_path):
            # 원본 경로도 시도
            original_path = csv_data.file_path
            if os.path.exists(original_path):
                file_path = original_path
            else:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"CSV file not found at path: {csv_data.file_path} (tried: {file_path})"
                )
        
        # 여러 인코딩 시도
        encodings = ['utf-8', 'cp949', 'euc-kr', 'latin-1']
        df = None
        last_error = None
        
        for encoding in encodings:
            try:
                df = pd.read_csv(file_path, encoding=encoding)
                break
            except UnicodeDecodeError:
                continue
            except Exception as e:
                last_error = e
                continue
        
        if df is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to read CSV file. Last error: {str(last_error)}"
            )
        
        # 컬럼 존재 확인
        if request.x_column not in df.columns or request.y_column not in df.columns:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Columns not found: {request.x_column} or {request.y_column}"
            )
        
        # 데이터 추출 및 결측치 제거
        x_data = pd.to_numeric(df[request.x_column], errors='coerce')
        y_data = pd.to_numeric(df[request.y_column], errors='coerce')
        
        # 결측치가 있는 행 제거
        valid_mask = ~(x_data.isna() | y_data.isna())
        x_clean = x_data[valid_mask]
        y_clean = y_data[valid_mask]
        
        if len(x_clean) < 3:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Not enough valid data points (need at least 3)"
            )
        
        # 상관관계 계산
        if request.method.lower() == "pearson":
            correlation, p_value = stats.pearsonr(x_clean, y_clean)
        elif request.method.lower() == "spearman":
            correlation, p_value = stats.spearmanr(x_clean, y_clean)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Method must be 'pearson' or 'spearman'"
            )
        
        # 선형 회귀분석
        X = x_clean.values.reshape(-1, 1)
        y = y_clean.values
        
        reg = LinearRegression()
        reg.fit(X, y)
        
        y_pred = reg.predict(X)
        r2 = r2_score(y, y_pred)
        
        # 회귀선 데이터 생성 (시각화용)
        x_min, x_max = float(x_clean.min()), float(x_clean.max())
        x_line = np.linspace(x_min, x_max, 100)
        y_line = reg.predict(x_line.reshape(-1, 1))
        
        # 빈도 구간별 분석 (출석일수 구간별 재구매율)
        # 출석일수를 5개 구간으로 나눔
        n_bins = 5
        try:
            bins = pd.qcut(x_clean, q=n_bins, duplicates='drop')
            bin_stats = []
            for bin_name in bins.cat.categories:
                mask = bins == bin_name
                bin_x = x_clean[mask]
                bin_y = y_clean[mask]
                bin_stats.append({
                    "bin": str(bin_name),
                    "count": int(mask.sum()),
                    "x_mean": float(bin_x.mean()),
                    "x_min": float(bin_x.min()),
                    "x_max": float(bin_x.max()),
                    "y_mean": float(bin_y.mean()),
                    "y_std": float(bin_y.std()) if not pd.isna(bin_y.std()) else 0.0
                })
        except Exception as e:
            # 구간 나누기 실패 시 빈 리스트 반환
            bin_stats = []
        
        return {
            "csv_data_id": csv_data_id,
            "x_column": request.x_column,
            "y_column": request.y_column,
            "method": request.method,
            "correlation_coefficient": float(correlation),
            "p_value": float(p_value),
            "is_significant": bool(p_value < 0.05),  # numpy.bool_을 Python bool로 변환
            "regression": {
                "slope": float(reg.coef_[0]),
                "intercept": float(reg.intercept_),
                "r_squared": float(r2),
                "regression_line": {
                    "x": [float(x) for x in x_line],
                    "y": [float(y) for y in y_line]
                }
            },
            "bin_analysis": bin_stats,
            "sample_size": int(len(x_clean)),
            "data_points": {
                "x": [float(x) for x in x_clean.tolist()],
                "y": [float(y) for y in y_clean.tolist()]
            }
        }
    
    except HTTPException as he:
        # HTTPException은 그대로 전달 (CORS 미들웨어가 처리)
        raise he
    except Exception as e:
        error_trace = traceback.format_exc()
        import logging
        logger = logging.getLogger(__name__)
        logger.error(f"Error in correlation analysis: {str(e)}\n{error_trace}")
        print(f"ERROR in correlation analysis: {str(e)}")
        print(f"Traceback: {error_trace}")
        
        # 상세한 에러 정보를 포함한 HTTPException
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in correlation analysis: {str(e)}. Check server logs for details."
        )
