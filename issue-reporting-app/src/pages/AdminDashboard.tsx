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
      <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6 mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-indigo-900 bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
        <Link
          to="/admin/reports"
          className="bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white px-5 py-2.5 rounded-lg shadow-lg shadow-indigo-500/30 font-medium transition-all"
        >
          View Reports
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6 hover:scale-[1.02] transition-transform">
          <h3 className="text-slate-600 text-sm font-medium">Total Issues</h3>
          <p className="text-3xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent">{stats.totalIssues}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-100/95 to-yellow-50/90 backdrop-blur-md rounded-xl shadow-xl border border-amber-200/50 p-6 hover:scale-[1.02] transition-transform">
          <h3 className="text-amber-800 text-sm font-medium">Pending</h3>
          <p className="text-3xl font-bold text-amber-900">{stats.pendingIssues}</p>
        </div>
        <div className="bg-gradient-to-br from-sky-100/95 to-blue-50/90 backdrop-blur-md rounded-xl shadow-xl border border-sky-200/50 p-6 hover:scale-[1.02] transition-transform">
          <h3 className="text-sky-800 text-sm font-medium">In Progress</h3>
          <p className="text-3xl font-bold text-sky-900">{stats.inProgressIssues}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-100/95 to-green-50/90 backdrop-blur-md rounded-xl shadow-xl border border-emerald-200/50 p-6 hover:scale-[1.02] transition-transform">
          <h3 className="text-emerald-800 text-sm font-medium">Resolved</h3>
          <p className="text-3xl font-bold text-emerald-900">{stats.resolvedIssues}</p>
        </div>
        <div className="bg-gradient-to-br from-rose-100/95 to-red-50/90 backdrop-blur-md rounded-xl shadow-xl border border-rose-200/50 p-6 hover:scale-[1.02] transition-transform">
          <h3 className="text-rose-800 text-sm font-medium">Rejected</h3>
          <p className="text-3xl font-bold text-rose-900">{stats.rejectedIssues}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6">
          <h2 className="text-xl font-bold mb-4 text-slate-800">Issues by Status</h2>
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

        <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6">
          <h2 className="text-xl font-bold mb-4 text-slate-800">Issues by Category</h2>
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
      <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6">
        <h2 className="text-xl font-bold mb-4 text-slate-800">Recent Issues</h2>
        <div className="overflow-x-auto rounded-lg border border-slate-200/60">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-gradient-to-r from-slate-800 to-indigo-900 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Reporter</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white/60 divide-y divide-slate-200/70">
              {recentIssues.map((issue) => (
                <tr key={issue.id} className="hover:bg-indigo-50/70 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-800">{issue.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{issue.category}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ring-1 ring-inset ${
                      issue.status === 'Pending' ? 'bg-amber-50 text-amber-800 ring-amber-200' :
                      issue.status === 'InProgress' ? 'bg-sky-50 text-sky-800 ring-sky-200' :
                      issue.status === 'Resolved' ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' :
                      'bg-rose-50 text-rose-800 ring-rose-200'
                    }`}>
                      {issue.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-700">{issue.userName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      to={`/issues/${issue.id}`}
                      className="text-indigo-600 hover:text-indigo-800 font-semibold hover:underline"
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
