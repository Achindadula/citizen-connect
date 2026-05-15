import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { Issue } from '../types';
import { API_BASE_URL } from '../services/api';

interface IssueCardProps {
  issue: Issue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-800">{issue.title}</h3>
        <StatusBadge status={issue.status} />
      </div>

      <p className="text-gray-600 mb-4 line-clamp-2">{issue.description}</p>

      <div className="flex items-center justify-between text-sm text-gray-500">
        <div>
          <span className="font-medium">Category:</span> {issue.category}
        </div>
        <div>
          <span className="font-medium">Reported by:</span> {issue.userName}
        </div>
      </div>

      {issue.photoUrls && issue.photoUrls.length > 0 && (
        <div className={`mt-4 grid gap-1 ${issue.photoUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {issue.photoUrls.slice(0, 4).map((url, i) => (
            <div key={url} className="relative">
              <img
                src={`${API_BASE_URL}${url}`}
                alt={`${issue.title} ${i + 1}`}
                className="w-full h-32 object-cover rounded"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              {i === 3 && issue.photoUrls!.length > 4 && (
                <div className="absolute inset-0 bg-black/50 rounded flex items-center justify-center text-white font-semibold text-lg">
                  +{issue.photoUrls!.length - 4}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 text-xs text-gray-400">
        {new Date(issue.createdAt).toLocaleDateString()}
      </div>

      <Link
        to={`/issues/${issue.id}`}
        className="mt-4 block text-center bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors"
      >
        View Details
      </Link>
    </div>
  );
};

export default IssueCard;
