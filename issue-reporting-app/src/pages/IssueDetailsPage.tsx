import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { issueService } from '../services/issueService';
import { feedbackService } from '../services/feedbackService';
import { authorityService } from '../services/authorityService';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import GoogleMapComponent from '../components/GoogleMapComponent';
import AssignAuthorityModal from '../components/AssignAuthorityModal';
import { toast } from 'react-toastify';
import { API_BASE_URL } from '../services/api';
import { Issue } from '../types';

const PhotoSlider: React.FC<{ photos: string[]; title: string }> = ({ photos, title }) => {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const prev = () => setCurrent((c) => (c - 1 + photos.length) % photos.length);
  const next = () => setCurrent((c) => (c + 1) % photos.length);

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    else if (e.key === 'ArrowRight') next();
    else if (e.key === 'Escape') setLightbox(false);
  };

  return (
    <div className="mb-6">
      <h3 className="text-sm font-medium text-gray-500 mb-2">
        Photos <span className="text-gray-400">({current + 1}/{photos.length})</span>
      </h3>

      {/* Main slider */}
      <div className="relative rounded-xl overflow-hidden bg-black select-none" style={{ aspectRatio: '16/9' }}>
        <img
          src={`${API_BASE_URL}${photos[current]}`}
          alt={`${title} ${current + 1}`}
          className="w-full h-full object-contain cursor-zoom-in"
          onClick={() => setLightbox(true)}
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />

        {photos.length > 1 && (
          <>
            <button onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white rounded-full p-2 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white rounded-full p-2 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Dot indicators */}
        {photos.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
            {photos.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`rounded-full transition-all ${i === current ? 'bg-white w-4 h-2' : 'bg-white/50 w-2 h-2'}`} />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {photos.length > 1 && (
        <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
          {photos.map((url, i) => (
            <button key={url} onClick={() => setCurrent(i)}
              className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${i === current ? 'border-blue-500' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <img src={`${API_BASE_URL}${url}`} alt={`thumb ${i + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
          onClick={() => setLightbox(false)}
          onKeyDown={handleKey}
          tabIndex={0}
          autoFocus
        >
          <img
            src={`${API_BASE_URL}${photos[current]}`}
            alt={`${title} ${current + 1}`}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          {photos.length > 1 && (
            <>
              <button onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-colors">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white rounded-full p-3 transition-colors">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
          <button onClick={() => setLightbox(false)}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 transition-colors">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

const IssueDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [statusData, setStatusData] = useState({
    status: '',
    note: '',
  });
  const [feedbackData, setFeedbackData] = useState({
    rating: 5,
    comment: '',
  });

  useEffect(() => {
    if (id) {
      loadIssueDetails();
      loadFeedbacks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadIssueDetails = async () => {
    try {
      const data = await issueService.getIssueById(id);
      setIssue(data);
    } catch (error) {
      toast.error('Failed to load issue details');
    }
  };

  const loadFeedbacks = async () => {
    try {
      const data = await feedbackService.getIssueFeedback(id);
      setFeedbacks(data);
    } catch (error) {
      console.error('Failed to load feedbacks');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!statusData.status) {
      toast.error('Please select a status');
      return;
    }
    try {
      await issueService.updateIssueStatus(id, statusData);
      toast.success('Status updated successfully!');
      setShowStatusUpdate(false);
      setStatusData({ status: '', note: '' });
      await loadIssueDetails();
    } catch (error) {
      console.error('Status update error:', error);
      toast.error(error?.response?.data?.message || 'Failed to update status');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      await feedbackService.createFeedback({
        issueId: parseInt(id),
        ...feedbackData,
      });
      toast.success('Feedback submitted successfully!');
      setShowFeedbackForm(false);
      setFeedbackData({ rating: 5, comment: '' });
      loadFeedbacks();
    } catch (error) {
      toast.error('Failed to submit feedback');
    }
  };

  if (!issue) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  const canUpdateStatus = user?.user && (user.user.role === 'Officer' || user.user.role === 'Admin');
  const isAdmin = user?.user?.role === 'Admin';
  const canGiveFeedback = user?.user && user.user.role === 'Citizen' && issue.status === 'Resolved';

  return (
    <>
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{issue.title}</h1>
            <StatusBadge status={issue.status} />
          </div>
          <div className="flex gap-2 flex-wrap">
          {isAdmin && (
            <button
              onClick={() => setShowAssignModal(true)}
              className="px-6 py-2.5 rounded-lg font-medium transition-all duration-200 inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Action
            </button>
          )}
          {canUpdateStatus && (
            <button
              onClick={() => setShowStatusUpdate(!showStatusUpdate)}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 inline-flex items-center gap-2 ${
                showStatusUpdate
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg'
              }`}
            >
              {showStatusUpdate ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Update Status
                </>
              )}
            </button>
          )}
          </div>
        </div>

        {showStatusUpdate && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-xl font-bold mb-4 text-blue-900">Update Issue Status</h3>
            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status
                </label>
                <select
                  value={statusData.status}
                  onChange={(e) => setStatusData({ ...statusData, status: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Note
                </label>
                <textarea
                  value={statusData.note}
                  onChange={(e) => setStatusData({ ...statusData, note: e.target.value })}
                  rows={3}
                  placeholder="Add a note about this status change..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowStatusUpdate(false);
                    setStatusData({ status: '', note: '' });
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2.5 rounded-lg hover:bg-gray-200 font-medium transition-all duration-200 border-2 border-gray-300 hover:border-gray-400"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Submit Update
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
            <p className="text-gray-900">{issue.description}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-2">Details</h3>
            <dl className="space-y-2">
              <div>
                <dt className="inline font-medium">Category:</dt>
                <dd className="inline ml-2">{issue.category}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Reported by:</dt>
                <dd className="inline ml-2">{issue.userName}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Address:</dt>
                <dd className="inline ml-2">{issue.address}</dd>
              </div>
              <div>
                <dt className="inline font-medium">Date:</dt>
                <dd className="inline ml-2">
                  {new Date(issue.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {issue.photoUrls && issue.photoUrls.length > 0 && (
          <PhotoSlider photos={issue.photoUrls} title={issue.title} />
        )}

        {issue.latitude && issue.longitude && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Location</h3>
            <GoogleMapComponent
              latitude={issue.latitude}
              longitude={issue.longitude}
            />
          </div>
        )}

        {/* Assigned Authorities */}
        {issue.authorities && issue.authorities.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-gray-900">Assigned Authorities</h3>
            <div className="space-y-3">
              {issue.authorities.map((a) => (
                <div key={a.id} className="flex items-center justify-between bg-purple-50 border border-purple-100 rounded-lg px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {a.authorityName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{a.authorityName}</p>
                      <p className="text-xs text-gray-500">{a.authorityEmail}</p>
                      {a.note && <p className="text-xs text-gray-600 mt-1 italic">"{a.note}"</p>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      a.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                      a.status === 'InProgress' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>{a.status}</span>
                    <p className="text-xs text-gray-400 mt-1">{new Date(a.assignedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status History Timeline */}
        {(() => {
          const sorted = [...(issue.statusHistories || [])].sort(
            (a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime()
          );
          const statusColor = (s: string) =>
            s === 'Resolved' ? 'bg-green-100 text-green-800' :
            s === 'InProgress' ? 'bg-blue-100 text-blue-800' :
            s === 'Rejected' ? 'bg-red-100 text-red-800' :
            s === 'Assigned' ? 'bg-purple-100 text-purple-800' :
            'bg-yellow-100 text-yellow-800';

          return (
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-4 text-gray-900">Status History</h3>
            <div className="relative border-l-4 border-blue-200 ml-3">

              {/* Dynamic history entries */}
              {sorted.map((history) => {
                const isAuthorityUpdate = history.note?.startsWith('Authority (');
                const dotColor = isAuthorityUpdate ? 'bg-purple-500' :
                  history.newStatus === 'Resolved' ? 'bg-green-500' :
                  history.newStatus === 'Rejected' ? 'bg-red-500' :
                  history.newStatus === 'InProgress' ? 'bg-blue-500' :
                  history.newStatus === 'Assigned' ? 'bg-purple-400' :
                  'bg-yellow-400';
                const cardClass = isAuthorityUpdate
                  ? 'bg-gradient-to-br from-purple-50 to-white border-purple-100'
                  : 'bg-gradient-to-br from-blue-50 to-white border-blue-100';
                const borderClass = isAuthorityUpdate ? 'border-purple-400' : 'border-blue-500';

                return (
                  <div key={history.id} className="mb-6 ml-6 relative">
                    <div className={`absolute w-6 h-6 rounded-full -left-9 border-4 border-white shadow ${dotColor}`}></div>
                    <div className={`rounded-lg p-5 shadow-md border ${cardClass}`}>
                      <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {isAuthorityUpdate ? (
                            <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium flex items-center gap-1">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              Authority Update
                            </span>
                          ) : (
                            <>
                              {history.oldStatus && history.oldStatus !== history.newStatus && (
                                <>
                                  <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-sm font-medium">
                                    {history.oldStatus}
                                  </span>
                                  <span className="text-gray-400">→</span>
                                </>
                              )}
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor(history.newStatus)}`}>
                                {history.newStatus}
                              </span>
                            </>
                          )}
                        </div>
                        <time className="text-xs text-gray-500 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {new Date(history.changedAt).toLocaleString()}
                        </time>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium">{history.changedByName}</span>
                      </div>
                      {history.note && (
                        <div className={`mt-2 p-3 bg-white rounded border-l-4 ${borderClass} shadow-sm`}>
                          <p className="text-sm text-gray-700">{history.note}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Fallback initial entry only for old issues that have no Pending history record */}
              {!sorted.some((h) => h.newStatus === 'Pending') && (
                <div className="mb-6 ml-6 relative">
                  <div className="absolute w-6 h-6 bg-green-500 rounded-full -left-9 border-4 border-white shadow"></div>
                  <div className="bg-gradient-to-br from-green-50 to-white rounded-lg p-5 shadow-md border border-green-100">
                    <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                        Pending — Issue Reported
                      </span>
                      <time className="text-xs text-gray-500 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(issue.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span className="font-medium">{issue.userName}</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
          );
        })()}

        {canGiveFeedback && (
          <div className="mt-8">
            <button
              onClick={() => setShowFeedbackForm(!showFeedbackForm)}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 inline-flex items-center gap-2 ${
                showFeedbackForm
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300'
                  : 'bg-green-600 text-white hover:bg-green-700 shadow-md hover:shadow-lg'
              }`}
            >
              {showFeedbackForm ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  Give Feedback
                </>
              )}
            </button>

            {showFeedbackForm && (
              <div className="mt-4 bg-gray-50 rounded-lg p-6">
                <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating (1-5)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="5"
                      value={feedbackData.rating}
                      onChange={(e) =>
                        setFeedbackData({ ...feedbackData, rating: parseInt(e.target.value) })
                      }
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Comment
                    </label>
                    <textarea
                      value={feedbackData.comment}
                      onChange={(e) =>
                        setFeedbackData({ ...feedbackData, comment: e.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Submit Feedback
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {feedbacks.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-bold mb-4">Feedback</h3>
            <div className="space-y-4">
              {feedbacks.map((feedback) => (
                <div key={feedback.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{feedback.userName}</span>
                    <span className="text-yellow-500">
                      {'★'.repeat(feedback.rating)}{'☆'.repeat(5 - feedback.rating)}
                    </span>
                  </div>
                  {feedback.comment && <p className="text-gray-600">{feedback.comment}</p>}
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>

    {showAssignModal && issue && (
      <AssignAuthorityModal
        issueId={issue.id}
        issueTitle={issue.title}
        issueCategory={issue.category}
        existingAuthorities={issue.authorities || []}
        onClose={() => setShowAssignModal(false)}
        onAssigned={loadIssueDetails}
      />
    )}
    </>
  );
};

export default IssueDetailsPage;
