import React from "react";
import { useNavigate } from "react-router-dom";
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Upload, FileText, BarChart3, TrendingUp, Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export default function LandingPage() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const features = [
    {
      icon: Upload,
      title: "CSV 업로드",
      description: "간단한 드래그 앤 드롭으로 CSV 파일을 업로드하세요",
      image: "https://images.unsplash.com/photo-1760894852056-c62d3b884793?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxlJTIwdXBsb2FkJTIwaW50ZXJmYWNlfGVufDF8fHx8MTc2MTUyNzY4MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      icon: FileText,
      title: "데이터 확인",
      description: "업로드된 데이터를 미리보고 정확성을 확인하세요",
      image: "https://images.unsplash.com/photo-1523705480679-b5d0cc17a656?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzcHJlYWRzaGVldCUyMGRhdGElMjB0YWJsZXxlbnwxfHx8fDE3NjE1Mjc2ODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      icon: BarChart3,
      title: "분석 선택",
      description: "다양한 분석 옵션 중에서 원하는 방식을 선택하세요",
      image: "https://images.unsplash.com/photo-1618044733300-9472054094ee?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGFydCUyMHNlbGVjdGlvbiUyMGFuYWx5dGljc3xlbnwxfHx8fDE3NjE1Mjc2ODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    },
    {
      icon: TrendingUp,
      title: "그래프 생성",
      description: "아름다운 시각화 결과를 즉시 확인하고 다운로드하세요",
      image: "https://images.unsplash.com/photo-1730382624709-81e52dd294d4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMGNoYXJ0cyUyMGdyYXBoc3xlbnwxfHx8fDE3NjE1MDUyMzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
    }
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 flex justify-between items-center px-4 md:px-8 py-4 bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
          <span className="text-2xl font-bold text-gray-900 dark:text-white">Graph-It</span>
        </div>
        <nav className="hidden md:flex items-center space-x-6">
          <button 
            onClick={() => scrollToSection('features')}
            className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            기능 소개
          </button>
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button 
            onClick={() => navigate('/login')}
            variant="outline"
          >
            로그인
          </Button>
          <Button 
            onClick={() => navigate('/signup')}
            className="bg-blue-600 hover:bg-blue-700"
          >
            회원가입
          </Button>
        </nav>
        <div className="md:hidden flex items-center space-x-2">
          <Button
            onClick={toggleTheme}
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button 
            onClick={() => navigate('/login')}
            size="sm"
            variant="outline"
          >
            로그인
          </Button>
          <Button 
            onClick={() => navigate('/signup')}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            회원가입
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row items-center justify-between px-4 md:px-16 py-12 lg:py-20 bg-white dark:bg-gray-800">
        <div className="flex-1 max-w-2xl space-y-6 text-center lg:text-left mb-8 lg:mb-0">
          <h1 className="text-3xl md:text-4xl lg:text-5xl leading-tight text-gray-900 dark:text-white">
            데이터를 쉽고 빠르게 <br className="hidden md:block" />
            <span className="text-blue-600 dark:text-blue-400">시각화</span>하세요
          </h1>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-xl mx-auto lg:mx-0">
            CSV 업로드 → 데이터 확인 → 분석 선택 → 그래프 생성까지 한 번에!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button 
              onClick={() => navigate('/dashboard')}
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3"
            >
              변환해보기
            </Button>
            <Button 
              onClick={() => scrollToSection('features')}
              variant="outline"
              size="lg"
              className="px-8 py-3"
            >
              더 알아보기
            </Button>
          </div>
        </div>
        <div className="flex-1 max-w-lg w-full">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20 p-8">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkYXRhJTIwYW5hbHl0aWNzJTIwZGFzaGJvYXJkfGVufDF8fHx8MTc2MTUyNTIxMXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="데이터 시각화 그래프 예시"
              className="w-full h-64 md:h-80 object-cover rounded-lg"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="px-4 md:px-16 py-16 lg:py-24 bg-gray-50 dark:bg-gray-900">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl text-gray-900 dark:text-white mb-4">
            4단계로 완성하는 데이터 시각화
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            복잡한 설정 없이 직관적인 과정으로 전문적인 그래프를 만들어보세요
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 shadow-md dark:bg-gray-800"
              >
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <IconComponent className="h-8 w-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm">{index + 1}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-gray-900 dark:text-white">{feature.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <ImageWithFallback
                      src={feature.image}
                      alt={feature.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section id="upload" className="px-4 md:px-16 py-16 lg:py-24 bg-gradient-to-r from-blue-600 to-purple-700 dark:from-blue-800 dark:to-purple-900">
        <div className="text-center text-white space-y-8">
          <h2 className="text-3xl md:text-4xl">
            지금 바로 시작해보세요
          </h2>
          <p className="text-lg md:text-xl text-blue-100 dark:text-blue-200 max-w-2xl mx-auto">
            무료로 CSV 파일을 업로드하고 몇 분 안에 전문적인 그래프를 만들어보세요
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => navigate('/dashboard')}
              size="lg"
              className="bg-white text-blue-600 hover:bg-gray-50 dark:bg-gray-800 dark:text-blue-400 dark:hover:bg-gray-700 px-8 py-3"
            >
              무료로 시작하기
            </Button>
            <p className="text-sm text-blue-200 dark:text-blue-300">신용카드 불필요 • 즉시 사용 가능</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 md:px-16 py-8 bg-gray-900 dark:bg-black text-gray-400 dark:text-gray-500">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-6 w-6 text-blue-400 dark:text-blue-500" />
            <span className="text-lg text-white dark:text-gray-200">Graph-It</span>
          </div>
          <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-8 text-sm">
            <span>© 2025 Graph-It Team</span>
            <span>문의: graphit@example.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
