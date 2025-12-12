import React, { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { BarChart3, Upload, FileText, ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { sampleCSVData } from "../utils/templates";
import { projectAPI, csvAPI } from "../services/api";

export default function UploadPage() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
      toast.success("파일이 선택되었습니다!");
    } else {
      toast.error("CSV 파일만 업로드 가능합니다");
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      toast.success("파일이 선택되었습니다!");
    } else {
      toast.error("CSV 파일만 업로드 가능합니다");
    }
  };

  const parseCSV = (text: string) => {
    try {
      const lines = text.trim().split('\n');
      if (lines.length < 2) return [];

      // CSV 헤더 파싱 (따옴표 고려)
      const parseCSVLine = (line: string) => {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
          } else {
            current += char;
          }
        }
        result.push(current.trim());
        return result;
      };

      const headers = parseCSVLine(lines[0]);
      const data = [];

      for (let i = 1; i < lines.length; i++) {
        if (!lines[i].trim()) continue; // 빈 줄 건너뛰기
        
        const values = parseCSVLine(lines[i]);
        const row: any = {};
        
        headers.forEach((header, index) => {
          const value = values[index] || '';
          // 숫자인지 확인 (소수점 포함)
          const numValue = Number(value);
          row[header] = (value && !isNaN(numValue)) ? numValue : value;
        });
        
        data.push(row);
      }

      return data;
    } catch (error) {
      console.error('CSV 파싱 오류:', error);
      return [];
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("파일을 먼저 선택해주세요");
      return;
    }

    setIsUploading(true);
    
    try {
      // 1. 프로젝트 생성
      const projectName = file.name.replace('.csv', '');
      const projectResponse = await projectAPI.create(projectName, `CSV 파일: ${file.name}`);
      const project = projectResponse.data;
      
      // 프로젝트 ID를 먼저 저장 (CSV 업로드 실패해도 프로젝트는 유지)
      localStorage.setItem("currentProjectId", project.id.toString());
      
      // 2. CSV 파일 업로드
      const csvResponse = await csvAPI.upload(project.id, file);
      const csvData = csvResponse.data;
      
      // 3. 성공 시 데이터를 localStorage에도 저장 (호환성을 위해)
      localStorage.setItem("currentCsvDataId", csvData.id.toString());
      localStorage.setItem("uploadedFileName", file.name);
      
      // 샘플 데이터를 localStorage에 저장 (미리보기용)
      if (csvData.sample_data && csvData.sample_data.length > 0) {
        localStorage.setItem("csvData", JSON.stringify(csvData.sample_data));
        
        // 컬럼 정보 추출
        const columns = csvData.columns.map((col: string) => {
          const type = csvData.data_types[col]?.includes('int') || csvData.data_types[col]?.includes('float') ? '숫자' : '텍스트';
          return { name: col, type, nullable: false };
        });
        localStorage.setItem("csvColumns", JSON.stringify(columns));
      }
      
      toast.success("파일 업로드 완료!");
      navigate("/preview");
      
    } catch (error: any) {
      console.error("업로드 실패:", error);
      
      // 에러 메시지 표시
      const errorMessage = error.response?.data?.detail || error.message || "파일 업로드 중 오류가 발생했습니다";
      toast.error(`업로드 실패: ${errorMessage}`);
      
      // 프로젝트 ID는 유지 (이미 생성됨)
      // 백엔드 실패 시 기존 방식으로 fallback
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const parsedData = parseCSV(text);
        
        if (parsedData.length === 0) {
          toast.error("파일을 파싱할 수 없습니다");
          setIsUploading(false);
          return;
        }

        // 컬럼 정보 추출
        const firstRow = parsedData[0];
        const columns = Object.keys(firstRow).map(key => {
          const value = firstRow[key];
          const type = typeof value === 'number' ? '숫자' : '텍스트';
          return { name: key, type, nullable: false };
        });

        // localStorage에 저장
        localStorage.setItem("uploadedFileName", file.name);
        localStorage.setItem("csvData", JSON.stringify(parsedData));
        localStorage.setItem("csvColumns", JSON.stringify(columns));
        
        setIsUploading(false);
        toast.success("파일 업로드 완료! (로컬 모드)");
        navigate("/preview");
      };

      reader.onerror = () => {
        toast.error("파일을 읽는 중 오류가 발생했습니다");
        setIsUploading(false);
      };

      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div 
              className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate("/")}
            >
              <BarChart3 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <span className="text-2xl font-bold text-gray-900 dark:text-white">Graph-It</span>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            대시보드
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 py-8 max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-blue-600 dark:bg-blue-500 text-white rounded-full flex items-center justify-center mb-2">
                1
              </div>
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">CSV 업로드</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full flex items-center justify-center mb-2">
                2
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">데이터 확인</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full flex items-center justify-center mb-2">
                3
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">분석 선택</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 dark:bg-gray-700 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full flex items-center justify-center mb-2">
                4
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">그래프 생성</span>
            </div>
          </div>
        </div>

        <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
          <CardHeader>
            <CardTitle>CSV 파일 업로드</CardTitle>
            <CardDescription>
              분석할 데이터가 포함된 CSV 파일을 업로드하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-all ${
                isDragging
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 bg-white dark:bg-gray-800"
              }`}
            >
              <div className="flex flex-col items-center space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  file ? "bg-green-100 dark:bg-green-900/30" : "bg-gray-100 dark:bg-gray-700"
                }`}>
                  {file ? (
                    <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
                  ) : (
                    <Upload className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                  )}
                </div>
                
                {file ? (
                  <div className="space-y-2">
                    <p className="font-medium text-gray-900 dark:text-white">{file.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setFile(null)}
                    >
                      다른 파일 선택
                    </Button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                        파일을 여기에 드래그하거나
                      </p>
                      <label className="cursor-pointer">
                        <span className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                          클릭하여 선택
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".csv"
                          onChange={handleFileSelect}
                        />
                      </label>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      CSV 형식만 지원합니다 (최대 10MB)
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Sample Files */}
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-3">샘플 파일로 시작하기</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { name: "매출 데이터", desc: "월별 카테고리별 매출", key: "sales" },
                  { name: "사용자 통계", desc: "일별 사용자 행동 분석", key: "users" },
                  { name: "제품 목록", desc: "제품별 가격 및 재고", key: "products" },
                  { name: "시간대별 트래픽", desc: "웹사이트 방문자 통계", key: "traffic" }
                ].map((sample, index) => (
                  <div
                    key={index}
                    className="flex items-center space-x-3 p-3 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800 cursor-pointer transition-colors"
                    onClick={() => {
                      const sampleData = sampleCSVData[sample.key];
                      if (sampleData) {
                        // CSV Blob 생성
                        const blob = new Blob([sampleData.csv], { type: "text/csv" });
                        const sampleFile = new File([blob], `${sample.name}.csv`, { type: "text/csv" });
                        setFile(sampleFile);
                        toast.success(`${sample.name} 샘플 파일을 선택했습니다`);
                      }
                    }}
                  >
                    <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{sample.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{sample.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upload Button */}
            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate("/dashboard")}
              >
                취소
              </Button>
              <Button
                onClick={handleUpload}
                disabled={!file || isUploading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isUploading ? "업로드 중..." : "다음 단계"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
