import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { Badge } from "../components/ui/badge";
import { BarChart3, ArrowLeft, ArrowRight, CheckCircle2, Upload, FileText, TrendingUp, BarChart, Play, BookOpen } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { toast } from "sonner@2.0.3";

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  content: string;
  tips: string[];
  action?: {
    label: string;
    path: string;
  };
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 1,
    title: "CSV 파일 준비하기",
    description: "데이터 시각화를 위한 CSV 파일을 준비하는 방법을 알아봅니다",
    content: `
CSV(Comma-Separated Values) 파일은 가장 기본적인 데이터 형식입니다.

**CSV 파일 구조:**
- 첫 번째 줄: 열 이름 (헤더)
- 이후 줄들: 실제 데이터
- 각 값은 쉼표(,)로 구분

**예시:**
\`\`\`
날짜,카테고리,매출액,수량
2025-01,전자제품,1200000,45
2025-01,의류,850000,120
2025-02,전자제품,1350000,52
\`\`\`

**주의사항:**
- 열 이름은 영문 또는 한글 사용 가능
- 숫자 데이터는 쉼표 없이 입력
- 날짜는 일관된 형식 사용
- 빈 셀이 없도록 주의
    `,
    tips: [
      "Excel이나 Google Sheets에서 '다른 이름으로 저장' > 'CSV' 선택",
      "첫 행에는 반드시 열 이름을 포함하세요",
      "특수문자나 공백은 피하는 것이 좋습니다",
      "파일 크기는 10MB 이하로 유지하세요"
    ],
    action: {
      label: "샘플 템플릿 보기",
      path: "/templates"
    }
  },
  {
    id: 2,
    title: "파일 업로드하기",
    description: "준비한 CSV 파일을 Graph-It에 업로드하는 방법",
    content: `
Graph-It은 간단한 드래그 앤 드롭 방식으로 파일을 업로드할 수 있습니다.

**업로드 방법:**

1. **드래그 앤 드롭**
   - CSV 파일을 브라우저 창으로 드래그
   - 업로드 영역에 파일을 놓기

2. **클릭하여 선택**
   - 업로드 영역 클릭
   - 파일 탐색기에서 CSV 파일 선택

3. **샘플 파일 사용**
   - 연습을 위한 샘플 파일 제공
   - 원하는 샘플 클릭으로 즉시 시작

**지원 형식:**
- CSV 파일 (.csv)
- 최대 크기: 10MB
- UTF-8 인코딩 권장
    `,
    tips: [
      "파일명에 한글이 포함되어도 괜찮습니다",
      "여러 파일을 동시에 업로드할 수 없습니다",
      "샘플 파일로 먼저 연습해보세요",
      "업로드 후에도 파일 변경이 가능합니다"
    ],
    action: {
      label: "파일 업로드 하러 가기",
      path: "/upload"
    }
  },
  {
    id: 3,
    title: "데이터 확인하기",
    description: "업로드된 데이터를 미리보고 검증하는 단계",
    content: `
데이터를 시각화하기 전에 올바르게 업로드되었는지 확인하는 중요한 단계입니다.

**확인 사항:**

1. **데이터 테이블**
   - 모든 행과 열이 올바르게 표시되는지 확인
   - 데이터 타입이 적절한지 검토
   - 누락된 값이 없는지 확인

2. **통계 정보**
   - 총 행 수: 데이터 포인트의 개수
   - 열 수: 분석할 수 있는 항목 수
   - 데이터 타입: 숫자형, 텍스트형 등

3. **열 정보**
   - 각 열의 이름과 타입 확인
   - NULL 값 허용 여부 확인
   - 필요시 열 이름 수정 가능

**데이터 품질 체크:**
- ✓ 숫자가 숫자로 인식되는가?
- ✓ 날짜가 올바른 형식인가?
- ✓ 카테고리가 일관성 있는가?
- ✓ 이상한 값이나 오류가 없는가?
    `,
    tips: [
      "데이터 미리보기에서 스크롤하여 전체를 확인하세요",
      "이상한 값이 있다면 원본 CSV를 수정 후 재업로드하세요",
      "열 정보를 통해 데이터 타입을 확인하세요",
      "문제가 있으면 '이전' 버튼으로 돌아가 파일을 변경할 수 있습니다"
    ]
  },
  {
    id: 4,
    title: "차트 유형 선택하기",
    description: "데이터에 가장 적합한 차트 유형을 선택하는 방법",
    content: `
데이터의 특성에 따라 적절한 차트를 선택하는 것이 중요합니다.

**차트 유형별 특징:**

**1. 라인 차트 (Line Chart)**
   - 📈 시간에 따른 추이 표현
   - 연속적인 데이터에 적합
   - 예: 월별 매출, 일일 방문자 수

**2. 바 차트 (Bar Chart)**
   - 📊 카테고리 간 비교
   - 명확한 크기 비교에 적합
   - 예: 제품별 판매량, 지역별 매출

**3. 파이 차트 (Pie Chart)**
   - 🥧 전체에서 차지하는 비율
   - 5-7개 이하의 카테고리에 적합
   - 예: 시장 점유율, 예산 구성

**4. 영역 차트 (Area Chart)**
   - 📉 누적 변화 표현
   - 여러 항목의 추이 비교
   - 예: 누적 사용자 수, 스택 매출

**선택 가이드:**
- 시간 변화 → 라인/영역 차트
- 비교 분석 → 바 차트
- 비율 표현 → 파이 차트
    `,
    tips: [
      "데이터의 목적을 먼저 생각하세요",
      "여러 차트를 시도해보고 가장 명확한 것을 선택하세요",
      "파이 차트는 카테고리가 많으면 복잡해집니다",
      "라인 차트는 시계열 데이터에 가장 효과적입니다"
    ],
    action: {
      label: "차트 분석 시작하기",
      path: "/upload"
    }
  },
  {
    id: 5,
    title: "축(Axis) 설정하기",
    description: "X축과 Y축에 표시할 데이터를 선택하는 방법",
    content: `
차트의 가로축(X축)과 세로축(Y축)을 올바르게 설정하는 것이 핵심입니다.

**X축 (가로축):**
- 일반적으로 독립 변수
- 시간, 카테고리, 그룹 등
- 예: 날짜, 제품명, 지역

**Y축 (세로축):**
- 측정하고자 하는 값 (종속 변수)
- 숫자형 데이터
- 예: 매출액, 수량, 비율

**그룹화 (선택사항):**
- 데이터를 추가로 분류
- 여러 선이나 막대로 표현
- 예: 카테고리별, 제품별

**예시:**
- X축: 월(1월, 2월, 3월...)
- Y축: 매출액
- 그룹: 제품 카테고리
→ 결과: 월별로 카테고리별 매출을 비교하는 차트

**주의사항:**
- Y축은 반드시 숫자형 데이터여야 함
- X축은 텍스트나 날짜도 가능
- 그룹화는 차트를 더 복잡하게 만들 수 있음
    `,
    tips: [
      "가장 중요한 지표를 Y축으로 설정하세요",
      "X축은 분석하고 싶은 기준으로 선택하세요",
      "그룹화는 꼭 필요한 경우에만 사용하세요",
      "설정 미리보기로 결과를 확인할 수 있습니다"
    ]
  },
  {
    id: 6,
    title: "그래프 생성 및 저장",
    description: "최종 그래프를 생성하고 프로젝트로 저장하는 방법",
    content: `
모든 설정을 완료하면 그래프를 생성하고 저장할 수 있습니다.

**그래프 생성:**
1. 설정 확인
   - 차트 유형, X/Y축 재확인
   - 미리보기로 최종 점검

2. '그래프 생성' 클릭
   - 즉시 시각화 결과 표시
   - 인터랙티브 차트로 표현

**프로젝트 저장:**
1. '프로젝트 저장' 버튼 클릭
2. 프로젝트 이름 입력
3. 설명 추가 (선택사항)
4. 태그 추가로 나중에 쉽게 찾기

**추가 작업:**
- 📥 **다운로드**: PNG 이미지로 저장
- 🔗 **공유**: 링크로 다른 사람과 공유
- ✏️ **수정**: 설정을 변경하여 다시 생성
- ⭐ **즐겨찾기**: 자주 사용하는 프로젝트 표시

**프로젝트 관리:**
- 대시보드에서 모든 프로젝트 확인
- 프로젝트별 상세 정보 및 편집
- 검색과 필터로 쉽게 찾기
    `,
    tips: [
      "프로젝트 이름은 나중에 찾기 쉽게 구체적으로 작성하세요",
      "설명에 분석 목적이나 특이사항을 메모하세요",
      "태그를 활용하면 프로젝트 관리가 쉬워집니다",
      "저장 후에도 언제든 수정할 수 있습니다"
    ],
    action: {
      label: "첫 프로젝트 만들기",
      path: "/upload"
    }
  }
];

