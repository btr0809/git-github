import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BarChart3, ArrowLeft, Search, Sparkles, TrendingUp } from "lucide-react";
import { templates, categories, Template } from "../utils/templates";
import { toast } from "sonner@2.0.3";

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("전체");

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "전체" || template.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === "전체" || template.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleUseTemplate = (template: Template) => {
    // 템플릿의 차트 설정만 저장 (차트 유형만 자동 선택, X/Y축/그룹화는 사용자가 선택)
    const templateConfig = {
      chartType: template.chartType,
      // X축, Y축, 그룹화는 참고용으로만 저장 (사용자가 선택 가능)
      suggestedXAxis: template.config.xAxis,
      suggestedYAxis: template.config.yAxis,
      suggestedGroupBy: template.config.groupBy || "none",
      templateName: template.name,
      templateDescription: template.description
    };
    
    // 템플릿 설정을 localStorage에 저장 (분석 페이지에서 사용)
    localStorage.setItem("templateConfig", JSON.stringify(templateConfig));
    
    toast.success(`"${template.name}" 템플릿이 적용되었습니다! 차트 유형이 선택되었습니다.`);
    
    // CSV 파일이 이미 업로드되어 있는지 확인
    const hasCsvData = localStorage.getItem("csvData") || localStorage.getItem("currentCsvDataId");
    
    if (hasCsvData) {
      // CSV가 이미 있으면 분석 페이지로 이동 (템플릿 설정이 자동 적용됨)
      navigate("/analysis");
    } else {
      // CSV가 없으면 업로드 페이지로 이동
      toast.info("CSV 파일을 먼저 업로드해주세요");
      navigate("/upload");
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "초급":
        return "bg-green-100 text-green-700 border-green-200";
      case "중급":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "고급":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getChartTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      line: "라인 차트",
      bar: "바 차트",
      pie: "파이 차트",
      area: "영역 차트"
    };
    return labels[type] || type;
  };

  const TemplateCard = ({ template }: { template: Template }) => (
    <Card className="hover:shadow-lg transition-all hover:-translate-y-1 bg-white dark:bg-gray-800/50 border dark:border-gray-700">
      <CardHeader>
        <div className="flex items-start justify-between mb-2">
          <div className="text-4xl">{template.icon}</div>
          <div className="flex flex-col items-end space-y-2">
            <Badge variant="outline" className={getDifficultyColor(template.difficulty)}>
              {template.difficulty}
            </Badge>
          </div>
        </div>
        <CardTitle className="mt-2">{template.name}</CardTitle>
        <CardDescription className="line-clamp-2">{template.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">차트 유형</span>
          <Badge variant="secondary">{getChartTypeLabel(template.chartType)}</Badge>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">카테고리</span>
          <span className="font-medium dark:text-gray-200">{template.category}</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {template.tags.slice(0, 4).map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <Button 
          onClick={() => handleUseTemplate(template)}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          이 템플릿 사용하기
        </Button>
      </CardContent>
    </Card>
  );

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
      <main className="px-4 md:px-8 py-8 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-700 dark:from-blue-800 dark:to-purple-900 rounded-2xl p-8 md:p-12 mb-8 text-white">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl mb-4">
              템플릿으로 빠르게 시작하세요 ✨
            </h1>
            <p className="text-lg text-blue-100 dark:text-blue-200 mb-6">
              전문가가 만든 템플릿으로 몇 초 만에 데이터 시각화를 완성하세요.
              복잡한 설정 없이 바로 사용 가능합니다.
            </p>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>{templates.length}개의 템플릿</span>
              </div>
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5" />
                <span>무료 사용</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="템플릿 검색..."
              className="pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">난이도:</span>
              {["전체", "초급", "중급", "고급"].map((difficulty) => (
                <Button
                  key={difficulty}
                  variant={selectedDifficulty === difficulty ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedDifficulty(difficulty)}
                >
                  {difficulty}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Templates by Category */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="mb-6">
            {categories.map((category) => (
              <TabsTrigger key={category} value={category}>
                {category}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((category) => (
            <TabsContent key={category} value={category}>
              {filteredTemplates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTemplates.map((template) => (
                    <TemplateCard key={template.id} template={template} />
                  ))}
                </div>
              ) : (
                <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
                  <CardContent className="py-12 text-center">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                    <p className="text-gray-500 dark:text-gray-400">검색 결과가 없습니다</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Info Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Sparkles className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-medium dark:text-white">즉시 사용 가능</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  클릭 한 번으로 바로 적용되는 템플릿
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="font-medium dark:text-white">전문가 설계</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  데이터 분석 전문가가 만든 템플릿
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800/50 border dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BarChart3 className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="font-medium dark:text-white">맞춤 수정 가능</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  템플릿을 기반으로 자유롭게 수정
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
