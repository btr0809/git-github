import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { BarChart3, Home, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <BarChart3 className="h-10 w-10 text-blue-600" />
            </div>
          </div>
          <CardTitle className="text-3xl">404</CardTitle>
          <CardDescription className="text-lg">페이지를 찾을 수 없습니다</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center space-y-2">
            <p className="text-gray-600">
              요청하신 페이지
            </p>
            <p className="text-sm font-mono bg-gray-100 p-2 rounded break-all">
              {location.pathname}
            </p>
            <p className="text-gray-600">
              를 찾을 수 없습니다.
            </p>
          </div>

          <div className="space-y-3">
            <Button
              onClick={() => navigate("/")}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Home className="h-4 w-4 mr-2" />
              홈으로 가기
            </Button>
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="w-full"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              이전 페이지
            </Button>
          </div>

          <div className="text-center text-sm text-gray-500">
            <p>올바른 경로:</p>
            <div className="mt-2 space-y-1">
              <p className="font-mono text-xs">/login</p>
              <p className="font-mono text-xs">/signup</p>
              <p className="font-mono text-xs">/dashboard</p>
              <p className="font-mono text-xs">/upload</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
