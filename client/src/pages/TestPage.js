import React from 'react';

const TestPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Page de Test
        </h1>
        <p className="text-gray-600 mb-6">
          Cette page fonctionne correctement !
        </p>
        <div className="space-y-2">
          <p className="text-sm text-gray-500">URL: {window.location.pathname}</p>
          <p className="text-sm text-gray-500">Timestamp: {new Date().toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default TestPage;










