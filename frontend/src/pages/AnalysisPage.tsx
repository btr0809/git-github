import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { BarChart3, ArrowLeft, ArrowRight, LineChart, PieChart, BarChart, TrendingUp, Edit2, Upload, FileText, AlertCircle, Filter, Save, X, Sparkles, CheckCircle2, ScatterChart } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { chartAPI, projectAPI, csvAPI } from "../services/api";

// 차트 유형 정의 (컴포넌트 외부)
const chartTypes = [
  { value: "line", label: "라인 차트", icon: LineChart, desc: "시간에 따른 변화 추이" },
  { value: "bar", label: "바 차트", icon: BarChart, desc: "카테고리별 비교" },
  { value: "pie", label: "파이 차트", icon: PieChart, desc: "비율 분포 시각화" },
  { value: "area", label: "영역 차트", icon: TrendingUp, desc: "누적 변화 표현" },
  { value: "scatter", label: "산점도", icon: ScatterChart, desc: "두 변수 간 상관관계 분석" }
];

// CSV 파일 선택 컴포넌트
function CSVFileSelector() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.name.endsWith('.csv')) {
      toast.error("CSV 파일만 업로드 가능합니다");
      return;
    }

    setIsUploading(true);
    try {
      // 프로젝트 생성 또는 기존 프로젝트 사용
      let projectId = localStorage.getItem("currentProjectId");
      if (!projectId) {
        const projectName = file.name.replace('.csv', '');
        const projectResponse = await projectAPI.create(projectName, `CSV 파일: ${file.name}`);
        projectId = projectResponse.data.id.toString();
        localStorage.setItem("currentProjectId", projectId);
      }

      // CSV 파일 업로드
      const csvResponse = await csvAPI.upload(parseInt(projectId), file);
      const csvData = csvResponse.data;

      // localStorage에 저장
      localStorage.setItem("currentCsvDataId", csvData.id.toString());
      localStorage.setItem("uploadedFileName", file.name);

      if (csvData.sample_data && csvData.sample_data.length > 0) {
        localStorage.setItem("csvData", JSON.stringify(csvData.sample_data));
        
        const columns = csvData.columns.map((col: string) => {
          const type = csvData.data_types[col]?.includes('int') || csvData.data_types[col]?.includes('float') ? '숫자' : '텍스트';
          return { name: col, type, nullable: false };
        });
        localStorage.setItem("csvColumns", JSON.stringify(columns));
      }

      toast.success("CSV 파일이 업로드되었습니다!");
      window.location.reload(); // 페이지 새로고침하여 컬럼 업데이트
    } catch (error: any) {
      console.error("CSV 업로드 실패:", error);
      toast.error(`업로드 실패: ${error.response?.data?.detail || error.message}`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleFileSelect}
        className="hidden"
        id="csv-file-selector"
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
      >
        {isUploading ? "업로드 중..." : "CSV 파일 선택"}
      </Button>
    </div>
  );
}

