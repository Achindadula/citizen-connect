import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'react-toastify';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [recentIssues, setRecentIssues] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsData, categoryData, recentData] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getCategoryBreakdown(),
        dashboardService.getRecentIssues(5),
      ]);
      setStats(statsData);
      setCategoryBreakdown(categoryData);
      setRecentIssues(recentData);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    }
  };

  if (!stats) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  const statusData = [
    { name: 'Pending', value: stats.pendingIssues },
    { name: 'In Progress', value: stats.inProgressIssues },
    { name: 'Resolved', value: stats.resolvedIssues },
    { name: 'Rejected', value: stats.rejectedIssues },
  ].filter(item => item.value > 0); // Filter out zero values to prevent label overlap

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <Link
          to="/admin/reports"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow"
        >
          View Reports
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-gray-600 text-sm">Total Issues</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.totalIssues}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg shadow-md p-6">
          <h3 className="text-yellow-800 text-sm">Pending</h3>
          <p className="text-3xl font-bold text-yellow-900">{stats.pendingIssues}</p>
        </div>
        <div className="bg-blue-50 rounded-lg shadow-md p-6">
          <h3 className="text-blue-800 text-sm">In Progress</h3>
          <p className="text-3xl font-bold text-blue-900">{stats.inProgressIssues}</p>
        </div>
        <div className="bg-green-50 rounded-lg shadow-md p-6">
          <h3 className="text-green-800 text-sm">Resolved</h3>
          <p className="text-3xl font-bold text-green-900">{stats.resolvedIssues}</p>
        </div>
        <div className="bg-red-50 rounded-lg shadow-md p-6">
          <h3 className="text-red-800 text-sm">Rejected</h3>
          <p className="text-3xl font-bold text-red-900">{stats.rejectedIssues}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Issues by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">Issues by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Issues */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Recent Issues</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Reporter
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentIssues.map((issue) => (
                <tr key={issue.id}>
                  <td className="px-6 py-4 whitespace-nowrap">{issue.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{issue.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded ${
                      issue.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      issue.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                      issue.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {issue.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">{issue.userName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/issues/${issue.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View & Update
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
