'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import Layout from '../../components/Layout';
import Link from 'next/link';

interface Enrollment {
  id: number;
  subject: {
    id: number;
    title: string;
    description: string;
    _count: {
      sections: number;
    };
  };
  createdAt: string;
}

interface ProgressData {
  summary: {
    totalVideos: number;
    completedVideos: number;
    progressPercentage: number;
  };
}

export default function Dashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollmentsData, progressData] = await Promise.all([
          apiService.getUserEnrollments(),
          apiService.getUserProgress(),
        ]);

        setEnrollments(enrollmentsData.enrollments);
        setProgress(progressData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="border-4 border-dashed border-gray-200 rounded-lg h-96">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">
              Welcome back, {user?.name}!
            </h1>

            {/* Progress Overview */}
            {progress && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-primary-100 rounded-full p-3">
                      <div className="w-6 h-6 bg-primary-600 rounded-full"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Total Videos</p>
                      <p className="text-2xl font-bold text-gray-900">{progress.summary.totalVideos}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-success-100 rounded-full p-3">
                      <div className="w-6 h-6 bg-success-600 rounded-full"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Completed</p>
                      <p className="text-2xl font-bold text-gray-900">{progress.summary.completedVideos}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 bg-warning-100 rounded-full p-3">
                      <div className="w-6 h-6 bg-warning-600 rounded-full"></div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Progress</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {progress.summary.progressPercentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Enrolled Subjects */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Your Courses</h2>
              {enrollments.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-500">
                    <div className="text-6xl mb-4">📚</div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-500 mb-6">Start learning by enrolling in a course</p>
                    <Link
                      href="/subjects"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
                    >
                      Browse Subjects
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {enrollments.map((enrollment) => (
                    <Link
                      key={enrollment.id}
                      href={`/subjects/${enrollment.subject.id}`}
                      className="block hover:shadow-lg transition-shadow duration-200"
                    >
                      <div className="bg-white rounded-lg shadow p-6 h-full">
                        <div className="flex items-center mb-4">
                          <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                            <div className="text-2xl">📖</div>
                          </div>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {enrollment.subject.title}
                        </h3>
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2">
                          {enrollment.subject.description || 'No description available'}
                        </p>
                        <div className="flex items-center text-sm text-gray-500">
                          <span>{enrollment.subject._count.sections} sections</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
