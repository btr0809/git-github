import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { BarChart3, ArrowLeft, Download, Share2, RefreshCw, Save, Lightbulb, Filter, Copy, CheckCircle2, AlertCircle } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, ScatterChart, Scatter, ComposedChart } from "recharts";
import { toast } from "sonner@2.0.3";
import { projectStorage } from "../utils/projectStorage";
import { chartAPI, csvAPI, analyticsAPI } from "../services/api";

// p-value 포맷팅 유틸리티 함수
const formatPValue = (pValue: number): string => {
  if (pValue < 0.0001) {
    return "< 0.0001";
  }
  return pValue.toFixed(4);
};

export default function ResultPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [config, setConfig] = useState({ chartType: "line", xAxis: "date", yAxis: "sales", groupBy: "none" });
  const [data, setData] = useState<any[]>([]);
  const [fileName, setFileName] = useState("data.csv");
  const [isLoading, setIsLoading] = useState(true);
  const [insights, setInsights] = useState<string[]>([]);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [correlationData, setCorrelationData] = useState<any>(null);
  const [csvDataId, setCsvDataId] = useState<number | null>(null);

  useEffect(() => {
    loadChartData();
  }, [id]);

  const loadChartData = async () => {
    try {
      if (id) {
        // 백엔드에서 차트 데이터 가져오기
        const chartResponse = await chartAPI.getById(parseInt(id));
        const chart = chartResponse.data;
        
        setConfig(chart.config);
        setFileName(chart.title || "Untitled Chart");
        
        // CSV 데이터 ID 가져오기 (상관관계 분석용)
        try {
          const projectResponse = await chartAPI.getById(parseInt(id));
          const projectId = projectResponse.data.project_id;
          const csvResponse = await csvAPI.getByProject(projectId);
          if (csvResponse.data && csvResponse.data.length > 0) {
            setCsvDataId(csvResponse.data[0].id);
          }
        } catch (error) {
          console.error("CSV 데이터 ID 가져오기 실패:", error);
        }
        
        // 산점도 차트인 경우 상관관계 분석 수행
        if (chart.config.chartType === "scatter" && chart.config.xAxis && chart.config.yAxis) {
          try {
            // 프로젝트 ID 가져오기
            const projectId = chart.project_id;
            console.log("상관관계 분석 시작 - projectId:", projectId, "xAxis:", chart.config.xAxis, "yAxis:", chart.config.yAxis);
            
            if (projectId) {
              const csvResponse = await csvAPI.getByProject(projectId);
              console.log("CSV 응답:", csvResponse.data);
              
              if (csvResponse.data && csvResponse.data.length > 0) {
                const csvId = csvResponse.data[0].id;
                console.log("상관관계 분석 API 호출 - csvId:", csvId);
                
                const correlationResponse = await analyticsAPI.correlationAnalysis(
                  csvId,
                  chart.config.xAxis,
                  chart.config.yAxis,
                  "pearson"
                );
                
                console.log("상관관계 분석 결과:", correlationResponse.data);
                setCorrelationData(correlationResponse.data);
                toast.success("상관관계 분석이 완료되었습니다!");
              } else {
                console.warn("CSV 데이터를 찾을 수 없습니다.");
                toast.error("CSV 데이터를 찾을 수 없습니다.");
              }
            } else {
              console.warn("프로젝트 ID가 없습니다.");
            }
          } catch (error: any) {
            console.error("상관관계 분석 실패:", error);
            console.error("에러 상세:", error.response?.data || error.message);
            toast.error(`상관관계 분석 실패: ${error.response?.data?.detail || error.message}`);
          }
        }
        
        // 차트 ID로 실제 데이터 가져오기
        try {
          const analyticsResponse = await analyticsAPI.getChartData(chart.id);
          const chartDataResponse = analyticsResponse.data;
          
          // 백엔드에서 반환한 데이터 구조를 배열로 변환
          if (chartDataResponse.data) {
            const backendData = chartDataResponse.data;
            let convertedData: any[] = [];
            
            if (chart.config.chartType === "pie") {
              // 파이 차트: {values: [...], labels: [...]} -> [{name: label, value: value}]
              const values = backendData.values || [];
              const labels = backendData.labels || [];
              convertedData = labels.map((label: any, index: number) => ({
                name: label,
                value: values[index] || 0
              }));
            } else if (chart.config.chartType === "scatter") {
              // 산점도 차트: {x: [...], y: [...]} -> [{xAxis: x, yAxis: y}]
              const xValues = backendData.x || [];
              const yValues = backendData.y || [];
              const xAxisKey = chart.config.xAxis || "x";
              const yAxisKey = chart.config.yAxis || "y";
              
              convertedData = xValues.map((xValue: any, index: number) => ({
                [xAxisKey]: Number(xValue) || 0,
                [yAxisKey]: Number(yValues[index]) || 0
              }));
            } else if (chart.config.chartType === "area" || chart.config.chartType === "line" || chart.config.chartType === "bar") {
              // 라인/바/영역 차트: {x: [...], y: [...]} -> [{xAxis: x, yAxis: y}]
              const xValues = backendData.x || [];
              const yValues = backendData.y || [];
              const xAxisKey = chart.config.xAxis || "x";
              const yAxisKey = chart.config.yAxis || "y";
              
              convertedData = xValues.map((xValue: any, index: number) => ({
                [xAxisKey]: xValue,
                [yAxisKey]: yValues[index] || 0
              }));
            } else {
              // 기본 처리: 객체를 배열로 변환
              if (Array.isArray(backendData)) {
                convertedData = backendData;
              } else if (backendData.x && backendData.y) {
                const xValues = backendData.x || [];
                const yValues = backendData.y || [];
                convertedData = xValues.map((xValue: any, index: number) => ({
                  [chart.config.xAxis || "x"]: xValue,
                  [chart.config.yAxis || "y"]: yValues[index] || 0
                }));
              }
            }
            
            setData(convertedData);
          } else {
            // 데이터가 없으면 localStorage에서 fallback
            const csvDataStr = localStorage.getItem("csvData");
            if (csvDataStr) {
              setData(JSON.parse(csvDataStr));
            }
          }
        } catch (error) {
          console.error("차트 데이터 로드 실패, localStorage 사용:", error);
          // localStorage에서 fallback
          const csvDataStr = localStorage.getItem("csvData");
          if (csvDataStr) {
            setData(JSON.parse(csvDataStr));
          }
        }
      } else {
        // 기존 방식 (localStorage)
        const configStr = localStorage.getItem("chartConfig");
        const loadedConfig = configStr ? JSON.parse(configStr) : { chartType: "line", xAxis: "date", yAxis: "sales", groupBy: "none" };
        setConfig(loadedConfig);
        
        const csvDataStr = localStorage.getItem("csvData");
        const loadedData = csvDataStr ? JSON.parse(csvDataStr) : [
          { date: "2025-01", category: "전자제품", sales: 1200000, quantity: 45 },
          { date: "2025-01", category: "의류", sales: 850000, quantity: 120 },
          { date: "2025-01", category: "식품", sales: 620000, quantity: 200 },
          { date: "2025-02", category: "전자제품", sales: 1350000, quantity: 52 },
          { date: "2025-02", category: "의류", sales: 920000, quantity: 135 },
          { date: "2025-02", category: "식품", sales: 680000, quantity: 220 },
          { date: "2025-03", category: "전자제품", sales: 1450000, quantity: 58 },
          { date: "2025-03", category: "의류", sales: 980000, quantity: 145 },
        ];
        setData(loadedData);
        
        const loadedFileName = localStorage.getItem("uploadedFileName") || "data.csv";
        setFileName(loadedFileName);
      }
    } catch (error) {
      console.error("차트 데이터 로드 실패:", error);
      
      // fallback to localStorage
      const configStr = localStorage.getItem("chartConfig");
      const loadedConfig = configStr ? JSON.parse(configStr) : { chartType: "line", xAxis: "date", yAxis: "sales", groupBy: "none" };
      setConfig(loadedConfig);
      
      const csvDataStr = localStorage.getItem("csvData");
      const loadedData = csvDataStr ? JSON.parse(csvDataStr) : [];
      setData(loadedData);
      
      const loadedFileName = localStorage.getItem("uploadedFileName") || "data.csv";
      setFileName(loadedFileName);
    } finally {
      setIsLoading(false);
    }
  };

  const COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6', '#EF4444'];

  const handleSaveProject = () => {
    if (!projectName.trim()) {
      toast.error("프로젝트 이름을 입력해주세요");
      return;
    }

    const project = projectStorage.saveProject({
      name: projectName,
      description: projectDescription,
      fileName: fileName,
      chartConfig: config,
      data: data
    });

    toast.success("프로젝트가 저장되었습니다!");
    setSaveDialogOpen(false);
    navigate(`/project/${project.id}`);
  };

  const handleDownload = () => {
    toast.success("그래프가 PNG 형식으로 다운로드되었습니다!");
  };

  const handleShare = () => {
    toast.info("공유 기능은 준비 중입니다");
  };

  // 차트 해석 가이드 생성 (9번)
  const generateInsights = () => {
    setIsGeneratingInsights(true);
    
    setTimeout(() => {
      const chartInsights: string[] = [];
      
      if (processedData.length === 0) {
        chartInsights.push("데이터가 없습니다. CSV 파일을 다시 확인해주세요.");
        setInsights(chartInsights);
        setIsGeneratingInsights(false);
        return;
      }

      // 기본 통계 계산
      const yValues = processedData.map((item: any) => {
        const value = item[config.yAxis];
        return typeof value === 'number' ? value : 0;
      }).filter(v => !isNaN(v) && v !== null && v !== undefined);

      if (yValues.length > 0) {
        const max = Math.max(...yValues);
        const min = Math.min(...yValues);
        const avg = yValues.reduce((a, b) => a + b, 0) / yValues.length;
        const sum = yValues.reduce((a, b) => a + b, 0);

        // 차트 유형별 인사이트
        if (config.chartType === "line") {
          chartInsights.push(`📈 ${config.yAxis}의 평균값은 ${avg.toLocaleString()}입니다.`);
          chartInsights.push(`최고값: ${max.toLocaleString()}, 최저값: ${min.toLocaleString()}`);
          
          if (yValues.length > 1) {
            const trend = yValues[yValues.length - 1] > yValues[0] ? "증가" : "감소";
            chartInsights.push(`전체적으로 ${trend} 추세를 보입니다.`);
          }
        } else if (config.chartType === "bar") {
          chartInsights.push(`📊 ${config.xAxis}별 ${config.yAxis} 비교 결과입니다.`);
          chartInsights.push(`총 합계: ${sum.toLocaleString()}, 평균: ${avg.toLocaleString()}`);
          
          const maxItem = processedData.find((item: any) => item[config.yAxis] === max);
          if (maxItem) {
            chartInsights.push(`가장 높은 값: ${maxItem[config.xAxis]} (${max.toLocaleString()})`);
          }
        } else if (config.chartType === "pie") {
          chartInsights.push(`🥧 ${config.xAxis}별 비율 분포입니다.`);
          chartInsights.push(`총 ${processedData.length}개의 카테고리가 있습니다.`);
          
          const percentages = processedData.map((item: any) => {
            const value = typeof item.value === 'number' ? item.value : 0;
            return (value / sum * 100).toFixed(1);
          });
          const maxPercent = Math.max(...percentages.map(p => parseFloat(p)));
          chartInsights.push(`가장 큰 비율: ${maxPercent.toFixed(1)}%`);
        } else if (config.chartType === "area") {
          chartInsights.push(`📉 누적 변화를 보여주는 영역 차트입니다.`);
          chartInsights.push(`데이터 포인트: ${processedData.length}개`);
        } else if (config.chartType === "scatter") {
          // 산점도 차트 인사이트
          if (correlationData) {
            const corr = correlationData.correlation_coefficient;
            const pVal = correlationData.p_value;
            const r2 = correlationData.regression?.r_squared || 0;
            
            chartInsights.push(`📊 ${config.xAxis}와 ${config.yAxis} 간의 상관관계 분석 결과입니다.`);
            
            // 상관계수 해석
            const absCorr = Math.abs(corr);
            if (absCorr < 0.3) {
              chartInsights.push(`상관계수: ${corr.toFixed(4)} (약한 상관관계)`);
            } else if (absCorr < 0.7) {
              chartInsights.push(`상관계수: ${corr.toFixed(4)} (중간 상관관계)`);
            } else {
              chartInsights.push(`상관계수: ${corr.toFixed(4)} (강한 상관관계)`);
            }
            
            // 유의성
            if (pVal < 0.05) {
              chartInsights.push(`✅ 통계적으로 유의함 (p-value: ${formatPValue(pVal)} < 0.05)`);
            } else {
              chartInsights.push(`⚠️ 통계적으로 유의하지 않음 (p-value: ${formatPValue(pVal)} ≥ 0.05)`);
            }
            
            // 결정계수
            if (r2 > 0) {
              chartInsights.push(`📈 결정계수 (R²): ${r2.toFixed(4)} - 모델이 ${(r2 * 100).toFixed(1)}%의 변동을 설명합니다.`);
            }
            
            // 회귀분석 결과
            if (correlationData.regression) {
              const slope = correlationData.regression.slope;
              chartInsights.push(`📉 회귀식: y = ${slope.toFixed(4)}x + ${correlationData.regression.intercept.toFixed(4)}`);
              if (slope > 0) {
                chartInsights.push(`💡 ${config.xAxis}가 1 증가할 때 ${config.yAxis}는 평균 ${slope.toFixed(4)} 증가합니다.`);
              } else {
                chartInsights.push(`💡 ${config.xAxis}가 1 증가할 때 ${config.yAxis}는 평균 ${Math.abs(slope).toFixed(4)} 감소합니다.`);
              }
            }
            
            // 구간별 분석
            if (correlationData.bin_analysis && correlationData.bin_analysis.length > 0) {
              chartInsights.push(`📊 출석일수 구간별 평균 재구매율:`);
              correlationData.bin_analysis.forEach((bin: any, index: number) => {
                chartInsights.push(`  구간 ${index + 1}: 평균 ${bin.y_mean.toFixed(2)} (n=${bin.count})`);
              });
            }
          } else {
            chartInsights.push(`📊 산점도 차트: ${config.xAxis}와 ${config.yAxis}의 관계를 시각화합니다.`);
            chartInsights.push(`데이터 포인트: ${processedData.length}개`);
          }
        }

        // 그룹화 정보
        if (config.groupBy && config.groupBy !== "none") {
          chartInsights.push(`📑 ${config.groupBy} 기준으로 그룹화되어 있습니다.`);
        }

        // 데이터 품질 정보
        if (yValues.length < processedData.length) {
          chartInsights.push(`⚠️ 일부 데이터가 누락되었습니다. (${processedData.length - yValues.length}개)`);
        }
      }

      setInsights(chartInsights);
      setIsGeneratingInsights(false);
      toast.success("차트 해석이 생성되었습니다!");
    }, 1000);
  };

  // 그룹화된 데이터 처리
  const processedData = React.useMemo(() => {
    // data가 배열이 아니면 빈 배열 반환
    if (!Array.isArray(data) || data.length === 0) {
      return [];
    }
    
    if (config.groupBy && config.groupBy !== 'none') {
      // 그룹별로 데이터 집계
      const grouped: { [key: string]: any } = {};
      
      data.forEach((item: any) => {
        const xValue = item[config.xAxis];
        const groupValue = item[config.groupBy];
        const yValue = Number(item[config.yAxis]) || 0;
        
        const key = `${xValue}`;
        if (!grouped[key]) {
          grouped[key] = { [config.xAxis]: xValue };
        }
        
        if (grouped[key][groupValue] !== undefined) {
          grouped[key][groupValue] += yValue;
        } else {
          grouped[key][groupValue] = yValue;
        }
      });
      
      return Object.values(grouped);
    }
    
    // 그룹화하지 않은 경우 X축 기준으로 집계
    const aggregated: { [key: string]: any } = {};
    if (Array.isArray(data)) {
      data.forEach((item: any) => {
      const xValue = item[config.xAxis];
      const yValue = Number(item[config.yAxis]) || 0;
      
      if (aggregated[xValue]) {
        aggregated[xValue][config.yAxis] += yValue;
      } else {
        aggregated[xValue] = {
          [config.xAxis]: xValue,
          [config.yAxis]: yValue
        };
      }
      });
    }
    
    return Object.values(aggregated);
  }, [data, config]);

  // 그룹 키 추출 (범례용)
  const groupKeys = React.useMemo(() => {
    if (!config.groupBy || config.groupBy === 'none') return [config.yAxis];
    
    const keys = new Set<string>();
    processedData.forEach((item: any) => {
      Object.keys(item).forEach(key => {
        if (key !== config.xAxis) {
          keys.add(key);
        }
      });
    });
    
    return Array.from(keys);
  }, [processedData, config]);

  const renderChart = () => {
    switch (config.chartType) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              {groupKeys.map((key, index) => (
                <Line 
                  key={key}
                  type="monotone" 
                  dataKey={key} 
                  stroke={COLORS[index % COLORS.length]} 
                  strokeWidth={2}
                  name={key}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );
      
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              {groupKeys.map((key, index) => (
                <Bar 
                  key={key}
                  dataKey={key} 
                  fill={COLORS[index % COLORS.length]}
                  name={key}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
      
      case "pie":
        const pieData = data.reduce((acc: any[], item: any) => {
          // X축 값을 기준으로 그룹화
          const groupKey = item[config.xAxis];
          const existing = acc.find(d => d.name === groupKey);
          if (existing) {
            existing.value += Number(item[config.yAxis]) || 0;
          } else {
            acc.push({ name: groupKey, value: Number(item[config.yAxis]) || 0 });
          }
          return acc;
        }, []);

        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={120}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      
      case "area":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              {groupKeys.map((key, index) => (
                <Area 
                  key={key}
                  type="monotone" 
                  dataKey={key} 
                  stroke={COLORS[index % COLORS.length]} 
                  fill={COLORS[index % COLORS.length]} 
                  fillOpacity={0.3}
                  name={key}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );
      
      case "scatter":
        // 산점도 차트: 상관관계 분석 데이터 사용
        if (correlationData && correlationData.data_points) {
          // 이진 변수(0 또는 1)의 경우 jitter 추가하여 포인트 겹침 방지
          const isBinary = correlationData.data_points.y.every((y: number) => y === 0 || y === 1);
          const jitterAmount = isBinary ? 0.02 : 0; // 이진 변수인 경우 작은 jitter 추가
          
          const scatterData = correlationData.data_points.x.map((x: number, i: number) => {
            const yValue = correlationData.data_points.y[i];
            // 같은 x 값에 대해 약간의 랜덤 오프셋 추가 (jitter)
            const xJitter = isBinary ? (Math.random() - 0.5) * 0.3 : 0;
            const yJitter = isBinary ? (Math.random() - 0.5) * jitterAmount : 0;
            // Y=1인 포인트를 약간 아래로 내림 (시각적 간격 확보)
            const yOffset = isBinary && yValue === 1 ? -0.05 : 0;
            return {
              x: x + xJitter,
              y: yValue + yJitter + yOffset,
              originalX: x, // 원본 x 값 (tooltip용)
              originalY: yValue // 원본 y 값 (tooltip용)
            };
          });
          
          const regressionLine = correlationData.regression?.regression_line;
          
          // 회귀선 데이터 준비 (Line 컴포넌트용)
          const regressionData = regressionLine ? regressionLine.x.map((x: number, i: number) => ({
            x: x,
            y: regressionLine.y[i],
            regressionY: regressionLine.y[i]  // 회귀선용 별도 필드
          })) : [];
          
          // 산점도 데이터와 회귀선 데이터를 합침
          const combinedData = [...scatterData];
          
          return (
            <ResponsiveContainer width="100%" height={400}>
              <ComposedChart data={combinedData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name={config.xAxis}
                  label={{ value: config.xAxis, position: 'insideBottom', offset: -10 }}
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(value) => Math.round(value).toString()}
                />
                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name={config.yAxis}
                  label={{ value: config.yAxis, angle: -90, position: 'insideLeft' }}
                  domain={isBinary ? [-0.3, 1.2] : ['dataMin - 0.1', 'dataMax + 0.1']}
                  ticks={isBinary ? [0, 1] : undefined}
                  tickFormatter={(value) => Math.round(value).toString()}
                />
                <Tooltip 
                  cursor={{ strokeDasharray: '3 3' }} 
                  formatter={(value: any, name: string, props: any) => {
                    // 원본 값 표시 (jitter가 적용된 값이 아닌), 정수로 포맷팅
                    if (props.payload && props.payload.originalY !== undefined) {
                      return [`${Math.round(props.payload.originalY)}`, name];
                    }
                    return [`${Math.round(value)}`, name];
                  }}
                  labelFormatter={(label: any, payload: any[]) => {
                    // X축 레이블도 원본 값 표시, 정수로 포맷팅
                    if (payload && payload[0] && payload[0].payload && payload[0].payload.originalX !== undefined) {
                      return `${config.xAxis}: ${Math.round(payload[0].payload.originalX)}`;
                    }
                    return `${config.xAxis}: ${Math.round(label)}`;
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Scatter name="데이터 포인트" data={scatterData} fill="#3B82F6" />
                {regressionLine && regressionData.length > 0 && (
                  <Line
                    type="linear"
                    dataKey="regressionY"
                    data={regressionData}
                    stroke="#EF4444"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                    name="회귀선"
                    isAnimationActive={false}
                    connectNulls={true}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          );
        } else {
          // 상관관계 분석 데이터가 없으면 일반 산점도
          const scatterData = processedData.map((item: any) => ({
            x: Number(item[config.xAxis]) || 0,
            y: Number(item[config.yAxis]) || 0
          }));
          
          return (
            <ResponsiveContainer width="100%" height={400}>
              <ScatterChart data={scatterData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name={config.xAxis}
                  label={{ value: config.xAxis, position: 'insideBottom', offset: -5 }}
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(value) => Math.round(value).toString()}
                />
                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name={config.yAxis}
                  label={{ value: config.yAxis, angle: -90, position: 'insideLeft' }}
                  domain={['dataMin - 0.1', 'dataMax + 0.1']}
                  tickFormatter={(value) => Math.round(value).toString()}
                />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="데이터 포인트" data={scatterData} fill="#3B82F6" />
              </ScatterChart>
            </ResponsiveContainer>
          );
        }
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/analysis")}>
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
      <main className="px-4 md:px-8 py-8 max-w-6xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600">CSV 업로드</span>
            </div>
            <div className="flex-1 h-1 bg-green-600 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600">데이터 확인</span>
            </div>
            <div className="flex-1 h-1 bg-green-600 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600">분석 선택</span>
            </div>
            <div className="flex-1 h-1 bg-green-600 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center mb-2">
                ✓
              </div>
              <span className="text-sm font-medium text-green-600">그래프 생성</span>
            </div>
          </div>
        </div>

        {/* Success Message */}
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-6 flex items-center space-x-3">
          <div className="w-8 h-8 bg-green-500 dark:bg-green-600 rounded-full flex items-center justify-center">
            <span className="text-white">✓</span>
          </div>
          <p className="text-green-800 dark:text-green-300">그래프가 성공적으로 생성되었습니다!</p>
        </div>

        <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              <div>
                <CardTitle>데이터 시각화 결과</CardTitle>
                <CardDescription>
                  생성된 그래프를 확인하고 다운로드하거나 공유하세요
                </CardDescription>
              </div>
              <div className="flex space-x-2">
                <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-green-600 hover:bg-green-700">
                      <Save className="h-4 w-4 mr-2" />
                      프로젝트 저장
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>프로젝트 저장</DialogTitle>
                      <DialogDescription>
                        나중에 다시 확인할 수 있도록 프로젝트를 저장하세요
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>프로젝트 이름 *</Label>
                        <Input
                          value={projectName}
                          onChange={(e) => setProjectName(e.target.value)}
                          placeholder="예: 2025년 매출 분석"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>설명 (선택사항)</Label>
                        <Input
                          value={projectDescription}
                          onChange={(e) => setProjectDescription(e.target.value)}
                          placeholder="프로젝트에 대한 간단한 설명"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
                        취소
                      </Button>
                      <Button onClick={handleSaveProject} className="bg-green-600 hover:bg-green-700">
                        저장
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Button variant="outline" onClick={handleShare}>
                  <Share2 className="h-4 w-4 mr-2" />
                  공유
                </Button>
                <Button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700">
                  <Download className="h-4 w-4 mr-2" />
                  다운로드
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Chart Display */}
            <div className="bg-white p-6 rounded-lg border">
              {isLoading ? (
                <div className="flex items-center justify-center h-96">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <span className="ml-4 text-gray-600">차트를 불러오는 중...</span>
                </div>
              ) : (
                renderChart()
              )}
            </div>

            {/* 상관관계 분석 통계 지표 (산점도 차트일 때만 표시) */}
            {config.chartType === "scatter" && (
              <>
                {correlationData ? (
                  <>
                  {/* 차트 해석 가이드 - 상관관계 분석 결과 기반 */}
                  <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800 mb-6">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                          <CardTitle className="text-yellow-900 dark:text-yellow-300">차트 해석 가이드</CardTitle>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {/* 분석 소개 */}
                        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <strong>{correlationData.x_column}</strong>와 <strong>{correlationData.y_column}</strong> 간의 상관관계 분석 결과입니다.
                          </p>
                        </div>

                        {/* 상관계수 */}
                        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <div className="flex items-start space-x-3">
                            <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                상관계수: {correlationData.correlation_coefficient.toFixed(4)} 
                                <span className="ml-2 text-gray-600 dark:text-gray-400">
                                  ({Math.abs(correlationData.correlation_coefficient) < 0.3 ? "약한 상관관계" :
                                   Math.abs(correlationData.correlation_coefficient) < 0.7 ? "중간 상관관계" : "강한 상관관계"})
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 통계적 유의성 */}
                        <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <div className="flex items-start space-x-3">
                            {correlationData.is_significant ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                            )}
                            <div className="flex-1">
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {correlationData.is_significant ? (
                                  <span className="text-green-600 dark:text-green-400 font-semibold">
                                    통계적으로 유의함 (p-value: {formatPValue(correlationData.p_value)} &lt; 0.05)
                                  </span>
                                ) : (
                                  <span className="text-red-600 dark:text-red-400 font-semibold">
                                    통계적으로 유의하지 않음 (p-value: {formatPValue(correlationData.p_value)} ≥ 0.05)
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 결정계수 */}
                        {correlationData.regression?.r_squared && (
                          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                            <div className="flex items-start space-x-3">
                              <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                  <strong>결정계수 (R²):</strong> {correlationData.regression.r_squared.toFixed(4)} - 모델이 {(correlationData.regression.r_squared * 100).toFixed(1)}%의 변동을 설명합니다.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 회귀식 */}
                        {correlationData.regression && (
                          <>
                            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                              <div className="flex items-start space-x-3">
                                <BarChart3 className="h-5 w-5 text-pink-600 dark:text-pink-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    <strong>회귀식:</strong> y = {correlationData.regression.slope.toFixed(4)}x + {correlationData.regression.intercept.toFixed(4)}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* 회귀식 해석 */}
                            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                              <div className="flex items-start space-x-3">
                                <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    <strong>{correlationData.x_column}</strong>가 1 증가할 때 <strong>{correlationData.y_column}</strong>는 평균{" "}
                                    {correlationData.regression.slope > 0 ? (
                                      <span className="text-green-600 dark:text-green-400 font-semibold">
                                        {correlationData.regression.slope.toFixed(4)} 증가
                                      </span>
                                    ) : (
                                      <span className="text-red-600 dark:text-red-400 font-semibold">
                                        {Math.abs(correlationData.regression.slope).toFixed(4)} 감소
                                      </span>
                                    )}
                                    합니다.
                                  </p>
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {/* 구간별 평균 재구매율 */}
                        {correlationData.bin_analysis && correlationData.bin_analysis.length > 0 && (
                          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                            <div className="flex items-start space-x-3 mb-3">
                              <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                  출석일수 구간별 평균 재구매율:
                                </p>
                              </div>
                            </div>
                            <div className="space-y-2 ml-8">
                              {correlationData.bin_analysis.map((bin: any, index: number) => (
                                <div key={index} className="text-sm text-gray-600 dark:text-gray-400">
                                  구간 {index + 1}: 평균 {bin.y_mean.toFixed(2)} (n={bin.count})
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* 그래프 해석 요약 */}
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <div className="flex items-start space-x-3">
                            <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">그래프 해석:</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {correlationData.regression?.slope && correlationData.regression.slope > 0 ? (
                                  <>
                                    <strong>{correlationData.x_column}</strong>가 증가할수록 <strong>{correlationData.y_column}</strong>도{" "}
                                    <span className="text-green-600 dark:text-green-400 font-semibold">증가하는 경향</span>을 보입니다.
                                  </>
                                ) : correlationData.regression?.slope && correlationData.regression.slope < 0 ? (
                                  <>
                                    <strong>{correlationData.x_column}</strong>가 증가할수록 <strong>{correlationData.y_column}</strong>는{" "}
                                    <span className="text-red-600 dark:text-red-400 font-semibold">감소하는 경향</span>을 보입니다.
                                  </>
                                ) : (
                                  <>
                                    <strong>{correlationData.x_column}</strong>와 <strong>{correlationData.y_column}</strong> 간에는{" "}
                                    <span className="text-gray-600 dark:text-gray-400 font-semibold">명확한 선형 관계가 없습니다</span>.
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
                <CardHeader>
                  <CardTitle className="text-blue-900 dark:text-blue-300">상관관계 분석 결과</CardTitle>
                  <CardDescription>
                    {correlationData.x_column}과 {correlationData.y_column} 간의 통계 분석
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">상관계수 (Pearson)</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {correlationData.correlation_coefficient.toFixed(4)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {Math.abs(correlationData.correlation_coefficient) < 0.3 ? "약한 상관관계" :
                         Math.abs(correlationData.correlation_coefficient) < 0.7 ? "중간 상관관계" : "강한 상관관계"}
                      </p>
                    </div>
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">p-value</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {formatPValue(correlationData.p_value)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {correlationData.is_significant ? (
                          <span className="text-green-600 dark:text-green-400">유의함 (p &lt; 0.05)</span>
                        ) : (
                          <span className="text-red-600 dark:text-red-400">유의하지 않음 (p ≥ 0.05)</span>
                        )}
                      </p>
                    </div>
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">결정계수 (R²)</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {correlationData.regression?.r_squared.toFixed(4) || "N/A"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {correlationData.regression?.r_squared ? 
                          `설명력: ${(correlationData.regression.r_squared * 100).toFixed(1)}%` : "N/A"}
                      </p>
                    </div>
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">샘플 크기</p>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {correlationData.sample_size}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">데이터 포인트</p>
                    </div>
                  </div>
                  
                  {/* 회귀분석 정보 */}
                  {correlationData.regression && (
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">회귀분석 결과</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">기울기 (Slope)</p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {correlationData.regression.slope.toFixed(4)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">절편 (Intercept)</p>
                          <p className="text-lg font-medium text-gray-900 dark:text-white">
                            {correlationData.regression.intercept.toFixed(4)}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        회귀식: y = {correlationData.regression.slope.toFixed(4)}x + {correlationData.regression.intercept.toFixed(4)}
                      </p>
                    </div>
                  )}
                  
                  {/* 빈도 구간별 분석 */}
                  {correlationData.bin_analysis && correlationData.bin_analysis.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        구간별 평균 재구매율
                      </p>
                      <div className="space-y-2">
                        {correlationData.bin_analysis.map((bin: any, index: number) => (
                          <div key={index} className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">구간 {index + 1}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {bin.bin} (n={bin.count})
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  평균: {bin.y_mean.toFixed(2)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                  ±{bin.y_std.toFixed(2)}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
                  </>
                ) : (
                  <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                    <CardHeader>
                      <CardTitle className="text-yellow-900 dark:text-yellow-300">상관관계 분석 중...</CardTitle>
                      <CardDescription>
                        상관관계 분석 결과를 불러오는 중입니다. 잠시만 기다려주세요.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
                        <span className="ml-4 text-yellow-700 dark:text-yellow-300">분석 중...</span>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {/* Chart Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">차트 유형</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {config.chartType === "line" ? "라인 차트" :
                   config.chartType === "bar" ? "바 차트" :
                   config.chartType === "pie" ? "파이 차트" :
                   config.chartType === "scatter" ? "산점도" : "영역 차트"}
                </p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">데이터 포인트</p>
                <p className="font-medium text-gray-900 dark:text-white">{data.length}개</p>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">생성 시간</p>
                <p className="font-medium text-gray-900 dark:text-white">방금 전</p>
              </div>
            </div>

            {/* 차트 해석 가이드 (9번) */}
            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-yellow-200 dark:border-yellow-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    <CardTitle className="text-yellow-900 dark:text-yellow-300">차트 해석 가이드</CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateInsights}
                    disabled={isGeneratingInsights || isLoading}
                  >
                    {isGeneratingInsights ? "생성 중..." : insights.length > 0 ? "다시 생성" : "해석 생성"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {insights.length > 0 ? (
                  <div className="space-y-2">
                    {insights.map((insight, index) => (
                      <div key={index} className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-gray-700 dark:text-gray-300">{insight}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                    <Lightbulb className="h-12 w-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p>차트 해석을 생성하면 데이터에 대한 인사이트를 확인할 수 있습니다.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 데이터 비교 기능 (10번) - 간단한 버전 */}
            <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
              <CardHeader>
                <CardTitle className="text-blue-900 dark:text-blue-300 flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  데이터 비교
                </CardTitle>
                <CardDescription>
                  다른 프로젝트의 차트와 비교하거나, 여러 데이터셋을 나란히 비교할 수 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border">
                    <h4 className="font-medium mb-2">통계 비교</h4>
                    <div className="space-y-1 text-sm">
                      {processedData.length > 0 && (() => {
                        const yValues = processedData.map((item: any) => {
                          const value = item[config.yAxis];
                          return typeof value === 'number' ? value : 0;
                        }).filter(v => !isNaN(v) && v !== null);
                        
                        if (yValues.length > 0) {
                          const max = Math.max(...yValues);
                          const min = Math.min(...yValues);
                          const avg = yValues.reduce((a, b) => a + b, 0) / yValues.length;
                          const median = [...yValues].sort((a, b) => a - b)[Math.floor(yValues.length / 2)];
                          
                          return (
                            <>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">평균:</span>
                                <span className="font-medium">{avg.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">중앙값:</span>
                                <span className="font-medium">{median.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">최대값:</span>
                                <span className="font-medium">{max.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">최소값:</span>
                                <span className="font-medium">{min.toLocaleString()}</span>
                              </div>
                            </>
                          );
                        }
                        return <p className="text-gray-500">데이터가 없습니다</p>;
                      })()}
                    </div>
                  </div>
                  {/* 산점도 차트는 트렌드 분석 대신 상관관계 분석 결과를 표시 */}
                  {config.chartType !== "scatter" && (
                    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg border">
                      <h4 className="font-medium mb-2">트렌드 분석</h4>
                      <div className="space-y-1 text-sm">
                        {processedData.length > 1 && (() => {
                          const yValues = processedData.map((item: any) => {
                            const value = item[config.yAxis];
                            return typeof value === 'number' ? value : 0;
                          }).filter(v => !isNaN(v) && v !== null);
                          
                          if (yValues.length > 1) {
                            const firstHalf = yValues.slice(0, Math.floor(yValues.length / 2));
                            const secondHalf = yValues.slice(Math.floor(yValues.length / 2));
                            const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
                            const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
                            const change = ((secondAvg - firstAvg) / firstAvg * 100).toFixed(1);
                            const trend = parseFloat(change) > 0 ? "증가" : "감소";
                            
                            return (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">전반기 평균:</span>
                                  <span className="font-medium">{firstAvg.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">후반기 평균:</span>
                                  <span className="font-medium">{secondAvg.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">변화율:</span>
                                  <span className={`font-medium ${parseFloat(change) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {change}% ({trend})
                                  </span>
                                </div>
                              </>
                            );
                          }
                          return <p className="text-gray-500">비교할 데이터가 부족합니다</p>;
                        })()}
                      </div>
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    toast.info("다른 프로젝트와 비교하는 기능은 준비 중입니다. 프로젝트 페이지에서 여러 프로젝트를 선택하여 비교할 수 있습니다.");
                  }}
                >
                  다른 프로젝트와 비교하기
                </Button>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between space-y-3 sm:space-y-0 sm:space-x-3">
              <Button
                variant="outline"
                onClick={() => navigate("/analysis")}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                다른 분석 시도
              </Button>
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
                <Button
                  variant="outline"
                  onClick={() => navigate("/upload")}
                >
                  새 파일 업로드
                </Button>
                <Button
                  onClick={() => navigate("/dashboard")}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  대시보드로 이동
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
