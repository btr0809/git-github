#!/usr/bin/env python3
"""
postgres 데이터베이스에 테이블 생성 스크립트
Python 모델 기반으로 테이블을 자동 생성합니다.
"""

import sys
import os
from pathlib import Path

# 프로젝트 루트를 경로에 추가
sys.path.insert(0, str(Path(__file__).parent))

from sqlalchemy import create_engine
from app.core.database import Base
from app.models.user import User
from app.models.project import Project
from app.models.csv_data import CSVData
from app.models.chart import Chart

# postgres 데이터베이스 연결 (포트 6374, 비밀번호 0809)
DATABASE_URL = "postgresql://postgres:0809@localhost:6374/postgres"

def init_database():
    """데이터베이스 테이블 생성"""
    print("\n" + "=" * 70)
    print("🗄️  postgres 데이터베이스 테이블 생성")
    print("=" * 70)
    print(f"📊 데이터베이스 URL: postgresql://postgres:***@localhost:6374/postgres")
    print()
    
    try:
        # 엔진 생성
        engine = create_engine(DATABASE_URL, pool_pre_ping=True)
        
        print("📋 테이블 생성 중...")
        
        # 모든 테이블 생성
        Base.metadata.create_all(bind=engine)
        
        print("\n✅ 다음 테이블들이 생성되었습니다:")
        
        # 생성된 테이블 목록 확인
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        
        required_tables = ['users', 'projects', 'csv_data', 'charts']
        
        for table_name in sorted(tables):
            if table_name in required_tables:
                print(f"   ✅ {table_name}")
                
                # 테이블의 컬럼 정보 출력
                columns = inspector.get_columns(table_name)
                column_names = [col['name'] for col in columns]
                print(f"      컬럼: {', '.join(column_names[:5])}{'...' if len(column_names) > 5 else ''}")
        
        print("\n" + "=" * 70)
        print("🎉 데이터베이스 테이블 생성 완료!")
        print("=" * 70)
        print("\n💡 DBeaver에서 확인하세요:")
        print(f"   - Host: localhost")
        print(f"   - Port: 6374")
        print(f"   - Database: postgres")
        print(f"   - Username: postgres")
        print(f"   - Password: 0809")
        print("\n📝 생성된 테이블:")
        print("   - users (사용자)")
        print("   - projects (프로젝트)")
        print("   - csv_data (CSV 데이터)")
        print("   - charts (차트)")
        print("=" * 70 + "\n")
        
    except Exception as e:
        print(f"\n❌ 오류 발생: {e}")
        import traceback
        traceback.print_exc()
        print("\n💡 확인사항:")
        print("   - PostgreSQL 서비스가 실행 중인지 확인")
        print("   - 포트 6374가 올바른지 확인")
        print("   - 비밀번호가 0809인지 확인")
        print("   - postgres 데이터베이스가 존재하는지 확인")
        sys.exit(1)

if __name__ == "__main__":
    init_database()


