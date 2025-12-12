import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { BarChart3, ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { toast } from "sonner@2.0.3";

export default function PreviewPage() {
  const navigate = useNavigate();
  const fileName = localStorage.getItem("uploadedFileName") || "data.csv";

  // CSV 데이터와 컬럼 정보 불러오기
  const csvDataStr = localStorage.getItem("csvData");
  const csvColumnsStr = localStorage.getItem("csvColumns");
  
  // 업로드된 데이터가 있으면 사용, 없으면 샘플 데이터 사용
  const sampleData = csvDataStr ? JSON.parse(csvDataStr) : [
    { id: 1, date: "2025-01", category: "전자제품", sales: 1200000, quantity: 45 },
    { id: 2, date: "2025-01", category: "의류", sales: 850000, quantity: 120 },
    { id: 3, date: "2025-01", category: "식품", sales: 620000, quantity: 200 },
    { id: 4, date: "2025-02", category: "전자제품", sales: 1350000, quantity: 52 },
    { id: 5, date: "2025-02", category: "의류", sales: 920000, quantity: 135 },
    { id: 6, date: "2025-02", category: "식품", sales: 680000, quantity: 220 },
    { id: 7, date: "2025-03", category: "전자제품", sales: 1450000, quantity: 58 },
    { id: 8, date: "2025-03", category: "의류", sales: 980000, quantity: 145 },
  ];

  // 컬럼 정보 추출 (타입 자동 감지)
  const columns = React.useMemo(() => {
    if (csvColumnsStr) {
      return JSON.parse(csvColumnsStr);
    }
    
    if (sampleData.length === 0) return [];
    
    const firstRow = sampleData[0];
    return Object.keys(firstRow).map(key => {
      const value = firstRow[key as keyof typeof firstRow];
      const type = typeof value === 'number' ? '숫자' : '텍스트';
      return { name: key, type, nullable: false };
    });
  }, [csvColumnsStr, sampleData]);

  const handleProceed = () => {
    // 컬럼 정보와 데이터를 localStorage에 저장
    localStorage.setItem("csvColumns", JSON.stringify(columns));
    localStorage.setItem("csvData", JSON.stringify(sampleData));
    
    // 프로젝트 ID가 없으면 경고 (UploadPage에서 생성해야 함)
    const projectId = localStorage.getItem("currentProjectId");
    if (!projectId) {
      toast.warning("프로젝트 정보가 없습니다. 다시 업로드해주세요.");
      navigate("/upload");
      return;
    }
    
    toast.success("데이터 검증 완료!");
    navigate("/analysis");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/upload")}>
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
            <div className="flex-1 h-1 bg-blue-600 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center mb-2">
                2
              </div>
              <span className="text-sm font-medium text-blue-600">데이터 확인</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center mb-2">
                3
              </div>
              <span className="text-sm text-gray-600">분석 선택</span>
            </div>
            <div className="flex-1 h-1 bg-gray-200 mx-4" />
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 text-gray-600 rounded-full flex items-center justify-center mb-2">
                4
              </div>
              <span className="text-sm text-gray-600">그래프 생성</span>
            </div>
          </div>
        </div>

        <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>데이터 미리보기</CardTitle>
                <CardDescription>
                  업로드된 데이터를 확인하고 검증하세요
                </CardDescription>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <FileText className="h-4 w-4" />
                <span>{fileName}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Data Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">총 행 수</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{sampleData.length}</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">열 수</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{columns.length}</p>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">데이터 타입</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">혼합형</p>
              </div>
            </div>

            {/* Data Table */}
            <div className="border dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {columns.map((col: any, index: number) => (
                        <TableHead key={index} className={col.type === '숫자' ? 'text-right' : ''}>
                          {col.name}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sampleData.slice(0, 10).map((row: any, rowIndex: number) => (
                      <TableRow key={rowIndex}>
                        {columns.map((col: any, colIndex: number) => (
                          <TableCell key={colIndex} className={col.type === '숫자' ? 'text-right' : ''}>
                            {typeof row[col.name] === 'number' 
                              ? row[col.name].toLocaleString() 
                              : row[col.name]}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {sampleData.length > 10 && (
                <div className="px-4 py-3 bg-gray-50 border-t text-center text-sm text-gray-600">
                  {sampleData.length - 10}개의 행이 더 있습니다
                </div>
              )}
            </div>

            {/* Column Info */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">열 정보</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {columns.map((col, index) => (
                  <div key={index} className="p-3 border rounded-lg bg-gray-50">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-900">{col.name}</span>
                      <span className="text-sm text-gray-500">{col.type}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {col.nullable ? "NULL 허용" : "필수 값"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between">
              <Button
                variant="outline"
                onClick={() => navigate("/upload")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                이전
              </Button>
              <Button
                onClick={handleProceed}
                className="bg-blue-600 hover:bg-blue-700"
              >
                다음 단계
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
