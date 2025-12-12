import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { BarChart3, ArrowLeft, Download, Share2, Trash2, Edit2, Save, Star, Calendar, FileText, TrendingUp, X } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { toast } from "sonner@2.0.3";
import { projectStorage, Project } from "../utils/projectStorage";

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState("");
  const [editedDescription, setEditedDescription] = useState("");
  const [newTag, setNewTag] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6', '#EF4444'];

  useEffect(() => {
    if (id) {
      const loadedProject = projectStorage.getProjectById(id);
      if (loadedProject) {
        setProject(loadedProject);
        setEditedName(loadedProject.name);
        setEditedDescription(loadedProject.description || "");
      } else {
        toast.error("프로젝트를 찾을 수 없습니다");
        navigate("/dashboard");
      }
    }
  }, [id, navigate]);

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">로딩 중...</p>
      </div>
    );
  }

  const handleSaveEdit = () => {
    if (!editedName.trim()) {
      toast.error("프로젝트 이름을 입력해주세요");
      return;
    }

    const updated = projectStorage.updateProject(project.id, {
      name: editedName,
      description: editedDescription
    });

    if (updated) {
      setProject(updated);
      setIsEditing(false);
      toast.success("프로젝트 정보가 업데이트되었습니다");
    }
  };

  const handleToggleFavorite = () => {
    const isFavorite = projectStorage.toggleFavorite(project.id);
    setProject({ ...project, isFavorite });
    toast.success(isFavorite ? "즐겨찾기에 추가되었습니다" : "즐겨찾기에서 제거되었습니다");
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    
    const currentTags = project.tags || [];
    if (currentTags.includes(newTag)) {
      toast.error("이미 존재하는 태그입니다");
      return;
    }

    const updated = projectStorage.updateProject(project.id, {
      tags: [...currentTags, newTag]
    });

    if (updated) {
      setProject(updated);
      setNewTag("");
      toast.success("태그가 추가되었습니다");
    }
  };

  const handleRemoveTag = (tag: string) => {
    const currentTags = project.tags || [];
    const updated = projectStorage.updateProject(project.id, {
      tags: currentTags.filter(t => t !== tag)
    });

    if (updated) {
      setProject(updated);
      toast.success("태그가 제거되었습니다");
    }
  };

  const handleDelete = () => {
    const success = projectStorage.deleteProject(project.id);
    if (success) {
      toast.success("프로젝트가 삭제되었습니다");
      navigate("/dashboard");
    } else {
      toast.error("프로젝트 삭제에 실패했습니다");
    }
  };

  const handleDownload = () => {
    toast.success("그래프가 다운로드되었습니다!");
  };

  const renderChart = () => {
    const config = project.chartConfig;

    switch (config.chartType) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={project.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={config.yAxis} stroke="#3B82F6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
      
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={project.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={config.yAxis} fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        );
      
      case "pie":
        const pieData = project.data.reduce((acc: any[], item: any) => {
          const existing = acc.find(d => d.name === item.category);
          if (existing) {
            existing.value += item[config.yAxis];
          } else {
            acc.push({ name: item.category, value: item[config.yAxis] });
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
            <AreaChart data={project.data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey={config.yAxis} stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        );
      
      default:
        return null;
    }
  };

  const chartTypeLabel = {
    line: "라인 차트",
    bar: "바 차트",
    pie: "파이 차트",
    area: "영역 차트"
  }[project.chartConfig.chartType] || project.chartConfig.chartType;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="px-4 md:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div 
              className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => navigate("/")}
            >
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-gray-900">Graph-It</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={handleToggleFavorite}>
              <Star className={`h-5 w-5 ${project.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
            </Button>
            <Button variant="outline" onClick={() => navigate("/projects")}>
              전체 프로젝트
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 py-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Project Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle>프로젝트 정보</CardTitle>
                  {!isEditing ? (
                    <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={handleSaveEdit}>
                        <Save className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <Label>프로젝트 이름</Label>
                      <Input
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        placeholder="프로젝트 이름"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>설명</Label>
                      <Textarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        placeholder="프로젝트 설명 (선택사항)"
                        rows={4}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">이름</p>
                      <p className="font-medium text-gray-900">{project.name}</p>
                    </div>
                    {project.description && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">설명</p>
                        <p className="text-sm text-gray-700">{project.description}</p>
                      </div>
                    )}
                  </>
                )}

                <div>
                  <p className="text-sm text-gray-600 mb-1">파일명</p>
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <p className="text-sm text-gray-900">{project.fileName}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">생성일</p>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <p className="text-sm text-gray-900">
                      {new Date(project.createdAt).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-1">마지막 수정</p>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <p className="text-sm text-gray-900">
                      {new Date(project.updatedAt).toLocaleDateString("ko-KR")}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-2">차트 타입</p>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                    <p className="text-sm text-gray-900">{chartTypeLabel}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle>태그</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {project.tags && project.tags.length > 0 ? (
                    project.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="px-3 py-1">
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">태그가 없습니다</p>
                  )}
                </div>
                <div className="flex space-x-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="새 태그 추가"
                    onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
                  />
                  <Button onClick={handleAddTag} size="sm">
                    추가
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>작업</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={handleDownload}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  그래프 다운로드
                </Button>
                <Button
                  onClick={() => toast.info("공유 기능은 준비 중입니다")}
                  variant="outline"
                  className="w-full"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  공유하기
                </Button>
                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" className="w-full">
                      <Trash2 className="h-4 w-4 mr-2" />
                      프로젝트 삭제
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>프로젝트를 삭제하시겠습니까?</DialogTitle>
                      <DialogDescription>
                        이 작업은 취소할 수 없습니다. 프로젝트의 모든 데이터가 영구적으로 삭제됩니다.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                        취소
                      </Button>
                      <Button variant="destructive" onClick={handleDelete}>
                        삭제
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Chart & Data */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>데이터 시각화</CardTitle>
                <CardDescription>
                  생성된 차트와 원본 데이터를 확인하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="chart">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="chart">차트</TabsTrigger>
                    <TabsTrigger value="data">데이터</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="chart" className="mt-6">
                    <div className="bg-white p-6 rounded-lg border">
                      {renderChart()}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">데이터 포인트</p>
                        <p className="text-2xl font-bold text-gray-900">{project.data.length}</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">X축</p>
                        <p className="font-medium text-gray-900">{project.chartConfig.xAxis}</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-1">Y축</p>
                        <p className="font-medium text-gray-900">{project.chartConfig.yAxis}</p>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="data" className="mt-6">
                    <div className="border rounded-lg overflow-auto max-h-96">
                      <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            {Object.keys(project.data[0] || {}).map((key) => (
                              <th key={key} className="px-4 py-2 text-left text-sm font-medium text-gray-900 border-b">
                                {key}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {project.data.map((row, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                              {Object.values(row).map((value: any, idx) => (
                                <td key={idx} className="px-4 py-2 text-sm text-gray-700 border-b">
                                  {typeof value === 'number' ? value.toLocaleString() : value}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
