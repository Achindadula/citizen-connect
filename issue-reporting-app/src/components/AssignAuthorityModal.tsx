import React, { useState, useEffect } from 'react';
import { authorityService } from '../services/authorityService';
import { AuthorityProfile, IssueAuthority } from '../types';
import { toast } from 'react-toastify';
import { categoryColors } from '../utils/authorityConstants';

interface Props {
  issueId: number;
  issueTitle: string;
  issueCategory: string;
  existingAuthorities: IssueAuthority[];
  onClose: () => void;
  onAssigned: () => void;
}

const AssignAuthorityModal: React.FC<Props> = ({ issueId, issueTitle, issueCategory, existingAuthorities, onClose, onAssigned }) => {
  const [authorities, setAuthorities] = useState<AuthorityProfile[]>([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    authorityService.getAuthorities(issueCategory).then((data) => {
      setAuthorities(data);
      setFetching(false);
    }).catch(() => {
      toast.error('Failed to load authorities');
      setFetching(false);
    });
  }, [issueCategory]);

  const assignedIds = new Set(existingAuthorities.map((a) => a.authorityUserId));

  const filtered = authorities.filter((a) =>
    a.fullName.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase()) ||
    a.authorityType.toLowerCase().includes(search.toLowerCase()) ||
    a.district.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) { toast.error('Please select an authority'); return; }
    setLoading(true);
    try {
      await authorityService.assignAuthority(issueId, { authorityUserId: selectedId, note });
      toast.success('Authority assigned successfully');
      onAssigned();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to assign authority');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Assign Authority</h2>
            <p className="text-sm text-gray-500 mt-0.5 truncate max-w-sm">{issueTitle}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Category filter info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>Showing authorities for:</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${categoryColors[issueCategory] || 'bg-gray-100 text-gray-600'}`}>
                {issueCategory}
              </span>
            </div>
            <button type="button" onClick={() => {
              setShowAll(!showAll);
              authorityService.getAuthorities(showAll ? issueCategory : undefined).then(setAuthorities);
            }} className="text-xs text-blue-600 hover:underline">
              {showAll ? `Filter by ${issueCategory}` : 'Show all'}
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, type or district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Authority list */}
          {fetching ? (
            <div className="text-center py-6 text-gray-400 text-sm">Loading authorities...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-6 text-gray-400 text-sm">
              No authorities found for this category.{' '}
              <button type="button" onClick={() => {
                setShowAll(true);
                authorityService.getAuthorities().then(setAuthorities);
              }} className="text-blue-600 hover:underline">Show all</button>
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg overflow-y-auto max-h-56">
              {filtered.map((a) => {
                const alreadyAssigned = assignedIds.has(a.id);
                const isSelected = selectedId === a.id;
                return (
                  <button key={a.id} type="button" disabled={alreadyAssigned}
                    onClick={() => setSelectedId(a.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left border-b last:border-0 transition-colors
                      ${alreadyAssigned ? 'bg-gray-50 opacity-50 cursor-not-allowed' :
                        isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
                  >
                    <div className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold
                      ${isSelected ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                      {a.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{a.fullName}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-xs text-gray-500 truncate">{a.authorityType}</span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-500">{a.district}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${categoryColors[a.category] || 'bg-gray-100 text-gray-600'}`}>
                          {a.category}
                        </span>
                      </div>
                    </div>
                    {alreadyAssigned && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex-shrink-0">Assigned</span>
                    )}
                    {isSelected && !alreadyAssigned && (
                      <svg className="h-5 w-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note <span className="text-gray-400">(optional)</span></label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              placeholder="Add instructions or context for the authority..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading || !selectedId}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Assigning...
                </>
              ) : 'Assign Authority'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignAuthorityModal;
