import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { BarChart3, Upload, FileText, TrendingUp, LogOut, User, History } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectStorage, Project } from "../utils/projectStorage";
import { projectAPI, dashboardAPI } from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const userName = localStorage.getItem("userName") || "사용자";
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [totalProjects, setTotalProjects] = useState(0);
  const [totalCharts, setTotalCharts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setIsLoading(true);
      
      // 로그인 상태 확인
      const isLoggedIn = localStorage.getItem('isLoggedIn');
      const accessToken = localStorage.getItem('access_token');
      
      if (!isLoggedIn || !accessToken) {
        // 로그인되지 않은 경우 빈 상태
        setRecentProjects([]);
        setTotalProjects(0);
        setTotalCharts(0);
        setIsLoading(false);
        return;
      }
      
      // 백엔드에서 대시보드 통계 가져오기 (현재 로그인한 사용자 데이터만)
      const statsResponse = await dashboardAPI.getStats();
      const stats = statsResponse.data;
      
      setTotalProjects(stats.total_projects);
      setTotalCharts(stats.total_charts);
      
      // 최근 프로젝트 가져오기 (현재 로그인한 사용자 데이터만)
      const recentResponse = await dashboardAPI.getRecentProjects();
      const recentProjectsData = recentResponse.data;
      
      // 백엔드 데이터를 프론트엔드 형식으로 변환
      const convertedProjects = recentProjectsData.map((project: any) => ({
        id: project.id.toString(),
        name: project.name,
        description: project.description,
        fileName: "data.csv", // 기본값
        chartConfig: {
          chartType: "line",
          xAxis: "date",
          yAxis: "value",
          groupBy: "none"
        },
        data: [], // 빈 데이터
        createdAt: project.created_at,
        updatedAt: project.updated_at || project.created_at,
        isFavorite: false,
        tags: []
      }));
      
      setRecentProjects(convertedProjects.slice(0, 3));
      
    } catch (error) {
      console.error("백엔드 데이터 로드 실패, localStorage 사용:", error);
      
      // 백엔드 실패 시 localStorage fallback
      const projects = projectStorage.getRecentProjects(3);
      setRecentProjects(projects);
      setTotalProjects(projectStorage.getAllProjects().length);
      setTotalCharts(12); // 기본값
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    // 로그인 관련 정보 삭제
    localStorage.removeItem("access_token");
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userId");
    
    // 현재 세션의 프로젝트 관련 데이터도 삭제 (사용자별 데이터는 백엔드에 저장됨)
    localStorage.removeItem("currentProjectId");
    localStorage.removeItem("currentCsvDataId");
    localStorage.removeItem("currentChartId");
    localStorage.removeItem("csvData");
    localStorage.removeItem("csvColumns");
    localStorage.removeItem("uploadedFileName");
    localStorage.removeItem("chartConfig");
    
    toast.success("로그아웃되었습니다");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div 
            className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate("/")}
          >
            <BarChart3 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Graph-It</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => navigate("/upload")}
              className="bg-orange-500 hover:bg-orange-600"
            >
              <Upload className="h-4 w-4 mr-2" />
              CSV 업로드
            </Button>
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 py-8 max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl text-gray-900 dark:text-white mb-2">
            환영합니다, {userName}님! 👋
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            새로운 데이터를 업로드하고 시각화를 시작하세요
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700"
            onClick={() => navigate("/upload")}
          >
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mb-4">
                <Upload className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>새 프로젝트</CardTitle>
              <CardDescription>CSV 파일을 업로드하고 새로운 그래프를 생성하세요</CardDescription>
            </CardHeader>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700"
            onClick={() => navigate("/templates")}
          >
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>템플릿</CardTitle>
              <CardDescription>사전 설정된 템플릿으로 빠르게 시작하세요</CardDescription>
            </CardHeader>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700"
            onClick={() => navigate("/tutorial")}
          >
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>튜토리얼</CardTitle>
              <CardDescription>Graph-It 사용법을 단계별로 배워보세요</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Recent Projects */}
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>최근 프로젝트</CardTitle>
                <CardDescription>최근에 작업한 데이터 시각화 프로젝트들</CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate("/projects")}
              >
                <History className="h-4 w-4 mr-2" />
                전체보기
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p>프로젝트를 불러오는 중...</p>
              </div>
            ) : recentProjects.length > 0 ? (
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between p-4 border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                    onClick={() => navigate(`/project/${project.id}`)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{project.name}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {project.chartConfig.chartType === "line" ? "라인 차트" :
                           project.chartConfig.chartType === "bar" ? "바 차트" :
                           project.chartConfig.chartType === "pie" ? "파이 차트" : "영역 차트"} • {new Date(project.updatedAt).toLocaleDateString("ko-KR")}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      열기
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p>아직 프로젝트가 없습니다</p>
                <p className="text-sm mb-4">새로운 CSV 파일을 업로드하여 시작하세요</p>
                <Button onClick={() => navigate("/upload")}>
                  <Upload className="h-4 w-4 mr-2" />
                  첫 프로젝트 만들기
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">총 프로젝트</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalProjects}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">생성된 그래프</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalCharts}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="dark:bg-gray-800 dark:border-gray-700">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">이번 달 활동</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">5</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
