import React, { useState, useEffect, useCallback, useRef } from 'react';
import { issueService } from '../services/issueService';
import { useAuth } from '../context/AuthContext';
import IssueCard from '../components/IssueCard';
import PhotoUpload from '../components/PhotoUpload';
import GoogleMapComponent from '../components/GoogleMapComponent';
import { toast } from 'react-toastify';
import { Issue, IssueCategory } from '../types';

const CitizenDashboard = () => {
  const [myIssues, setMyIssues] = useState<Issue[]>([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const { user } = useAuth();
  const addressInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Road' as IssueCategory,
    latitude: 7.8731,
    longitude: 80.7718,
    address: '',
    photos: [] as File[],
  });

  useEffect(() => {
    loadMyIssues();
    getCurrentLocation(true);
  }, []);

  // Initialize Google Places Autocomplete
  useEffect(() => {
    if (!window.google || !addressInputRef.current) return;

    const autocomplete = new window.google.maps.places.Autocomplete(
      addressInputRef.current,
      {
        componentRestrictions: { country: 'lk' }, // Restrict to Sri Lanka
        fields: ['formatted_address', 'geometry', 'name'],
      }
    );

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      
      if (place.geometry && place.geometry.location) {
        setFormData((prev) => ({
          ...prev,
          address: place.formatted_address || place.name || '',
          latitude: place.geometry!.location!.lat(),
          longitude: place.geometry!.location!.lng(),
        }));
      }
    });
  }, [showReportForm]);

  const getCurrentLocation = (silent = false) => {
    if (!navigator.geolocation) {
      if (!silent) toast.error('Geolocation is not supported by your browser');
      return;
    }
    if (!silent) {
      setLocating(true);
      setLocationDenied(false);
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({ ...prev, latitude, longitude }));
        setLocationDenied(false);

        if (window.google) {
          const geocoder = new window.google.maps.Geocoder();
          geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
            setLocating(false);
            if (status === 'OK' && results && results[0]) {
              setFormData((prev) => ({ ...prev, address: results[0].formatted_address }));
              if (!silent) toast.success('Location detected!');
            }
          });
        } else {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationDenied(true);
        } else if (!silent) {
          toast.error('Unable to retrieve your location');
        }
      }
    );
  };

  const loadMyIssues = async () => {
    try {
      const data = await issueService.getMyIssues();
      setMyIssues(data);
    } catch (error) {
      toast.error('Failed to load issues');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await issueService.createIssue(formData);
      toast.success('Issue reported successfully!');
      setShowReportForm(false);
      setFormData({
        title: '',
        description: '',
        category: 'Road' as IssueCategory,
        latitude: 7.8731,
        longitude: 80.7718,
        address: '',
        photos: [],
      });
      loadMyIssues();
    } catch (error) {
      toast.error('Failed to report issue');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLocationSelect = useCallback((location: { latitude: number; longitude: number }) => {
    // Update coordinates
    setFormData((prev) => ({
      ...prev,
      latitude: location.latitude,
      longitude: location.longitude,
    }));

    // Reverse geocode to get address
    if (window.google) {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode(
        { location: { lat: location.latitude, lng: location.longitude } },
        (results: google.maps.GeocoderResult[] | null, status: google.maps.GeocoderStatus) => {
          if (status === 'OK' && results && results[0]) {
            setFormData((prev) => ({
              ...prev,
              address: results[0].formatted_address,
            }));
          }
        }
      );
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.user?.fullName}
        </h1>
        <button
          onClick={() => setShowReportForm(!showReportForm)}
          className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 inline-flex items-center gap-2 ${
            showReportForm
              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-gray-300'
              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
          }`}
        >
          {showReportForm ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Cancel
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Report New Issue
            </>
          )}
        </button>
      </div>

      {showReportForm && (
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6">Report New Issue</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Road">Road</option>
                <option value="Trash">Trash</option>
                <option value="Water">Water</option>
                <option value="Streetlight">Streetlight</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address (Search for a location)
              </label>
              <div className="flex gap-2 items-center">
                <input
                  ref={addressInputRef}
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Start typing to search for a location..."
                  required
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => getCurrentLocation(false)}
                  disabled={locating}
                  title="Use my current location"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  {locating ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Locating...
                    </>
                  ) : (
                    <>
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Use My Location
                    </>
                  )}
                </button>
              </div>
              {locationDenied && (
                <div className="flex items-start gap-2 mt-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                  <svg className="h-4 w-4 mt-0.5 flex-shrink-0 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>
                    Location access is blocked. To use this feature, enable location in your browser settings and reload the page. You can still type your address manually.
                  </span>
                </div>
              )}
              {!locationDenied && (
                <p className="text-xs text-gray-500 mt-1">
                  Type to search, use your location, or click on the map
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location on Map (Click or drag marker to set location)
              </label>
              <GoogleMapComponent
                latitude={formData.latitude}
                longitude={formData.longitude}
                onLocationSelect={handleLocationSelect}
              />
              <p className="text-xs text-gray-500 mt-2">
                Current location: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
              </p>
            </div>

            <PhotoUpload
              onPhotosSelect={(photos) => setFormData({ ...formData, photos })}
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-md hover:shadow-lg"
            >
              {loading ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Submitting...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Submit Issue
                </>
              )}
            </button>
          </form>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-6">My Reported Issues</h2>
        {myIssues.length === 0 ? (
          <p className="text-gray-600">You haven't reported any issues yet.</p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myIssues.map((issue) => (
              <IssueCard key={issue.id} issue={issue} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;
