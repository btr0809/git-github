import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BarChart3, ArrowLeft, Search, Star, Calendar, FileText, Upload } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { projectStorage, Project } from "../utils/projectStorage";

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    const projects = projectStorage.getAllProjects();
    setAllProjects(projects);
    setFilteredProjects(projects);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredProjects(allProjects);
      return;
    }

    const filtered = allProjects.filter(project =>
      project.name.toLowerCase().includes(query.toLowerCase()) ||
      project.description?.toLowerCase().includes(query.toLowerCase()) ||
      project.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredProjects(filtered);
  };

  const favoriteProjects = filteredProjects.filter(p => p.isFavorite);
  const recentProjects = [...filteredProjects].sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const chartTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      line: "라인 차트",
      bar: "바 차트",
      pie: "파이 차트",
      area: "영역 차트"
    };
    return labels[type] || type;
  };

  const ProjectCard = ({ project }: { project: Project }) => (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 bg-white dark:bg-gray-800/50 border dark:border-gray-700"
      onClick={() => navigate(`/project/${project.id}`)}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-3 flex-1">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <BarChart3 className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 dark:text-white mb-1 truncate">{project.name}</h3>
              {project.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{project.description}</p>
              )}
            </div>
          </div>
          {project.isFavorite && (
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400 flex-shrink-0 ml-2" />
          )}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <FileText className="h-4 w-4 mr-2" />
            <span className="truncate">{project.fileName}</span>
          </div>
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="h-4 w-4 mr-2" />
            <span>{new Date(project.updatedAt).toLocaleDateString("ko-KR")}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-xs">
            {chartTypeLabel(project.chartConfig.chartType)}
          </Badge>
          <span className="text-sm text-gray-500 dark:text-gray-400">{project.data.length}개 데이터</span>
        </div>

        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {project.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {project.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{project.tags.length - 3}
              </Badge>
            )}
          </div>
        )}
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
          <Button
            onClick={() => navigate("/upload")}
            className="bg-orange-500 hover:bg-orange-600"
          >
            <Upload className="h-4 w-4 mr-2" />
            새 프로젝트
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 py-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl text-gray-900 dark:text-white mb-2">
            내 프로젝트
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            총 {allProjects.length}개의 프로젝트
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="프로젝트 검색..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Projects Tabs */}
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">
              전체 ({filteredProjects.length})
            </TabsTrigger>
            <TabsTrigger value="favorites">
              즐겨찾기 ({favoriteProjects.length})
            </TabsTrigger>
            <TabsTrigger value="recent">
              최근 프로젝트
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            {filteredProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500 mb-4">
                    {searchQuery ? "검색 결과가 없습니다" : "아직 프로젝트가 없습니다"}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => navigate("/upload")}>
                      <Upload className="h-4 w-4 mr-2" />
                      첫 프로젝트 만들기
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="favorites" className="mt-6">
            {favoriteProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Star className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">즐겨찾기한 프로젝트가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="recent" className="mt-6">
            {recentProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recentProjects.slice(0, 9).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-500">최근 프로젝트가 없습니다</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
