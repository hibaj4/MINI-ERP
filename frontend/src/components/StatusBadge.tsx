import React from 'react';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes('new') || statusLower.includes('submitted')) {
      return 'bg-blue-100 text-blue-800';
    }
    if (statusLower.includes('contacted') || statusLower.includes('review')) {
      return 'bg-yellow-100 text-yellow-800';
    }
    if (statusLower.includes('qualified') || statusLower.includes('resolved')) {
      return 'bg-green-100 text-green-800';
    }
    if (statusLower.includes('converted')) {
      return 'bg-purple-100 text-purple-800';
    }
    if (statusLower.includes('lost')) {
      return 'bg-red-100 text-red-800';
    }
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
        status
      )}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;

