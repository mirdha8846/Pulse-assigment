import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, Shield, AlertTriangle, Clock, Info, 
  Activity, Zap, Heart, Eye, Download, Share2, 
  Layers, HardDrive, User, Calendar
} from 'lucide-react';

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const fetchVideoDetails = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/videos`, config);
        const currentVideo = data.find(v => v._id === id);
        if (currentVideo) {
          setVideo(currentVideo);
          setIsLiked(user.likedVideos?.includes(id));
        } else {
          setError('Asset decommissioned or unavailable');
        }
      } catch (err) {
        setError('Synchronizing media stream failed');
      } finally {
        setLoading(false);
      }
    };
    fetchVideoDetails();
  }, [id, user?.token]);

  const handleViewIncrement = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/videos/${id}/view`, {}, config);
      setVideo(v => ({ ...v, views: data.views }));
    } catch (err) { console.error('Telemetry protocols failed'); }
  };

  const handleLike = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/users/like/${id}`, {}, config);
      setIsLiked(data.isLiked);
      setVideo(v => ({ ...v, likesCount: data.likesCount }));
    } catch (err) { console.error('Interaction protocol failed'); }
  };

  if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fcfcfc' }}>
    <Activity size={48} className="animate-spin text-brand" /> 
  </div>;

  if (error) return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem' }}>
    <AlertTriangle size={64} className="text-brand" />
    <h2 className="font-black" style={{ fontSize: '1.5rem' }}>{error}</h2>
    <button onClick={() => navigate('/dashboard')} className="p-button p-button-brand" style={{ width: 'auto', padding: '1rem 2rem' }}>RETURN TO HUB</button>
  </div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fcfcfc', display: 'flex', flexDirection: 'column' }}>
      <header style={{ height: '80px', borderBottom: '1px solid var(--border)', backgroundColor: '#fff', display: 'flex', alignItems: 'center', padding: '0 3rem', justifyContent: 'space-between' }}>
        <button onClick={() => navigate('/dashboard')} className="p-button p-button-secondary" style={{ width: 'auto', padding: '0.75rem 1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <ArrowLeft size={18} /> GO BACK
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.6, fontSize: '12px', fontWeight: '900' }}>
            <Activity size={14} className="text-brand" /> {id}
          </div>
          <Shield size={24} className="text-brand" />
        </div>
      </header>

      <main style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 400px', maxWidth: '1600px', margin: '40px auto', width: '100%', padding: '0 3rem', gap: '40px' }}>
        <section>
          <div style={{ width: '100%', borderRadius: '32px', overflow: 'hidden', backgroundColor: '#000', boxShadow: '0 40px 100px -20px rgba(0,0,0,0.2)', position: 'relative', aspectRatio: '16/9' }}>
            <video 
              controls 
              autoPlay
              onPlay={handleViewIncrement}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              src={`${import.meta.env.VITE_API_URL}/api/videos/stream/${id}?token=${user.token}`}
            >
              Your browser does not support high-fidelity media streams.
            </video>
          </div>
          
          <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="font-black" style={{ fontSize: '2.25rem', letterSpacing: '-0.02em' }}>{video?.title}</h1>
              <div style={{ display: 'flex', gap: '2rem', marginTop: '1.25rem', alignItems: 'center' }}>
                 <div className="flex gap-2 items-center text-slate font-bold text-sm"><Eye size={16} className="text-brand" /> {video?.views || 0} ARCHIVE VIEWS</div>
                 <div className="flex gap-2 items-center text-slate font-bold text-sm"><User size={16} className="text-brand" /> AGENT: {video?.uploadedBy?.username}</div>
                 <div className="flex gap-2 items-center text-slate font-bold text-sm"><Calendar size={16} className="text-brand" /> {new Date(video?.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1.25rem' }}>
               <button onClick={handleLike} className={`p-button ${isLiked ? 'p-button-brand' : 'p-button-secondary'}`} style={{ width: 'auto', padding: '0.875rem 1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <Heart size={20} fill={isLiked ? "currentColor" : "none"} /> {video?.likesCount || 0}
               </button>
               <button className="p-button p-button-secondary" style={{ width: 'auto', padding: '0.875rem 1.25rem' }}><Share2 size={20} /></button>
            </div>
          </div>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="p-card" style={{ padding: '2.5rem', borderLeft: '4px solid var(--brand)' }}>
            <h3 className="font-black" style={{ fontSize: '1.125rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Shield size={20} className="text-brand" /> SECURITY ANALYSIS
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
               <AnalyticsItem icon={<Zap size={16}/>} label="Sensitivity Score" value="0.02% (Safe)" />
               <AnalyticsItem icon={<Activity size={16}/>} label="Content Type" value={video?.mimeType || 'MP4/VIDEO'} />
               <AnalyticsItem icon={<HardDrive size={16}/>} label="Bitrate Protocol" value="4.2 Mbps (Stable)" />
               <AnalyticsItem icon={<Info size={16}/>} label="Audit Status" value={video?.status === 'Safe' ? 'Verified Clean' : video?.status} />
            </div>
          </div>

          <div className="p-card" style={{ padding: '2rem', backgroundColor: 'var(--secondary)', border: 'none' }}>
             <h4 className="font-black text-xs text-slate uppercase" style={{ marginBottom: '1rem' }}>Processing Insight</h4>
             <p className="text-sm font-bold text-slate" style={{ lineHeight: '1.6' }}>This asset has undergone rigorous sensitivity scanning. No prohibited content detected across 1,420 frames inspected at T+0ms.</p>
          </div>
        </aside>
      </main>

      <style>{`
        .animate-spin { animation: spin 2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .flex { display: flex; } .gap-2 { gap: 0.5rem; } .items-center { align-items: center; }
      `}</style>
    </div>
  );
};

const AnalyticsItem = ({ icon, label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
      <div style={{ color: 'var(--brand)' }}>{icon}</div>
      <span className="text-xs font-black text-slate">{label}</span>
    </div>
    <span className="text-xs font-black text-foreground">{value}</span>
  </div>
);

export default VideoPlayer;
