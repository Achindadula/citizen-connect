import { useState, useEffect, useMemo } from 'react';
import { toast } from 'react-toastify';
import { reportsService, ReportFilters } from '../services/reportsService';
import { Link } from 'react-router-dom';
import {
  ResolutionTimeReport, AuthorityPerformance, CategoryResolution,
  CitizenEngagementReport, CategoryEngagement, TopReporter,
  SlaBreachReport, SlaBreachItem, IssueLocation,
} from '../types';
import IssuesMapView from '../components/IssuesMapView';

const CATEGORIES = ['', 'Road', 'Trash', 'Water', 'Streetlight', 'Other'];

const formatHours = (hours: number): string => {
  if (hours <= 0) return '-';
  if (hours < 24) return `${hours.toFixed(1)} h`;
  const days = hours / 24;
  return `${days.toFixed(1)} d`;
};

type SortKey<T> = keyof T;
type SortDir = 'asc' | 'desc';

const downloadCsv = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const csv = [headers, ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const SortIndicator = ({ active, dir }: { active: boolean; dir: SortDir }) => (
  <span className="text-gray-400 ml-1">{active ? (dir === 'asc' ? '▲' : '▼') : '↕'}</span>
);

const ReportsPage = () => {
  type TabKey = 'sla' | 'authority' | 'citizen' | 'breach' | 'map';
  const [activeTab, setActiveTab] = useState<TabKey>('sla');
  const [filters, setFilters] = useState<ReportFilters>({});
  const [resolution, setResolution] = useState<ResolutionTimeReport | null>(null);
  const [authorities, setAuthorities] = useState<AuthorityPerformance[]>([]);
  const [citizenReport, setCitizenReport] = useState<CitizenEngagementReport | null>(null);
  const [breachReport, setBreachReport] = useState<SlaBreachReport | null>(null);
  const [breachThreshold, setBreachThreshold] = useState<number>(7);
  const [breachSort, setBreachSort] = useState<{ key: SortKey<SlaBreachItem>; dir: SortDir }>({
    key: 'daysOverdue', dir: 'desc',
  });
  const [mapLocations, setMapLocations] = useState<IssueLocation[]>([]);
  const [mapColorBy, setMapColorBy] = useState<'status' | 'category'>('status');
  const [mapStatus, setMapStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const [catSort, setCatSort] = useState<{ key: SortKey<CategoryResolution>; dir: SortDir }>({
    key: 'averageHours', dir: 'desc',
  });
  const [authSort, setAuthSort] = useState<{ key: SortKey<AuthorityPerformance>; dir: SortDir }>({
    key: 'resolvedCount', dir: 'desc',
  });
  const [engSort, setEngSort] = useState<{ key: SortKey<CategoryEngagement>; dir: SortDir }>({
    key: 'totalIssues', dir: 'desc',
  });
  const [repSort, setRepSort] = useState<{ key: SortKey<TopReporter>; dir: SortDir }>({
    key: 'issueCount', dir: 'desc',
  });

  const loadReports = async () => {
    setLoading(true);
    try {
      const [res, auth, cit, breach, locs] = await Promise.all([
        reportsService.getResolutionTime(filters),
        reportsService.getAuthorityPerformance(filters),
        reportsService.getCitizenEngagement(filters),
        reportsService.getSlaBreach(breachThreshold),
        reportsService.getIssueLocations({ ...filters, status: mapStatus || undefined }),
      ]);
      setResolution(res);
      setAuthorities(auth);
      setCitizenReport(cit);
      setBreachReport(breach);
      setMapLocations(locs);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totalResolved = resolution?.resolvedCount || 0;

  const sortedCategories = useMemo(() => {
    if (!resolution) return [];
    const data = [...resolution.byCategory];
    const { key, dir } = catSort;
    data.sort((a, b) => {
      const av = a[key] as number | string;
      const bv = b[key] as number | string;
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [resolution, catSort]);

  const sortedAuthorities = useMemo(() => {
    const data = [...authorities];
    const { key, dir } = authSort;
    data.sort((a, b) => {
      const av = a[key] as number | string;
      const bv = b[key] as number | string;
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [authorities, authSort]);

  const toggleCatSort = (key: SortKey<CategoryResolution>) => {
    setCatSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' });
  };

  const toggleAuthSort = (key: SortKey<AuthorityPerformance>) => {
    setAuthSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' });
  };

  const toggleEngSort = (key: SortKey<CategoryEngagement>) => {
    setEngSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' });
  };

  const toggleRepSort = (key: SortKey<TopReporter>) => {
    setRepSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' });
  };

  const sortedEngagement = useMemo(() => {
    if (!citizenReport) return [];
    const data = [...citizenReport.categoryBreakdown];
    const { key, dir } = engSort;
    data.sort((a, b) => {
      const av = a[key] as number | string;
      const bv = b[key] as number | string;
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [citizenReport, engSort]);

  const sortedReporters = useMemo(() => {
    if (!citizenReport) return [];
    const data = [...citizenReport.topReporters];
    const { key, dir } = repSort;
    data.sort((a, b) => {
      const av = a[key] as number | string;
      const bv = b[key] as number | string;
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [citizenReport, repSort]);

  const exportEngagement = () => {
    if (sortedEngagement.length === 0) { toast.info('No data to export'); return; }
    downloadCsv(
      `citizen-engagement-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Category', 'Total Issues', 'Unique Reporters', 'Resolved', 'Resolution Rate %'],
      sortedEngagement.map(e => [
        e.category, e.totalIssues, e.uniqueReporters, e.resolvedCount, `${e.resolutionRate}%`,
      ])
    );
  };

  const exportReporters = () => {
    if (sortedReporters.length === 0) { toast.info('No data to export'); return; }
    downloadCsv(
      `top-reporters-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Citizen', 'Email', 'Issues Reported', 'Resolved'],
      sortedReporters.map(r => [r.fullName, r.email, r.issueCount, r.resolvedCount])
    );
  };

  const toggleBreachSort = (key: SortKey<SlaBreachItem>) => {
    setBreachSort(prev => prev.key === key
      ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      : { key, dir: 'desc' });
  };

  const sortedBreachItems = useMemo(() => {
    if (!breachReport) return [];
    const data = [...breachReport.items];
    const { key, dir } = breachSort;
    data.sort((a, b) => {
      const av = (a[key] ?? '') as number | string;
      const bv = (b[key] ?? '') as number | string;
      if (av < bv) return dir === 'asc' ? -1 : 1;
      if (av > bv) return dir === 'asc' ? 1 : -1;
      return 0;
    });
    return data;
  }, [breachReport, breachSort]);

  const exportBreaches = () => {
    if (sortedBreachItems.length === 0) { toast.info('No data to export'); return; }
    downloadCsv(
      `sla-breach-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Issue ID', 'Title', 'Category', 'Status', 'Reporter',
        'Authority', 'District', 'Created', 'Days Open', 'Days Overdue'],
      sortedBreachItems.map(b => [
        b.issueId, b.title, b.category, b.status, b.reporterName,
        b.authorityName || '', b.district || '',
        new Date(b.createdAt).toLocaleDateString(),
        b.daysOpen, b.daysOverdue,
      ])
    );
  };

  const exportCategories = () => {
    if (sortedCategories.length === 0) { toast.info('No data to export'); return; }
    downloadCsv(
      `resolution-by-category-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Category', 'Resolved Count', 'Avg Hours', '% of Total'],
      sortedCategories.map(c => [
        c.category, c.resolvedCount, c.averageHours,
        totalResolved > 0 ? `${((c.resolvedCount / totalResolved) * 100).toFixed(1)}%` : '0%',
      ])
    );
  };

  const exportAuthorities = () => {
    if (sortedAuthorities.length === 0) { toast.info('No data to export'); return; }
    downloadCsv(
      `authority-performance-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Authority', 'Type', 'District', 'Category', 'Email',
        'Assigned', 'Resolved', 'In Progress', 'Pending',
        'Avg Resolution (h)', 'Avg Rating', 'Ratings'],
      sortedAuthorities.map(a => [
        a.authorityName, a.authorityType, a.district, a.category, a.email,
        a.assignedCount, a.resolvedCount, a.inProgressCount, a.pendingCount,
        a.averageResolutionHours, a.averageRating, a.ratingCount,
      ])
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white/85 backdrop-blur-md rounded-xl shadow-xl border border-white/40 p-6 mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-indigo-900 bg-clip-text text-transparent">Reports</h1>
      </div>

      {/* Tabs — segmented pill control */}
      <div className="mb-6">
        <div className="inline-flex p-1 bg-gray-100 rounded-xl shadow-inner" role="tablist" aria-label="Report tabs">
          <button
            role="tab"
            aria-selected={activeTab === 'sla'}
            onClick={() => setActiveTab('sla')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'sla'
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Resolution Time (SLA)
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'authority'}
            onClick={() => setActiveTab('authority')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'authority'
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-5.13a4 4 0 11-8 0 4 4 0 018 0zm6 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Authority Performance
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'citizen'}
            onClick={() => setActiveTab('citizen')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'citizen'
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Citizen Engagement
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'breach'}
            onClick={() => setActiveTab('breach')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'breach'
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M4.93 19h14.14a2 2 0 001.74-3L13.74 4a2 2 0 00-3.48 0L3.2 16a2 2 0 001.73 3z" />
            </svg>
            SLA Breach
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'map'}
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'map'
                ? 'bg-white text-blue-600 shadow-sm ring-1 ring-gray-200'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0L6.343 16.657A8 8 0 1117.657 16.657z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Issue Map
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
            <input
              type="date"
              className="w-full border rounded px-3 py-2"
              value={filters.fromDate || ''}
              onChange={(e) => setFilters({ ...filters, fromDate: e.target.value || undefined })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
            <input
              type="date"
              className="w-full border rounded px-3 py-2"
              value={filters.toDate || ''}
              onChange={(e) => setFilters({ ...filters, toDate: e.target.value || undefined })}
            />
          </div>
          {activeTab === 'sla' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                className="w-full border rounded px-3 py-2"
                value={filters.category || ''}
                onChange={(e) => setFilters({ ...filters, category: e.target.value || undefined })}
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c || 'All'}</option>
                ))}
              </select>
            </div>
          ) : (
            <div />
          )}
          <div className="flex items-end gap-2">
            <button
              onClick={loadReports}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Apply'}
            </button>
            <button
              onClick={() => setFilters({})}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Resolution time KPIs */}
      {activeTab === 'sla' && (
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Resolution Time (SLA)</h2>
        {resolution && resolution.resolvedCount > 0 ? (
          <>
            <div className="grid md:grid-cols-5 gap-4 mb-6">
              <div className="bg-gray-50 rounded p-4">
                <p className="text-xs text-gray-500">Resolved</p>
                <p className="text-2xl font-bold">{resolution.resolvedCount}</p>
              </div>
              <div className="bg-blue-50 rounded p-4">
                <p className="text-xs text-blue-700">Average</p>
                <p className="text-2xl font-bold text-blue-900">{formatHours(resolution.averageHours)}</p>
              </div>
              <div className="bg-indigo-50 rounded p-4">
                <p className="text-xs text-indigo-700">Median</p>
                <p className="text-2xl font-bold text-indigo-900">{formatHours(resolution.medianHours)}</p>
              </div>
              <div className="bg-green-50 rounded p-4">
                <p className="text-xs text-green-700">Fastest</p>
                <p className="text-2xl font-bold text-green-900">{formatHours(resolution.fastestHours)}</p>
              </div>
              <div className="bg-red-50 rounded p-4">
                <p className="text-xs text-red-700">Slowest</p>
                <p className="text-2xl font-bold text-red-900">{formatHours(resolution.slowestHours)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">By Category</h3>
              <button
                onClick={exportCategories}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm"
              >
                Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      onClick={() => toggleCatSort('category')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                    >
                      Category <SortIndicator active={catSort.key === 'category'} dir={catSort.dir} />
                    </th>
                    <th
                      onClick={() => toggleCatSort('resolvedCount')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                    >
                      Resolved <SortIndicator active={catSort.key === 'resolvedCount'} dir={catSort.dir} />
                    </th>
                    <th
                      onClick={() => toggleCatSort('averageHours')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                    >
                      Avg Resolution <SortIndicator active={catSort.key === 'averageHours'} dir={catSort.dir} />
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      % of Total
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedCategories.map(c => {
                    const pct = totalResolved > 0 ? (c.resolvedCount / totalResolved) * 100 : 0;
                    return (
                      <tr key={c.category}>
                        <td className="px-4 py-3 font-medium text-gray-900">{c.category}</td>
                        <td className="px-4 py-3 text-right">{c.resolvedCount}</td>
                        <td className="px-4 py-3 text-right">{formatHours(c.averageHours)}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-24 bg-gray-200 rounded h-2 overflow-hidden">
                              <div className="bg-blue-500 h-2" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-sm w-12 text-right">{pct.toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="text-gray-500">No resolved issues in the selected range.</p>
        )}
      </div>
      )}

      {/* Authority performance */}
      {activeTab === 'authority' && (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Authority Performance</h2>
          <button
            onClick={exportAuthorities}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
          >
            Export CSV
          </button>
        </div>

        {sortedAuthorities.length === 0 ? (
          <p className="text-gray-500">No authorities found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    onClick={() => toggleAuthSort('authorityName')}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Authority <SortIndicator active={authSort.key === 'authorityName'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('district')}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    District <SortIndicator active={authSort.key === 'district'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('category')}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Category <SortIndicator active={authSort.key === 'category'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('assignedCount')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Assigned <SortIndicator active={authSort.key === 'assignedCount'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('resolvedCount')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Resolved <SortIndicator active={authSort.key === 'resolvedCount'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('inProgressCount')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    In Progress <SortIndicator active={authSort.key === 'inProgressCount'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('pendingCount')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Pending <SortIndicator active={authSort.key === 'pendingCount'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('averageResolutionHours')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Avg Resolution <SortIndicator active={authSort.key === 'averageResolutionHours'} dir={authSort.dir} />
                  </th>
                  <th
                    onClick={() => toggleAuthSort('averageRating')}
                    className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                  >
                    Rating <SortIndicator active={authSort.key === 'averageRating'} dir={authSort.dir} />
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedAuthorities.map(a => (
                  <tr key={a.authorityId}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{a.authorityName}</div>
                      <div className="text-xs text-gray-500">
                        {a.authorityType ? `${a.authorityType} · ` : ''}{a.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">{a.district || '-'}</td>
                    <td className="px-4 py-3">{a.category || '-'}</td>
                    <td className="px-4 py-3 text-right">{a.assignedCount}</td>
                    <td className="px-4 py-3 text-right text-green-700 font-medium">{a.resolvedCount}</td>
                    <td className="px-4 py-3 text-right">{a.inProgressCount}</td>
                    <td className="px-4 py-3 text-right">{a.pendingCount}</td>
                    <td className="px-4 py-3 text-right">{formatHours(a.averageResolutionHours)}</td>
                    <td className="px-4 py-3 text-right">
                      {a.ratingCount > 0
                        ? `${a.averageRating.toFixed(1)} ★ (${a.ratingCount})`
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {/* Citizen engagement */}
      {activeTab === 'citizen' && (
        <div className="space-y-8">
          {/* KPIs */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-md p-4">
              <p className="text-xs text-gray-500">Total Citizens</p>
              <p className="text-2xl font-bold text-gray-900">
                {citizenReport?.totalCitizens ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <p className="text-xs text-gray-500">Reporting Citizens</p>
              <p className="text-2xl font-bold text-blue-700">
                {citizenReport?.reportingCitizens ?? 0}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <p className="text-xs text-gray-500">Engagement Rate</p>
              <p className="text-2xl font-bold text-indigo-700">
                {citizenReport && citizenReport.totalCitizens > 0
                  ? `${((citizenReport.reportingCitizens / citizenReport.totalCitizens) * 100).toFixed(1)}%`
                  : '0%'}
              </p>
            </div>
          </div>

          {/* Category engagement */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Category Engagement</h2>
              <button
                onClick={exportEngagement}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
              >
                Export CSV
              </button>
            </div>

            {sortedEngagement.length === 0 ? (
              <p className="text-gray-500">No citizen-reported issues in this range.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        onClick={() => toggleEngSort('category')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Category <SortIndicator active={engSort.key === 'category'} dir={engSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleEngSort('totalIssues')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Total Issues <SortIndicator active={engSort.key === 'totalIssues'} dir={engSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleEngSort('uniqueReporters')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Unique Citizens <SortIndicator active={engSort.key === 'uniqueReporters'} dir={engSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleEngSort('resolvedCount')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Resolved <SortIndicator active={engSort.key === 'resolvedCount'} dir={engSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleEngSort('resolutionRate')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Resolution Rate <SortIndicator active={engSort.key === 'resolutionRate'} dir={engSort.dir} />
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedEngagement.map(e => (
                      <tr key={e.category}>
                        <td className="px-4 py-3 font-medium text-gray-900">{e.category}</td>
                        <td className="px-4 py-3 text-right">{e.totalIssues}</td>
                        <td className="px-4 py-3 text-right">{e.uniqueReporters}</td>
                        <td className="px-4 py-3 text-right text-green-700 font-medium">{e.resolvedCount}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-24 bg-gray-200 rounded h-2 overflow-hidden">
                              <div
                                className={`h-2 ${e.resolutionRate >= 70 ? 'bg-green-500' : e.resolutionRate >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${e.resolutionRate}%` }}
                              />
                            </div>
                            <span className="text-sm w-12 text-right">{e.resolutionRate}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Top reporters */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Top Reporters</h2>
              <button
                onClick={exportReporters}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
              >
                Export CSV
              </button>
            </div>

            {sortedReporters.length === 0 ? (
              <p className="text-gray-500">No reporters in this range.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
                      <th
                        onClick={() => toggleRepSort('fullName')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Citizen <SortIndicator active={repSort.key === 'fullName'} dir={repSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleRepSort('issueCount')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Issues Reported <SortIndicator active={repSort.key === 'issueCount'} dir={repSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleRepSort('resolvedCount')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Resolved <SortIndicator active={repSort.key === 'resolvedCount'} dir={repSort.dir} />
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedReporters.map((r, idx) => (
                      <tr key={r.userId}>
                        <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-gray-900">{r.fullName}</div>
                          <div className="text-xs text-gray-500">{r.email}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-medium">{r.issueCount}</td>
                        <td className="px-4 py-3 text-right text-green-700">{r.resolvedCount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SLA Breach */}
      {activeTab === 'breach' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SLA threshold (days)
                </label>
                <input
                  type="number"
                  min={0}
                  className="border rounded px-3 py-2 w-32"
                  value={breachThreshold}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setBreachThreshold(Number.isFinite(v) && v >= 0 ? v : 0);
                  }}
                />
              </div>
              <button
                onClick={loadReports}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Apply'}
              </button>
              <p className="text-xs text-gray-500 ml-auto">
                {breachThreshold === 0
                  ? 'Showing every open issue (threshold 0 — including today\'s reports).'
                  : `Open issues older than ${breachThreshold} day(s) are flagged as breaching.`}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-md p-4">
              <p className="text-xs text-gray-500">Total Open Issues</p>
              <p className="text-2xl font-bold text-gray-900">{breachReport?.totalOpen ?? 0}</p>
            </div>
            <div className="bg-red-50 rounded-lg shadow-md p-4">
              <p className="text-xs text-red-700">Breaching SLA</p>
              <p className="text-2xl font-bold text-red-900">{breachReport?.breachingCount ?? 0}</p>
            </div>
            <div className="bg-orange-50 rounded-lg shadow-md p-4">
              <p className="text-xs text-orange-700">Breach Rate</p>
              <p className="text-2xl font-bold text-orange-900">
                {breachReport ? `${breachReport.breachRate}%` : '0%'}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Overdue Issues</h2>
              <button
                onClick={exportBreaches}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
              >
                Export CSV
              </button>
            </div>

            {sortedBreachItems.length === 0 ? (
              <p className="text-gray-500">
                {breachThreshold === 0
                  ? 'No open issues right now. 🎉'
                  : `No issues breach the ${breachThreshold}-day SLA. 🎉`}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        onClick={() => toggleBreachSort('issueId')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        ID <SortIndicator active={breachSort.key === 'issueId'} dir={breachSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleBreachSort('title')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Title <SortIndicator active={breachSort.key === 'title'} dir={breachSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleBreachSort('category')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Category <SortIndicator active={breachSort.key === 'category'} dir={breachSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleBreachSort('status')}
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Status <SortIndicator active={breachSort.key === 'status'} dir={breachSort.dir} />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Authority
                      </th>
                      <th
                        onClick={() => toggleBreachSort('daysOpen')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Days Open <SortIndicator active={breachSort.key === 'daysOpen'} dir={breachSort.dir} />
                      </th>
                      <th
                        onClick={() => toggleBreachSort('daysOverdue')}
                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase cursor-pointer select-none"
                      >
                        Days Overdue <SortIndicator active={breachSort.key === 'daysOverdue'} dir={breachSort.dir} />
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedBreachItems.map(b => (
                      <tr key={b.issueId}>
                        <td className="px-4 py-3 text-gray-500">#{b.issueId}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{b.title}</td>
                        <td className="px-4 py-3">{b.category}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs rounded ${
                            b.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                            b.status === 'InProgress' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {b.authorityName ? (
                            <>
                              <div className="text-sm text-gray-900">{b.authorityName}</div>
                              {b.district && <div className="text-xs text-gray-500">{b.district}</div>}
                            </>
                          ) : (
                            <span className="text-xs text-gray-400">Unassigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">{b.daysOpen}</td>
                        <td className="px-4 py-3 text-right">
                          <span className="px-2 py-1 text-xs font-semibold rounded bg-red-100 text-red-800">
                            {b.daysOverdue === 0 ? 'Today' : `+${b.daysOverdue}d`}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            to={`/issues/${b.issueId}`}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Issue Map */}
      {activeTab === 'map' && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Color by</label>
                <select
                  className="border rounded px-3 py-2"
                  value={mapColorBy}
                  onChange={(e) => setMapColorBy(e.target.value as 'status' | 'category')}
                >
                  <option value="status">Status</option>
                  <option value="category">Category</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status filter</label>
                <select
                  className="border rounded px-3 py-2"
                  value={mapStatus}
                  onChange={(e) => setMapStatus(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <button
                onClick={loadReports}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Apply'}
              </button>
              <p className="text-xs text-gray-500 ml-auto">
                Showing {mapLocations.length} issue{mapLocations.length === 1 ? '' : 's'} on the map.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              {mapColorBy === 'status' ? (
                <>
                  <LegendDot color="#F59E0B" label="Pending" />
                  <LegendDot color="#8B5CF6" label="Assigned" />
                  <LegendDot color="#3B82F6" label="In Progress" />
                  <LegendDot color="#10B981" label="Resolved" />
                  <LegendDot color="#EF4444" label="Rejected" />
                </>
              ) : (
                <>
                  <LegendDot color="#3B82F6" label="Road" />
                  <LegendDot color="#84CC16" label="Trash" />
                  <LegendDot color="#06B6D4" label="Water" />
                  <LegendDot color="#F59E0B" label="Streetlight" />
                  <LegendDot color="#6B7280" label="Other" />
                </>
              )}
            </div>
          </div>

          <IssuesMapView locations={mapLocations} colorBy={mapColorBy} />
        </div>
      )}
    </div>
  );
};

const LegendDot = ({ color, label }: { color: string; label: string }) => (
  <span className="inline-flex items-center gap-1">
    <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
    <span className="text-gray-700">{label}</span>
  </span>
);

export default ReportsPage;
