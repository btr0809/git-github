export interface Project {
  id: string;
  name: string;
  description?: string;
  fileName: string;
  createdAt: string;
  updatedAt: string;
  chartConfig: {
    chartType: string;
    xAxis: string;
    yAxis: string;
    groupBy?: string;
  };
  data: any[];
  tags?: string[];
  isFavorite?: boolean;
}

export const projectStorage = {
  // 모든 프로젝트 가져오기
  getAllProjects(): Project[] {
    const projectsJson = localStorage.getItem("projects");
    return projectsJson ? JSON.parse(projectsJson) : [];
  },

  // 프로젝트 ID로 가져오기
  getProjectById(id: string): Project | null {
    const projects = this.getAllProjects();
    return projects.find(p => p.id === id) || null;
  },

  // 프로젝트 저장
  saveProject(project: Omit<Project, "id" | "createdAt" | "updatedAt">): Project {
    const projects = this.getAllProjects();
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    projects.push(newProject);
    localStorage.setItem("projects", JSON.stringify(projects));
    return newProject;
  },

  // 프로젝트 업데이트
  updateProject(id: string, updates: Partial<Project>): Project | null {
    const projects = this.getAllProjects();
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) return null;

    projects[index] = {
      ...projects[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem("projects", JSON.stringify(projects));
    return projects[index];
  },

  // 프로젝트 삭제
  deleteProject(id: string): boolean {
    const projects = this.getAllProjects();
    const filtered = projects.filter(p => p.id !== id);
    if (filtered.length === projects.length) return false;
    localStorage.setItem("projects", JSON.stringify(filtered));
    return true;
  },

  // 즐겨찾기 토글
  toggleFavorite(id: string): boolean {
    const projects = this.getAllProjects();
    const project = projects.find(p => p.id === id);
    if (!project) return false;
    
    project.isFavorite = !project.isFavorite;
    project.updatedAt = new Date().toISOString();
    localStorage.setItem("projects", JSON.stringify(projects));
    return project.isFavorite;
  },

  // 최근 프로젝트 가져오기
  getRecentProjects(limit: number = 5): Project[] {
    const projects = this.getAllProjects();
    return projects
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, limit);
  },

  // 즐겨찾기 프로젝트 가져오기
  getFavoriteProjects(): Project[] {
    const projects = this.getAllProjects();
    return projects.filter(p => p.isFavorite);
  }
};