export default function AnalysisPage() {
  const navigate = useNavigate();
  const [chartType, setChartType] = useState("line");
  const [xAxis, setXAxis] = useState("");
  const [yAxis, setYAxis] = useState("");
  const [groupBy, setGroupBy] = useState("none");
  const [error, setError] = useState<string | null>(null);
  
  // 직접 입력 모드
  const [xAxisManual, setXAxisManual] = useState(false);
  const [yAxisManual, setYAxisManual] = useState(false);
  const [groupByManual, setGroupByManual] = useState(false);
  const [xAxisInput, setXAxisInput] = useState("");
  const [yAxisInput, setYAxisInput] = useState("");
  const [groupByInput, setGroupByInput] = useState("");
  
  // 필터링 상태 (11번)
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    dateRange?: { start?: string; end?: string };
    columnFilters?: { [key: string]: { operator: string; value: string } };
  }>({});
  
  // 템플릿 저장 상태 (14번)
  const [saveTemplateDialogOpen, setSaveTemplateDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [savedTemplates, setSavedTemplates] = useState<any[]>([]);
  const [showSavedTemplates, setShowSavedTemplates] = useState(false);
  
  // 추천 시스템 상태
  const [recommendations, setRecommendations] = useState<{
    chartType?: string;
    xAxis?: string;
    yAxis?: string;
    groupBy?: string;
    reason?: string;
    detailedReason?: string;
  } | null>(null);
  const [showRecommendations, setShowRecommendations] = useState(true);
  
  // 저장된 템플릿 불러오기
  React.useEffect(() => {
    const templates = JSON.parse(localStorage.getItem("savedChartTemplates") || "[]");
    setSavedTemplates(templates);
  }, []);
  
  // CSV 데이터 분석 및 추천 생성
  React.useEffect(() => {
    const csvColumnsStr = localStorage.getItem("csvColumns");
    if (!csvColumnsStr) {
      setRecommendations(null);
      return;
    }
    
    let columns: any[] = [];
    try {
      columns = JSON.parse(csvColumnsStr);
    } catch (e) {
      setRecommendations(null);
      return;
    }
    
    if (columns.length === 0) {
      setRecommendations(null);
      return;
    }
    
    const csvDataStr = localStorage.getItem("csvData");
    if (!csvDataStr) {
      setRecommendations(null);
      return;
    }
    
    try {
      const data = JSON.parse(csvDataStr);
      if (data.length === 0) {
        setRecommendations(null);
        return;
      }
      
      // 숫자 컬럼과 텍스트 컬럼 분리
      const numericCols = columns.filter((col: any) => col.type === "숫자");
      const textCols = columns.filter((col: any) => col.type === "텍스트");
      
      // 데이터 분석
      const analysis = analyzeData(data, columns, numericCols, textCols);
      
      // 추천 생성
      const recommendation = generateRecommendation(analysis);
      setRecommendations(recommendation);
    } catch (error) {
      console.error("데이터 분석 오류:", error);
      setRecommendations(null);
    }
  }, []);
  
  // 데이터 분석 함수 (개선된 버전)
  const analyzeData = (data: any[], columns: any[], numericCols: any[], textCols: any[]) => {
    const analysis: any = {
      totalRows: data.length,
      numericColumns: numericCols,
      textColumns: textCols,
      allColumns: columns,
      hasDateColumn: false,
      hasCategoryColumn: false,
      dateColumn: null,
      categoryColumn: null,
      uniqueValuesCount: {} as { [key: string]: number },
      dataTypes: {} as { [key: string]: string },
      numericColumnCount: numericCols.length,
      textColumnCount: textCols.length
    };
    
    // 각 컬럼 상세 분석
    columns.forEach((col: any) => {
      const values = data.map(row => row[col.name]).filter(v => v !== null && v !== undefined);
      const uniqueValues = new Set(values);
      analysis.uniqueValuesCount[col.name] = uniqueValues.size;
      
      // 날짜/시간 패턴 감지 (텍스트, 숫자 모두 확인)
      const datePattern = /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|^\d{4}[-\/]\d{1,2}|^\d{1,2}[월년]|^\d{4}년|date|time|날짜|시간|timestamp/i;
      const isDateInName = datePattern.test(col.name);
      const hasDateValues = values.some(v => {
        const str = String(v);
        return datePattern.test(str) || 
               /^\d{4}-\d{2}-\d{2}/.test(str) ||
               /^\d{4}\/\d{2}\/\d{2}/.test(str);
      });
      
      if ((isDateInName || hasDateValues) && !analysis.hasDateColumn) {
        analysis.hasDateColumn = true;
        analysis.dateColumn = col.name;
      }
      
      // 카테고리 패턴 감지 (고유값이 적고 데이터 개수 대비 적절한 경우)
      // 카테고리는 2개 이상, 전체 데이터의 50% 이하, 최대 20개까지
      if (uniqueValues.size >= 2 && uniqueValues.size <= Math.min(20, Math.floor(data.length / 2))) {
        if (!analysis.hasCategoryColumn || 
            (uniqueValues.size < analysis.uniqueValuesCount[analysis.categoryColumn])) {
          analysis.hasCategoryColumn = true;
          analysis.categoryColumn = col.name;
        }
      }
    });
    
    return analysis;
  };
  
  // 추천 생성 함수 (정교한 버전)
  const generateRecommendation = (analysis: any) => {
    const recommendation: any = {
      chartType: "line",
      xAxis: "",
      yAxis: "",
      groupBy: "none",
      reason: "",
      detailedReason: ""
    };
    
    // 우선순위 1: 날짜/시간 데이터가 있는 경우
    if (analysis.hasDateColumn && analysis.numericColumns.length > 0) {
      recommendation.xAxis = analysis.dateColumn;
      recommendation.yAxis = analysis.numericColumns[0].name;
      
      // 라인 vs 영역 차트 결정
      // 라인 차트: 추세 변화를 보여주는 데 적합 (데이터 포인트가 적거나, 단일 지표)
      // 영역 차트: 누적된 양/볼륨을 보여주는 데 적합 (데이터 포인트가 많거나, 여러 시계열)
      
      // 데이터 포인트 기준: 15개 이하는 라인 (추세 변화에 집중), 15개 이상은 영역 (누적 양에 집중)
      // 또한 숫자 컬럼이 여러 개면 누적 영역 차트 고려
      if (analysis.totalRows <= 15) {
        recommendation.chartType = "line";
        recommendation.reason = "시간에 따른 변화 추이를 분석하기에 적합한 라인 차트입니다.";
        recommendation.detailedReason = `데이터 포인트가 ${analysis.totalRows}개로 적절하여 추세 변화를 명확히 보여줄 수 있습니다. 라인 차트는 시간에 따른 값의 증가/감소 패턴을 한눈에 파악하기에 최적입니다.`;
      } else if (analysis.numericColumnCount > 1) {
        // 여러 시계열 데이터일 때 누적 영역 차트
        recommendation.chartType = "area";
        recommendation.reason = "여러 지표의 누적 변화를 보여주는 영역 차트입니다.";
        recommendation.detailedReason = `데이터 포인트가 ${analysis.totalRows}개이고 숫자 컬럼이 ${analysis.numericColumnCount}개로, 여러 시계열 데이터의 누적된 양/볼륨을 시각화하기에 적합합니다. 영역 차트는 각 지표의 기여도를 누적하여 보여줍니다.`;
      } else {
        recommendation.chartType = "area";
        recommendation.reason = "시간에 따른 누적 변화를 보여주는 영역 차트입니다.";
        recommendation.detailedReason = `데이터 포인트가 ${analysis.totalRows}개로 충분하여 누적된 양/볼륨을 효과적으로 표현할 수 있습니다. 영역 차트는 시간에 따른 데이터의 누적 변화량을 강조합니다.`;
      }
    }
    // 우선순위 2: 카테고리 데이터가 있는 경우
    else if (analysis.hasCategoryColumn && analysis.numericColumns.length > 0) {
      const uniqueCount = analysis.uniqueValuesCount[analysis.categoryColumn] || 0;
      recommendation.xAxis = analysis.categoryColumn;
      recommendation.yAxis = analysis.numericColumns[0].name;
      
      // 파이 차트 기준: 카테고리 개수 7개 이하, 숫자 컬럼 1개, 전체 비율 분포를 볼 때 적합
      // 비교가 중요하거나 카테고리가 많으면 바 차트
      if (uniqueCount >= 2 && uniqueCount <= 7 && analysis.numericColumnCount === 1) {
        recommendation.chartType = "pie";
        recommendation.reason = "전체 비율 분포를 보여주는 파이 차트입니다.";
        recommendation.detailedReason = `카테고리가 ${uniqueCount}개로 적절하며, 전체에서의 비율 분포를 한눈에 파악하기에 최적입니다. 파이 차트는 각 카테고리가 전체에서 차지하는 비중을 직관적으로 보여줍니다.`;
      } else {
        // 바 차트: 비교가 중요하거나 카테고리가 많은 경우
        recommendation.chartType = "bar";
        if (uniqueCount > 7) {
          recommendation.reason = "카테고리별 값을 비교하기에 적합한 바 차트입니다.";
          recommendation.detailedReason = `카테고리가 ${uniqueCount}개로 많아 파이 차트보다 바 차트가 적합합니다. 바 차트는 각 카테고리의 값을 수직으로 비교하여 상대적인 크기를 쉽게 파악할 수 있습니다.`;
        } else {
          recommendation.reason = "카테고리별 값을 비교하기에 적합한 바 차트입니다.";
          recommendation.detailedReason = `카테고리 간 정확한 값 비교가 중요하므로 바 차트를 추천합니다. 바 차트는 각 카테고리의 수치를 수직으로 비교하여 차이를 명확하게 보여줍니다.`;
        }
        
        // 그룹화 가능한 경우
        if (analysis.textColumns.length > 1) {
          const groupByColumn = analysis.textColumns.find((col: any) => 
            col.name !== analysis.categoryColumn && 
            analysis.uniqueValuesCount[col.name] >= 2 &&
            analysis.uniqueValuesCount[col.name] <= 10
          );
          if (groupByColumn) {
            const groupCount = analysis.uniqueValuesCount[groupByColumn.name];
            recommendation.groupBy = groupByColumn.name;
            recommendation.reason += ` (그룹화: ${groupByColumn.name})`;
            recommendation.detailedReason += ` 추가로 '${groupByColumn.name}' 컬럼으로 그룹화하면 각 카테고리 내에서 ${groupCount}개의 세부 그룹을 색상으로 구분하여 비교할 수 있습니다.`;
          }
        }
      }
    }
    // 우선순위 3: 텍스트와 숫자 컬럼이 있는 경우
    else if (analysis.textColumns.length > 0 && analysis.numericColumns.length > 0) {
      recommendation.chartType = "bar";
      recommendation.yAxis = analysis.numericColumns[0].name;
      
      // X축 선택: 여러 텍스트 컬럼 중 가장 적합한 것 선택
      // 우선순위: 1) 고유값이 적은 것 (2-20개), 2) 고유값이 가장 적은 것
      const candidateColumns = analysis.textColumns.filter((col: any) => {
        const uniqueCount = analysis.uniqueValuesCount[col.name] || 0;
        return uniqueCount >= 2 && uniqueCount <= 20;
      });
      
      if (candidateColumns.length > 0) {
        // 고유값이 가장 적은 컬럼 선택 (카테고리에 가장 적합)
        const bestColumn = candidateColumns.reduce((best: any, col: any) => {
          const bestCount = analysis.uniqueValuesCount[best?.name] || Infinity;
          const currentCount = analysis.uniqueValuesCount[col.name];
          return currentCount < bestCount ? col : best;
        });
        recommendation.xAxis = bestColumn.name;
        recommendation.reason = "텍스트와 숫자 데이터 비교를 위한 바 차트입니다.";
        recommendation.detailedReason = `'${bestColumn.name}' 컬럼을 X축으로 사용하여 ${analysis.uniqueValuesCount[bestColumn.name]}개의 카테고리별로 숫자 값을 비교할 수 있습니다.`;
      } else {
        // 적합한 텍스트 컬럼이 없으면 첫 번째 텍스트 컬럼 사용
        recommendation.xAxis = analysis.textColumns[0].name;
        recommendation.reason = "텍스트와 숫자 데이터 비교를 위한 바 차트입니다.";
        recommendation.detailedReason = `'${analysis.textColumns[0].name}' 컬럼을 X축으로 사용하여 카테고리별 숫자 값을 비교할 수 있습니다.`;
      }
    }
    // 우선순위 4: 숫자 컬럼만 있는 경우 (X축도 숫자 가능)
    else if (analysis.numericColumns.length >= 2) {
      recommendation.chartType = "line";
      recommendation.xAxis = analysis.numericColumns[0].name;
      recommendation.yAxis = analysis.numericColumns[1].name;
      recommendation.reason = "두 숫자 변수 간의 관계를 보여주는 라인 차트입니다.";
      recommendation.detailedReason = `숫자 컬럼 간의 관계를 시각화하기 위해 '${analysis.numericColumns[0].name}'을 X축, '${analysis.numericColumns[1].name}'을 Y축으로 사용합니다.`;
    }
    // 우선순위 5: 숫자 컬럼 1개만 있는 경우
    else if (analysis.numericColumns.length === 1) {
      recommendation.chartType = "bar";
      recommendation.xAxis = "index";
      recommendation.yAxis = analysis.numericColumns[0].name;
      recommendation.reason = "숫자 데이터를 시각화하기 위한 기본 바 차트입니다.";
      recommendation.detailedReason = `숫자 컬럼이 1개만 있어 데이터 인덱스를 X축으로 사용합니다. 각 데이터 포인트의 값을 비교할 수 있습니다.`;
    }
    // 우선순위 6: 날짜 컬럼이 있지만 숫자 컬럼이 없는 경우
    else if (analysis.hasDateColumn) {
      recommendation.chartType = "bar";
      recommendation.xAxis = analysis.dateColumn;
      recommendation.yAxis = analysis.dateColumn;
      recommendation.reason = "날짜 데이터를 시각화하기 위한 기본 차트입니다.";
      recommendation.detailedReason = "날짜 컬럼이 있지만 숫자 컬럼이 없어 기본 설정을 사용합니다. 숫자 컬럼이 있다면 더 의미있는 차트를 생성할 수 있습니다.";
    }
    
    // 추천 이유가 없으면 기본 메시지
    if (!recommendation.reason) {
      recommendation.reason = "데이터를 시각화하기 위한 기본 차트입니다.";
      recommendation.detailedReason = "데이터 구조를 분석한 결과, 위 설정이 가장 적합합니다.";
    }
    
    return recommendation;
  };
  
  // 추천 적용 함수
  const applyRecommendation = () => {
    if (!recommendations) return;
    
    setChartType(recommendations.chartType || "line");
    if (recommendations.xAxis) setXAxis(recommendations.xAxis);
    if (recommendations.yAxis) setYAxis(recommendations.yAxis);
    if (recommendations.groupBy) setGroupBy(recommendations.groupBy);
    setXAxisManual(false);
    setYAxisManual(false);
    setGroupByManual(false);
    
    toast.success("추천 설정이 적용되었습니다!");
  };

  // CSV 컬럼 정보 불러오기
  const csvColumnsStr = localStorage.getItem("csvColumns");
  let columns: any[] = [];
  try {
    columns = csvColumnsStr ? JSON.parse(csvColumnsStr) : [];
  } catch (e) {
    console.error("CSV 컬럼 파싱 오류:", e);
    columns = [];
  }

  // 숫자 컬럼과 텍스트 컬럼 분리
  const numericColumns = columns.filter((col: any) => col.type === "숫자");
  const textColumns = columns.filter((col: any) => col.type === "텍스트");
  const allColumns = columns;

  // 템플릿 설정이 있는지 확인하고 적용 (차트 유형만 자동 선택)
  React.useEffect(() => {
    const templateConfigStr = localStorage.getItem("templateConfig");
    if (templateConfigStr) {
      try {
        const templateConfig = JSON.parse(templateConfigStr);
        
        // 차트 유형만 자동 선택
        if (templateConfig.chartType) {
          setChartType(templateConfig.chartType);
        }
        
        // X축과 Y축은 사용자 CSV의 컬럼에서 선택 가능하도록
        // 템플릿의 제안 컬럼명이 사용자 CSV에 있으면 기본값으로 설정, 없으면 기본값 사용
        if (columns.length > 0) {
          // X축: 템플릿 제안 컬럼이 있으면 사용, 없으면 첫 번째 텍스트 컬럼
          const suggestedXAxis = templateConfig.suggestedXAxis;
          if (suggestedXAxis) {
            const xAxisExists = columns.some((col: any) => col.name === suggestedXAxis);
            if (xAxisExists) {
              setXAxis(suggestedXAxis);
            } else {
              const defaultX = textColumns.length > 0 ? textColumns[0].name : columns[0].name;
              if (defaultX) setXAxis(defaultX);
            }
          }
          
          // Y축: 템플릿 제안 컬럼이 있으면 사용, 없으면 첫 번째 숫자 컬럼
          const suggestedYAxis = templateConfig.suggestedYAxis;
          if (suggestedYAxis) {
            const yAxisExists = columns.some((col: any) => col.name === suggestedYAxis);
            if (yAxisExists) {
              setYAxis(suggestedYAxis);
            } else {
              if (numericColumns.length > 0) {
                setYAxis(numericColumns[0].name);
              }
            }
          }
          
          // 그룹화: 템플릿 제안 컬럼이 있으면 사용, 없으면 "none"
          const suggestedGroupBy = templateConfig.suggestedGroupBy;
          if (suggestedGroupBy && suggestedGroupBy !== "none") {
            const groupByExists = columns.some((col: any) => col.name === suggestedGroupBy);
            if (groupByExists) {
              setGroupBy(suggestedGroupBy);
            } else {
              setGroupBy("none");
            }
          } else {
            setGroupBy("none");
          }
        }
        
        // 템플릿 설정 사용 후 삭제 (한 번만 적용)
        localStorage.removeItem("templateConfig");
        
        // 템플릿 적용 알림
        if (templateConfig.templateName) {
          setTimeout(() => {
            toast.success(`"${templateConfig.templateName}" 템플릿이 적용되었습니다! 차트 유형이 선택되었고, X/Y축과 그룹화는 변경 가능합니다.`);
          }, 100);
        }
      } catch (error) {
        console.error("템플릿 설정 파싱 실패:", error);
        localStorage.removeItem("templateConfig");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 초기값 설정 (컬럼이 로드되고 템플릿 설정이 없을 때)
  React.useEffect(() => {
    const templateConfigStr = localStorage.getItem("templateConfig");
    if (templateConfigStr) return; // 템플릿 설정이 있으면 스킵
    
    if (columns.length > 0 && !xAxis) {
      // X축 기본값: 첫 번째 텍스트 컬럼 또는 첫 번째 컬럼
      const defaultX = textColumns.length > 0 ? textColumns[0].name : columns[0].name;
      setXAxis(defaultX);
    }
    if (numericColumns.length > 0 && !yAxis) {
      // Y축 기본값: 첫 번째 숫자 컬럼
      setYAxis(numericColumns[0].name);
    }
  }, [columns, numericColumns, textColumns, xAxis, yAxis]);

  // 필터 적용 함수 (11번)
  const applyFilters = (data: any[]): any[] => {
    let filteredData = [...data];
    
    // 날짜 범위 필터
    if (filters.dateRange?.start || filters.dateRange?.end) {
      const dateColumn = textColumns.find((col: any) => 
        col.name.toLowerCase().includes('date') || 
        col.name.toLowerCase().includes('날짜') || 
        col.name.toLowerCase().includes('time')
      );
      
      if (dateColumn) {
        filteredData = filteredData.filter((item: any) => {
          const dateValue = item[dateColumn.name];
          if (!dateValue) return false;
          
          const dateStr = typeof dateValue === 'string' ? dateValue : dateValue.toString();
          
          if (filters.dateRange.start && dateStr < filters.dateRange.start) return false;
          if (filters.dateRange.end && dateStr > filters.dateRange.end) return false;
          return true;
        });
      }
    }
    
    // 컬럼별 조건부 필터
    if (filters.columnFilters) {
      Object.entries(filters.columnFilters).forEach(([column, filter]) => {
        if (filter.operator && filter.value) {
          const filterValue = parseFloat(filter.value);
          if (!isNaN(filterValue)) {
            filteredData = filteredData.filter((item: any) => {
              const itemValue = parseFloat(item[column]);
              if (isNaN(itemValue)) return false;
              
              switch (filter.operator) {
                case ">": return itemValue > filterValue;
                case "<": return itemValue < filterValue;
                case ">=": return itemValue >= filterValue;
                case "<=": return itemValue <= filterValue;
                case "==": return itemValue === filterValue;
                default: return true;
              }
            });
          }
        }
      });
    }
    
    return filteredData;
  };

  const handleGenerate = async () => {
    // 직접 입력 모드일 경우 입력값 사용
    const finalXAxis = xAxisManual ? xAxisInput : xAxis;
    const finalYAxis = yAxisManual ? yAxisInput : yAxis;
    const finalGroupBy = groupByManual ? groupByInput : groupBy;
    
    if (!chartType || !finalXAxis || !finalYAxis) {
      toast.error("모든 옵션을 선택해주세요");
      return;
    }

    try {
      // 현재 프로젝트 ID 가져오기
      const projectId = localStorage.getItem("currentProjectId");
      if (!projectId) {
        toast.error("프로젝트 정보가 없습니다. CSV 파일을 다시 업로드해주세요.");
        navigate("/upload");
        return;
      }

      // 필터 적용 (필터가 있으면 적용된 데이터를 localStorage에 저장)
      const csvDataStr = localStorage.getItem("csvData");
      if (csvDataStr && (filters.dateRange || filters.columnFilters)) {
        const originalData = JSON.parse(csvDataStr);
        const filteredData = applyFilters(originalData);
        localStorage.setItem("csvData", JSON.stringify(filteredData));
        toast.success(`필터가 적용되었습니다. (${filteredData.length}개 행)`);
      }

      // 차트 설정 구성
      const chartConfig = {
        chartType,
        xAxis: finalXAxis,
        yAxis: finalYAxis,
        groupBy: finalGroupBy,
        filters: Object.keys(filters).length > 0 ? filters : undefined
      };

      // 백엔드에 차트 생성 요청
      const chartResponse = await chartAPI.create(
        parseInt(projectId),
        `${chartTypes.find(t => t.value === chartType)?.label} - ${finalXAxis} vs ${finalYAxis}`,
        chartType,
        chartConfig
      );

      const chart = chartResponse.data;

      // 성공 시 localStorage에도 저장 (호환성을 위해)
      localStorage.setItem("chartConfig", JSON.stringify(chartConfig));
      localStorage.setItem("currentChartId", chart.id.toString());

      toast.success("그래프 생성 중...");
      navigate(`/result/${chart.id}`);

    } catch (error: any) {
      console.error("차트 생성 실패:", error);
      
      // 백엔드 실패 시 기존 방식으로 fallback
      const chartConfig = {
        chartType,
        xAxis: finalXAxis,
        yAxis: finalYAxis,
        groupBy: finalGroupBy
      };

      localStorage.setItem("chartConfig", JSON.stringify(chartConfig));
      toast.success("그래프 생성 중... (로컬 모드)");
      navigate("/result");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/preview")}>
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
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-300">오류: {error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setError(null)}
              className="mt-2"
            >
              닫기
            </Button>
          </div>
        )}
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 dark:bg-green-500 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">CSV 업로드</span>
            </div>
            <div className="flex-1 h-1 bg-green-600 dark:bg-green-500 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 dark:bg-green-500 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600 dark:text-green-400">데이터 확인</span>
            </div>
            <div className="flex-1 h-1 bg-blue-600 dark:bg-blue-500 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-blue-600 dark:bg-blue-500 text-white rounded-full flex items-center justify-center mb-2">
                3
              </div>
              <span className="text-sm font-medium text-blue-600 dark:text-blue-400">분석 선택</span>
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
            <CardTitle>분석 옵션 선택</CardTitle>
            <CardDescription>
              데이터를 어떻게 시각화할지 선택하세요
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* CSV 파일 선택 섹션 */}
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="font-medium text-blue-900 dark:text-blue-300">
                      현재 CSV 파일: {localStorage.getItem("uploadedFileName") || "없음"}
                    </p>
                    {columns.length > 0 && (
                      <p className="text-sm text-blue-700 dark:text-blue-400">
                        {columns.length}개의 컬럼이 로드되었습니다
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <CSVFileSelector />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/upload")}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    새 파일 업로드
                  </Button>
                </div>
              </div>
            </div>

            {/* AI 추천 시스템 */}
            {recommendations && showRecommendations && columns.length > 0 && (
              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      <CardTitle className="text-purple-900 dark:text-purple-300">AI 추천 설정</CardTitle>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowRecommendations(false)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardDescription className="text-purple-700 dark:text-purple-400">
                    CSV 데이터를 분석하여 최적의 차트 설정을 추천합니다
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        {recommendations.reason}
                      </p>
                      {recommendations.detailedReason && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                          {recommendations.detailedReason}
                        </p>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">차트 유형:</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                          {chartTypes.find(t => t.value === recommendations.chartType)?.label || recommendations.chartType}
                        </span>
                      </div>
                      {recommendations.xAxis && (
                        <div className="flex items-center space-x-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">X축:</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {recommendations.xAxis}
                          </span>
                        </div>
                      )}
                      {recommendations.yAxis && (
                        <div className="flex items-center space-x-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">Y축:</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {recommendations.yAxis}
                          </span>
                        </div>
                      )}
                      {recommendations.groupBy && recommendations.groupBy !== "none" && (
                        <div className="flex items-center space-x-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">그룹화:</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {recommendations.groupBy}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button
                    onClick={applyRecommendation}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    추천 설정 적용하기
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* 컬럼이 없을 때 경고 메시지 */}
            {columns.length === 0 && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-yellow-800 dark:text-yellow-300 font-medium mb-1">
                      CSV 파일이 필요합니다
                    </p>
                    <p className="text-yellow-700 dark:text-yellow-400 text-sm mb-3">
                      데이터를 분석하려면 먼저 CSV 파일을 업로드해야 합니다.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate("/upload")}
                >
                  CSV 업로드하러 가기
                </Button>
                  </div>
                </div>
              </div>
            )}

            {/* 추천 숨김 상태일 때 다시 보이게 하는 버튼 */}
            {recommendations && !showRecommendations && columns.length > 0 && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => setShowRecommendations(true)}
                  className="border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                >
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI 추천 다시 보기
                </Button>
              </div>
            )}

            {/* 저장된 템플릿 (14번) */}
            {savedTemplates && savedTemplates.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>저장된 템플릿</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowSavedTemplates(!showSavedTemplates)}
                  >
                    {showSavedTemplates ? "숨기기" : "보기"}
                  </Button>
                </div>
                {showSavedTemplates && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {savedTemplates.map((template: any) => {
                      const chartTypeLabel = chartTypes.find(t => t.value === template.chartType)?.label || template.chartType || "차트";
                      return (
                        <Card
                          key={template.id}
                          className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                          onClick={() => {
                            setChartType(template.chartType || "line");
                            setXAxis(template.xAxis || "");
                            setYAxis(template.yAxis || "");
                            setGroupBy(template.groupBy || "none");
                            setXAxisManual(false);
                            setYAxisManual(false);
                            setGroupByManual(false);
                            toast.success(`"${template.name}" 템플릿이 적용되었습니다!`);
                          }}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium text-sm">{template.name || "템플릿"}</p>
                                <p className="text-xs text-gray-500">
                                  {chartTypeLabel}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updated = savedTemplates.filter((t: any) => t.id !== template.id);
                                  setSavedTemplates(updated);
                                  localStorage.setItem("savedChartTemplates", JSON.stringify(updated));
                                  toast.success("템플릿이 삭제되었습니다");
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            
            {/* Chart Type Selection */}
            <div>
              <Label className="mb-4 block">차트 유형</Label>
              <RadioGroup value={chartType} onValueChange={setChartType}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {chartTypes.map((type) => {
                    const IconComponent = type.icon;
                    return (
                      <div
                        key={type.value}
                        className={`relative p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          chartType === type.value
                            ? "border-blue-600 dark:border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800"
                        }`}
                        onClick={() => setChartType(type.value)}
                      >
                        <RadioGroupItem
                          value={type.value}
                          id={type.value}
                          className="absolute top-4 right-4"
                        />
                        <div className="flex items-start space-x-3">
                          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            chartType === type.value ? "bg-blue-100 dark:bg-blue-900/40" : "bg-gray-100 dark:bg-gray-700"
                          }`}>
                            <IconComponent className={`h-6 w-6 ${
                              chartType === type.value ? "text-blue-600 dark:text-blue-400" : "text-gray-600 dark:text-gray-400"
                            }`} />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900 dark:text-white mb-1">{type.label}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{type.desc}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </RadioGroup>
            </div>

            {/* Axis Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>X축 (가로축)</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setXAxisManual(!xAxisManual);
                      if (!xAxisManual && xAxis) setXAxisInput(xAxis);
                    }}
                    className="h-7 text-xs"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    {xAxisManual ? "선택 모드" : "직접 입력"}
                  </Button>
                </div>
                {xAxisManual ? (
                  <Input
                    value={xAxisInput}
                    onChange={(e) => setXAxisInput(e.target.value)}
                    placeholder="컬럼명 입력 (예: date)"
                  />
                ) : (
                  <Select value={xAxis} onValueChange={setXAxis} disabled={allColumns.length === 0}>
                    <SelectTrigger>
                      <SelectValue placeholder={allColumns.length > 0 ? "X축 선택" : "컬럼이 없습니다"} />
                    </SelectTrigger>
                    <SelectContent>
                      {allColumns.map((col: any) => (
                        <SelectItem key={col.name} value={col.name}>
                          {col.name} ({col.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  카테고리, 날짜 등 분류 기준이 되는 컬럼을 선택하세요
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Y축 (세로축)</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setYAxisManual(!yAxisManual);
                      if (!yAxisManual && yAxis) setYAxisInput(yAxis);
                    }}
                    className="h-7 text-xs"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    {yAxisManual ? "선택 모드" : "직접 입력"}
                  </Button>
                </div>
                {yAxisManual ? (
                  <Input
                    value={yAxisInput}
                    onChange={(e) => setYAxisInput(e.target.value)}
                    placeholder="컬럼명 입력 (예: sales)"
                  />
                ) : (
                  <Select value={yAxis} onValueChange={setYAxis} disabled={allColumns.length === 0}>
                    <SelectTrigger>
                      <SelectValue placeholder={allColumns.length > 0 ? "Y축 선택" : "컬럼이 없습니다"} />
                    </SelectTrigger>
                    <SelectContent>
                      {numericColumns.length > 0 ? (
                        numericColumns.map((col: any) => (
                          <SelectItem key={col.name} value={col.name}>
                            {col.name} ({col.type})
                          </SelectItem>
                        ))
                      ) : (
                        allColumns.map((col: any) => (
                          <SelectItem key={col.name} value={col.name}>
                            {col.name} ({col.type})
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  측정하고 싶은 수치 데이터를 선택하세요
                </p>
              </div>
            </div>

            {/* Group By */}
            {chartType !== "pie" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>그룹화 기준 (선택사항)</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setGroupByManual(!groupByManual);
                      if (!groupByManual && groupBy !== "none") setGroupByInput(groupBy);
                    }}
                    className="h-7 text-xs"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    {groupByManual ? "선택 모드" : "직접 입력"}
                  </Button>
                </div>
                {groupByManual ? (
                  <Input
                    value={groupByInput}
                    onChange={(e) => setGroupByInput(e.target.value)}
                    placeholder="컬럼명 입력 (예: category) 또는 비워두기"
                  />
                ) : (
                  <Select value={groupBy} onValueChange={setGroupBy}>
                    <SelectTrigger>
                      <SelectValue placeholder="그룹화 기준 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">그룹화 안 함</SelectItem>
                      {textColumns.length > 0 ? (
                        textColumns.map((col: any) => (
                          <SelectItem key={col.name} value={col.name}>
                            {col.name} ({col.type})
                          </SelectItem>
                        ))
                      ) : allColumns.length > 0 ? (
                        allColumns.map((col: any) => (
                          <SelectItem key={col.name} value={col.name}>
                            {col.name} ({col.type})
                          </SelectItem>
                        ))
                      ) : null}
                    </SelectContent>
                  </Select>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  데이터를 그룹별로 나누어 표시하려면 선택하세요
                </p>
              </div>
            )}

            {/* 고급 필터링 (11번) */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>데이터 필터링 (선택사항)</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  {showFilters ? "필터 숨기기" : "필터 추가"}
                </Button>
              </div>
              
              {showFilters && (
                <Card className="bg-gray-50 dark:bg-gray-800/50 border dark:border-gray-700">
                  <CardContent className="pt-6 space-y-4">
                    {/* 날짜 범위 필터 */}
                    {textColumns.some((col: any) => col.name.toLowerCase().includes('date') || col.name.toLowerCase().includes('날짜') || col.name.toLowerCase().includes('time')) && (
                      <div className="space-y-2">
                        <Label>날짜 범위 필터</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            type="date"
                            placeholder="시작 날짜"
                            value={filters.dateRange?.start || ""}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              dateRange: { ...prev.dateRange, start: e.target.value }
                            }))}
                          />
                          <Input
                            type="date"
                            placeholder="종료 날짜"
                            value={filters.dateRange?.end || ""}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              dateRange: { ...prev.dateRange, end: e.target.value }
                            }))}
                          />
                        </div>
                      </div>
                    )}
                    
                    {/* 컬럼별 조건부 필터 */}
                    <div className="space-y-2">
                      <Label>컬럼별 필터</Label>
                      {numericColumns.slice(0, 3).map((col: any) => (
                        <div key={col.name} className="flex items-center space-x-2">
                          <span className="text-sm w-24 truncate">{col.name}:</span>
                          <Select
                            value={filters.columnFilters?.[col.name]?.operator || ""}
                            onValueChange={(op) => setFilters(prev => ({
                              ...prev,
                              columnFilters: {
                                ...prev.columnFilters,
                                [col.name]: { ...prev.columnFilters?.[col.name], operator: op, value: prev.columnFilters?.[col.name]?.value || "" }
                              }
                            }))}
                          >
                            <SelectTrigger className="w-24">
                              <SelectValue placeholder="조건" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value=">">보다 큼</SelectItem>
                              <SelectItem value="<">보다 작음</SelectItem>
                              <SelectItem value=">=">이상</SelectItem>
                              <SelectItem value="<=">이하</SelectItem>
                              <SelectItem value="==">같음</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            placeholder="값"
                            className="flex-1"
                            value={filters.columnFilters?.[col.name]?.value || ""}
                            onChange={(e) => setFilters(prev => ({
                              ...prev,
                              columnFilters: {
                                ...prev.columnFilters,
                                [col.name]: { ...prev.columnFilters?.[col.name], operator: prev.columnFilters?.[col.name]?.operator || ">", value: e.target.value }
                              }
                            }))}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newFilters = { ...filters.columnFilters };
                              delete newFilters[col.name];
                              setFilters(prev => ({ ...prev, columnFilters: newFilters }));
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFilters({})}
                      >
                        필터 초기화
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Preview Settings */}
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border dark:border-gray-700">
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">선택한 설정</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">차트 유형:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {chartTypes.find(t => t.value === chartType)?.label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">X축:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {xAxisManual ? (xAxisInput || "입력 중...") : (xAxis || "선택되지 않음")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Y축:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {yAxisManual ? (yAxisInput || "입력 중...") : (yAxis || "선택되지 않음")}
                  </span>
                </div>
                {chartType !== "pie" && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">그룹화:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {groupByManual ? (groupByInput || "없음") : (groupBy === "none" ? "없음" : groupBy)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {/* 템플릿 저장 (14번) */}
            <Dialog open={saveTemplateDialogOpen} onOpenChange={setSaveTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  현재 설정을 템플릿으로 저장
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>템플릿 저장</DialogTitle>
                  <DialogDescription>
                    자주 사용하는 차트 설정을 템플릿으로 저장하여 나중에 빠르게 사용할 수 있습니다.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>템플릿 이름 *</Label>
                    <Input
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="예: 월별 매출 분석"
                    />
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">저장될 설정:</p>
                    <ul className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
                      <li>• 차트 유형: {chartTypes.find(t => t.value === chartType)?.label}</li>
                      <li>• X축: {xAxisManual ? xAxisInput : xAxis}</li>
                      <li>• Y축: {yAxisManual ? yAxisInput : yAxis}</li>
                      {chartType !== "pie" && (
                        <li>• 그룹화: {groupByManual ? groupByInput : (groupBy === "none" ? "없음" : groupBy)}</li>
                      )}
                    </ul>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setSaveTemplateDialogOpen(false)}>
                    취소
                  </Button>
                  <Button
                    onClick={() => {
                      if (!templateName.trim()) {
                        toast.error("템플릿 이름을 입력해주세요");
                        return;
                      }
                      
                      // localStorage에 템플릿 저장
                      const savedTemplates = JSON.parse(localStorage.getItem("savedChartTemplates") || "[]");
                      const newTemplate = {
                        id: Date.now().toString(),
                        name: templateName,
                        chartType,
                        xAxis: xAxisManual ? xAxisInput : xAxis,
                        yAxis: yAxisManual ? yAxisInput : yAxis,
                        groupBy: groupByManual ? groupByInput : groupBy,
                        createdAt: new Date().toISOString()
                      };
                      
                      savedTemplates.push(newTemplate);
                      localStorage.setItem("savedChartTemplates", JSON.stringify(savedTemplates));
                      
                      toast.success(`"${templateName}" 템플릿이 저장되었습니다!`);
                      setSaveTemplateDialogOpen(false);
                      setTemplateName("");
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    저장
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => navigate("/preview")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                이전
              </Button>
              <Button
                onClick={handleGenerate}
                className="bg-blue-600 hover:bg-blue-700"
              >
                그래프 생성
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
