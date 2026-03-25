'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/api';
import Layout from '../../components/Layout';
import Link from 'next/link';

interface Subject {
  id: number;
  title: string;
  description: string;
  _count: {
    sections: number;
    enrollments: number;
  };
}

export default function SubjectsPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<number | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await apiService.getSubjects();
        setSubjects(response.subjects);
      } catch (error) {
        console.error('Failed to fetch subjects:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  const handleEnroll = async (subjectId: number) => {
    setEnrolling(subjectId);
    try {
      await apiService.enrollInSubject(subjectId);
      // Refresh subjects to update enrollment count
      const response = await apiService.getSubjects();
      setSubjects(response.subjects);
    } catch (error: any) {
      console.error('Failed to enroll:', error);
      alert(error.response?.data?.message || 'Failed to enroll in subject');
    } finally {
      setEnrolling(null);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading subjects...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 py-6 sm:px-0">
        <div className="border-4 border-dashed border-gray-200 rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Available Subjects</h1>
            {user?.role === 'ADMIN' && (
              <Link
                href="/admin/subjects/create"
                className="btn btn-primary"
              >
                Create Subject
              </Link>
            )}
          </div>

          {subjects.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No subjects available</h3>
                <p className="text-gray-500">Check back later for new subjects</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map((subject) => (
                <div key={subject.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center mb-4">
                    <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
                      <div className="text-2xl">📖</div>
                    </div>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {subject.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-3">
                    {subject.description || 'No description available'}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{subject._count.sections} sections</span>
                    <span>{subject._count.enrollments} enrolled</span>
                  </div>
                  <div className="flex space-x-2">
                    <Link
                      href={`/subjects/${subject.id}`}
                      className="flex-1 text-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 hover:bg-gray-50"
                    >
                      View Details
                    </Link>
                    {user?.role === 'STUDENT' && (
                      <button
                        onClick={() => handleEnroll(subject.id)}
                        disabled={enrolling === subject.id}
                        className="flex-1 px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {enrolling === subject.id ? 'Enrolling...' : 'Enroll'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
