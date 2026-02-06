import React from 'react';
import { BarChart3, Activity, TrendingUp } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  variant?: 'default' | 'dashboard' | 'minimal' | 'inline';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  message = "Đang tải dữ liệu...", 
  variant = 'default' 
}) => {
  if (variant === 'inline') {
    return (
      <div className="flex items-center space-x-1">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        {message && (
          <span className="text-xs text-blue-600 font-medium animate-pulse">
            {message}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className="flex items-center justify-center space-x-2">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-gray-600 text-sm">{message}</span>
      </div>
    );
  }

  if (variant === 'dashboard') {
    return (
      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
        {/* Header Loading Skeleton */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg mr-4">
                <BarChart3 className="h-6 w-6 text-white animate-pulse" />
              </div>
              <div>
                <div className="h-8 bg-gray-300 rounded-lg w-48 mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="h-10 bg-gray-200 rounded-lg w-48 animate-pulse"></div>
              <div className="flex space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-10 bg-gray-200 rounded-lg w-20 animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid Loading */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-gray-300 to-gray-400 rounded-xl animate-pulse"></div>
                <div className="text-right">
                  <div className="h-6 bg-gray-200 rounded w-16 mb-1 animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded w-12 animate-pulse"></div>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-24 mb-1 animate-pulse"></div>
              <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
            </div>
          ))}
        </div>

        {/* Charts Loading */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {[1, 2].map((index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg animate-pulse mr-3"></div>
                <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              </div>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Floating Loading Indicator */}
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-200">
            <div className="flex flex-col items-center space-y-4">
              {/* Animated Icons */}
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <Activity className="h-8 w-8 text-white animate-pulse" />
                </div>
              </div>
              
              {/* Loading Text */}
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Đang tải thống kê
                </h3>
                <p className="text-gray-600 text-sm">{message}</p>
              </div>

              {/* Progress Dots */}
              <div className="flex space-x-2">
                {[1, 2, 3].map((dot) => (
                  <div
                    key={dot}
                    className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
                    style={{ animationDelay: `${dot * 0.1}s` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="relative w-16 h-16 mb-4">
        <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <div className="absolute inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
          <TrendingUp className="h-6 w-6 text-white animate-pulse" />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Đang tải dữ liệu</h3>
      <p className="text-gray-600 text-sm text-center">{message}</p>
      <div className="flex space-x-1 mt-4">
        {[1, 2, 3, 4].map((dot) => (
          <div
            key={dot}
            className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
            style={{ animationDelay: `${dot * 0.1}s` }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default LoadingSpinner;