import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authorityService } from '../services/authorityService';
import { IssueAuthority, UpdateAuthorityStatusRequest } from '../types';
import { toast } from 'react-toastify';

const statusColors: Record<string, string> = {
  Assigned: 'bg-yellow-100 text-yellow-700',
  InProgress: 'bg-blue-100 text-blue-700',
  Resolved: 'bg-green-100 text-green-700',
};

const AuthorityDashboard = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<IssueAuthority[]>([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [updateForm, setUpdateForm] = useState<{ status: string; note: string }>({ status: '', note: '' });

  useEffect(() => {
    load();
  }, [filter]);

  const load = async () => {
    setLoading(true);
    try {
      const data = await authorityService.getMyAssignments(filter || undefined);
      setAssignments(data);
    } catch {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const openUpdate = (a: IssueAuthority) => {
    setExpandedId(expandedId === a.id ? null : a.id);
    const statusOrder = ['Assigned', 'InProgress', 'Resolved'];
    const nextStatus = statusOrder[statusOrder.indexOf(a.status) + 1] ?? a.status;
    setUpdateForm({ status: nextStatus, note: a.note || '' });
  };

  const handleUpdate = async (id: number) => {
    if (!updateForm.status) return;
    setUpdating(id);
    try {
      await authorityService.updateAssignmentStatus(id, updateForm as UpdateAuthorityStatusRequest);
      toast.success('Status updated');
      setExpandedId(null);
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, status: updateForm.status as IssueAuthority['status'], note: updateForm.note || a.note, updatedAt: new Date().toISOString() }
            : a
        )
      );
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  const counts = {
    all: assignments.length,
    Assigned: assignments.filter((a) => a.status === 'Assigned').length,
    InProgress: assignments.filter((a) => a.status === 'InProgress').length,
    Resolved: assignments.filter((a) => a.status === 'Resolved').length,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My Assignments</h1>
        <p className="text-gray-500 mt-1">Issues assigned to you by admin</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total', value: counts.all, color: 'bg-gray-100 text-gray-700' },
          { label: 'Assigned', value: counts.Assigned, color: 'bg-yellow-100 text-yellow-700' },
          { label: 'In Progress', value: counts.InProgress, color: 'bg-blue-100 text-blue-700' },
          { label: 'Resolved', value: counts.Resolved, color: 'bg-green-100 text-green-700' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-sm font-medium">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'Assigned', 'InProgress', 'Resolved'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading...</div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <svg className="h-16 w-16 mx-auto mb-4 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-lg font-medium">No assignments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColors[a.status]}`}>
                        {a.status}
                      </span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full">
                        {a.issueCategory}
                      </span>
                    </div>
                    <h3 className="font-semibold text-gray-900 text-lg truncate">{a.issueTitle}</h3>
                    <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
                      <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      {a.issueAddress || 'No address'}
                    </p>
                    {a.note && (
                      <p className="text-sm text-gray-600 mt-2 italic bg-gray-50 px-3 py-2 rounded-lg">"{a.note}"</p>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      Assigned {new Date(a.assignedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => navigate(`/issues/${a.issueId}`)}
                      className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                    >
                      View Issue
                    </button>
                    {a.status !== 'Resolved' && (
                      <button
                        onClick={() => openUpdate(a)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors"
                      >
                        Update
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Update form */}
              {expandedId === a.id && (
                <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700">Update Status</h4>
                  <div className="flex gap-2 flex-wrap">
                    {(['Assigned', 'InProgress', 'Resolved'] as const).map((s) => {
                      const statusOrder = ['Assigned', 'InProgress', 'Resolved'];
                      const isDisabled = statusOrder.indexOf(s) <= statusOrder.indexOf(a.status);
                      return (
                        <button key={s} type="button"
                          disabled={isDisabled}
                          onClick={() => !isDisabled && setUpdateForm((f) => ({ ...f, status: s }))}
                          title={isDisabled ? (s === a.status ? 'Current status' : 'Cannot go back to a previous status') : undefined}
                          className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                            isDisabled
                              ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                              : updateForm.status === s
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}>
                          {s}
                        </button>
                      );
                    })}
                  </div>
                  <textarea
                    value={updateForm.note}
                    onChange={(e) => setUpdateForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="Add an update note..."
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => setExpandedId(null)}
                      className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                      Cancel
                    </button>
                    <button onClick={() => handleUpdate(a.id)} disabled={updating === a.id}
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                      {updating === a.id ? (
                        <>
                          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          Saving...
                        </>
                      ) : 'Save Update'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AuthorityDashboard;