export default function TutorialPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const progress = ((completedSteps.length) / tutorialSteps.length) * 100;

  const handleMarkComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
      toast.success("단계를 완료했습니다! 🎉");
    }
  };

  const handleNextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const currentTutorial = tutorialSteps[currentStep];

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
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            대시보드
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 md:px-8 py-8 max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 md:p-12 mb-8 text-white">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl mb-4">
              Graph-It 튜토리얼 📚
            </h1>
            <p className="text-lg text-purple-100 mb-6">
              단계별로 따라하면서 데이터 시각화 마스터가 되어보세요!
              초보자도 쉽게 따라할 수 있는 친절한 가이드입니다.
            </p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>학습 진행률</span>
                <span>{completedSteps.length} / {tutorialSteps.length} 완료</span>
              </div>
              <Progress value={progress} className="h-2 bg-purple-400" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Steps List */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5" />
                  <span>학습 단계</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {tutorialSteps.map((step, index) => (
                  <button
                    key={step.id}
                    onClick={() => setCurrentStep(index)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      currentStep === index
                        ? "bg-blue-100 border-2 border-blue-600"
                        : completedSteps.includes(step.id)
                        ? "bg-green-50 border border-green-200"
                        : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        completedSteps.includes(step.id)
                          ? "bg-green-600"
                          : currentStep === index
                          ? "bg-blue-600"
                          : "bg-gray-300"
                      }`}>
                        {completedSteps.includes(step.id) ? (
                          <CheckCircle2 className="h-4 w-4 text-white" />
                        ) : (
                          <span className="text-xs text-white">{step.id}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {step.title}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content - Current Step */}
          <div className="lg:col-span-3 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Badge variant="secondary">Step {currentTutorial.id}</Badge>
                      {completedSteps.includes(currentTutorial.id) && (
                        <Badge className="bg-green-600">완료됨 ✓</Badge>
                      )}
                    </div>
                    <CardTitle className="text-2xl mb-2">{currentTutorial.title}</CardTitle>
                    <CardDescription className="text-base">
                      {currentTutorial.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Content */}
                <div className="prose max-w-none">
                  <div className="whitespace-pre-line text-gray-700 leading-relaxed">
                    {currentTutorial.content}
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h4 className="font-medium text-blue-900 mb-3 flex items-center">
                    <span className="mr-2">💡</span>
                    유용한 팁
                  </h4>
                  <ul className="space-y-2">
                    {currentTutorial.tips.map((tip, index) => (
                      <li key={index} className="text-sm text-blue-800 flex items-start">
                        <span className="mr-2">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                {currentTutorial.action && (
                  <div className="flex justify-center">
                    <Button
                      onClick={() => navigate(currentTutorial.action!.path)}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      {currentTutorial.action.label}
                    </Button>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={handlePrevStep}
                    disabled={currentStep === 0}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    이전
                  </Button>

                  {!completedSteps.includes(currentTutorial.id) && (
                    <Button
                      variant="outline"
                      onClick={() => handleMarkComplete(currentTutorial.id)}
                      className="border-green-600 text-green-600 hover:bg-green-50"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      완료 표시
                    </Button>
                  )}

                  <Button
                    onClick={handleNextStep}
                    disabled={currentStep === tutorialSteps.length - 1}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    다음
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Reference */}
            <Card>
              <CardHeader>
                <CardTitle>빠른 참조 가이드</CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="shortcuts">
                    <AccordionTrigger>키보드 단축키</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>다음 단계</span>
                          <kbd className="px-2 py-1 bg-gray-100 rounded">→</kbd>
                        </div>
                        <div className="flex justify-between">
                          <span>이전 단계</span>
                          <kbd className="px-2 py-1 bg-gray-100 rounded">←</kbd>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="faq">
                    <AccordionTrigger>자주 묻는 질문</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="font-medium">Q: CSV 파일은 어디서 만드나요?</p>
                          <p className="text-gray-600">A: Excel, Google Sheets, Numbers 등에서 '다른 이름으로 저장'으로 CSV 형식을 선택하면 됩니다.</p>
                        </div>
                        <div>
                          <p className="font-medium">Q: 무료로 사용할 수 있나요?</p>
                          <p className="text-gray-600">A: 네, Graph-It의 모든 기능을 무료로 사용하실 수 있습니다.</p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
