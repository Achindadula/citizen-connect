import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const slides = [
  {
    image: 'https://cdn.pixabay.com/photo/2017/08/05/07/39/road-2582427_1280.jpg',
    title: 'Broken Roads Ruining Your Commute?',
    subtitle: 'Report potholes and road damage — get it fixed faster with IssueReport SL.',
  },
  {
    image: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=1920&q=80&fit=crop',
    title: 'Illegal Dumping & Waste Issues?',
    subtitle: 'Snap a photo, drop a pin, and let the authorities take action.',
  },
  {
    image: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?w=1920&q=80&fit=crop',
    title: 'Streetlights Out in Your Area?',
    subtitle: 'Dark streets are unsafe — report it in seconds and track the fix.',
  },
  {
    image: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=1920&q=80&fit=crop',
    title: 'Water Supply or Drainage Problems?',
    subtitle: 'Join thousands of citizens making Sri Lanka cleaner and safer — one report at a time.',
  },
];

const categories = [
  { label: 'Road', icon: '🛣️', color: 'bg-orange-50 border-orange-200 text-orange-700', desc: 'Potholes, cracks, damage' },
  { label: 'Water', icon: '💧', color: 'bg-blue-50 border-blue-200 text-blue-700', desc: 'Supply & drainage issues' },
  { label: 'Trash', icon: '🗑️', color: 'bg-green-50 border-green-200 text-green-700', desc: 'Waste & garbage disposal' },
  { label: 'Streetlight', icon: '💡', color: 'bg-yellow-50 border-yellow-200 text-yellow-700', desc: 'Broken or dim lights' },
  { label: 'Pests & Insects', icon: '🐛', color: 'bg-red-50 border-red-200 text-red-700', desc: 'Infestations & pest control' },
  { label: 'Other', icon: '📋', color: 'bg-purple-50 border-purple-200 text-purple-700', desc: 'Any other community issue' },
];

const steps = [
  { num: '01', title: 'Create an Account', desc: 'Register as a citizen in under a minute.', icon: '👤' },
  { num: '02', title: 'Report an Issue', desc: 'Submit photos, location, and details of the problem.', icon: '📝' },
  { num: '03', title: 'Track Progress', desc: 'Get real-time status updates as authorities act.', icon: '📡' },
  { num: '04', title: 'Issue Resolved', desc: 'Receive a notification once your issue is fully resolved.', icon: '✅' },
];

const stats = [
  { value: '5,000+', label: 'Issues Reported' },
  { value: '80%', label: 'Resolution Rate' },
  { value: '25', label: 'Districts Covered' },
  { value: '24h', label: 'Avg. Response Time' },
];

const LandingPage = () => {
  const { user, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (loading || !isAuthenticated || !user) return;
    const role = user.user.role;
    if (role === 'Citizen') navigate('/citizen/dashboard', { replace: true });
    else if (role === 'Officer') navigate('/officer/dashboard', { replace: true });
    else if (role === 'Admin') navigate('/admin/dashboard', { replace: true });
    else if (role === 'Authority') navigate('/authority/dashboard', { replace: true });
  }, [loading, isAuthenticated, user, navigate]);

  const goTo = (idx: number) => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setCurrent(idx);
      setAnimating(false);
    }, 400);
  };

  const next = () => goTo((current + 1) % slides.length);

  useEffect(() => {
    timerRef.current = setInterval(next, 5000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [current]);

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero Slider ── */}
      <div className="relative h-screen min-h-[600px] overflow-hidden">
        {/* Slides */}
        {slides.map((slide, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100' : 'opacity-0'}`}
          >
            <img
              src={slide.image}
              alt=""
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
          </div>
        ))}

        {/* Hero Content */}
        <div className={`relative z-10 flex flex-col items-center justify-center h-full text-center px-4 transition-all duration-500 ${animating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
          <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-white/30">
            🇱🇰 IssueReport SL — Citizen Platform
          </span>
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-5 max-w-3xl leading-tight drop-shadow-lg">
            {slides[current].title}
          </h1>
          <p className="text-lg md:text-xl text-white/85 mb-10 max-w-xl drop-shadow">
            {slides[current].subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3.5 rounded-xl text-base font-semibold transition-all shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="bg-white/15 hover:bg-white/25 backdrop-blur text-white px-8 py-3.5 rounded-xl text-base font-semibold border border-white/40 transition-all"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Dot Navigation */}
        <div className="absolute bottom-8 left-0 right-0 z-10 flex justify-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => { if (timerRef.current) clearInterval(timerRef.current); goTo(i); }}
              className={`transition-all duration-300 rounded-full ${i === current ? 'w-8 h-2.5 bg-white' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'}`}
            />
          ))}
        </div>

        {/* Arrow controls */}
        <button
          onClick={() => { if (timerRef.current) clearInterval(timerRef.current); goTo((current - 1 + slides.length) % slides.length); }}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-white/15 hover:bg-white/30 backdrop-blur text-white w-10 h-10 rounded-full flex items-center justify-center border border-white/30 transition-all"
        >
          ‹
        </button>
        <button
          onClick={() => { if (timerRef.current) clearInterval(timerRef.current); next(); }}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-white/15 hover:bg-white/30 backdrop-blur text-white w-10 h-10 rounded-full flex items-center justify-center border border-white/30 transition-all"
        >
          ›
        </button>

        {/* Scroll hint */}
        <div className="absolute bottom-16 right-8 z-10 hidden md:flex flex-col items-center gap-1 text-white/50 text-xs">
          <span>Scroll</span>
          <div className="w-px h-8 bg-white/30 animate-pulse" />
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div className="bg-blue-600 py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl md:text-4xl font-bold text-white">{s.value}</p>
                <p className="text-blue-200 text-sm mt-1 font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── How It Works ── */}
      <div className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">Simple Process</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6 relative">
            {/* connector line */}
            <div className="hidden md:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gray-200 z-0" />
            {steps.map((step) => (
              <div key={step.num} className="relative z-10 flex flex-col items-center text-center px-4">
                <div className="w-20 h-20 rounded-2xl bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-3xl mb-4 shadow-sm">
                  {step.icon}
                </div>
                <span className="text-xs font-bold text-blue-400 tracking-widest mb-1">{step.num}</span>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Categories ── */}
      <div className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <span className="text-blue-600 font-semibold text-sm uppercase tracking-widest">What You Can Report</span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">Issue Categories</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.label}
                className={`border rounded-2xl p-5 text-center hover:-translate-y-1 transition-transform cursor-default ${cat.color}`}
              >
                <div className="text-4xl mb-3">{cat.icon}</div>
                <h3 className="font-semibold text-sm mb-1">{cat.label}</h3>
                <p className="text-xs opacity-70">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CTA Banner ── */}
      <div
        className="relative py-24 overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)' }}
      >
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }}
        />
        <div className="relative container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            Join the community of active citizens helping improve Sri Lanka's public infrastructure.
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-blue-700 font-bold px-10 py-4 rounded-xl text-base hover:bg-blue-50 transition-all shadow-xl hover:-translate-y-0.5"
          >
            Create Free Account →
          </Link>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-400 py-10">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-white font-semibold text-lg">IssueReport SL</p>
            <p className="text-sm mt-0.5">Citizen Issue Reporting Platform — Sri Lanka</p>
          </div>
          <div className="flex gap-6 text-sm">
            <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-white transition-colors">Register</Link>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} IssueReport SL. All rights reserved.</p>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
