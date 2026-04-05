import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, Play, Shield, AlertTriangle, Clock, Trash2, Heart,
  LogOut, Video, Activity, Layers, Search, Filter, Server,
  Settings, User as UserIcon, Bell, ChevronRight, UploadCloud,
  FileVideo, HardDrive, CheckCircle2, Info, RefreshCw, Users, ShieldCheck, UserMinus, BarChart3, TrendingUp, Zap,
  UserPlus, X, Lock, Unlock, Sparkles
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [view, setView] = useState('library'); 
  const [videos, setVideos] = useState([]);
  const [orgUsers, setOrgUsers] = useState([]);
  const [stats, setStats] = useState({ totalVideos: 0, safeVideos: 0, totalUsers: 0, totalStorage: 0 });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  
  // V7: Assignment Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [assignedUsers, setAssignedUsers] = useState([]);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const socketRef = useRef();

  useEffect(() => {
    fetchVideos();
    fetchStats();
    fetchUsers(); // All roles might need for mentions/labels

    socketRef.current = io(import.meta.env.VITE_API_URL);
    if (user && user.organizationId) {
      socketRef.current.emit('joinOrganization', user.organizationId);
    }

    socketRef.current.on('videoStatusUpdate', (data) => {
      setVideos((current) => current.map((v) => 
          v._id === data.videoId ? { ...v, status: data.status, progress: data.progress } : v
      ));
      if (data.status === 'Safe' || data.status === 'Flagged') {
        setTimeout(() => { fetchVideos(); fetchStats(); }, 2000);
      }
    });

    return () => { if (socketRef.current) socketRef.current.disconnect(); };
  }, [user?.token, user?.organizationId, sortBy]);

  const fetchVideos = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/videos?sort=${sortBy}`, config);
      setVideos(data);
    } catch (err) { console.error('Gallery sync failed'); }
  };

  const fetchStats = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/videos/stats`, config);
      setStats(data);
    } catch (err) { console.error('Intelligence sync failed'); }
  };

  const fetchUsers = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/auth/users`, config);
      setOrgUsers(Array.isArray(data) ? data : []);
    } catch (err) { console.error('User audit failed'); }
  };

  const handleLike = async (videoId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/users/like/${videoId}`, {}, config);
      fetchVideos();
    } catch (err) { console.error('Interaction sync failed'); }
  };

  const handleDeleteVideo = async (id) => {
    if (!window.confirm('Confirm permanent asset disposal?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.delete(`${import.meta.env.VITE_API_URL}/api/videos/${id}`, config);
      setVideos(videos.filter(v => v._id !== id));
      fetchStats();
      alert(data.message);
    } catch (err) { alert(err.response?.data?.message || 'Access restricted: Only Uploader can decommission this asset.'); }
  };

  const handleOpenAssignModal = (video) => {
    setSelectedVideo(video);
    setAssignedUsers(video.assignedTo.map(u => typeof u === 'string' ? u : u._id));
    setIsAssignModalOpen(true);
  };

  const handleToggleUserAssignment = (userId) => {
    if (assignedUsers.includes(userId)) {
      setAssignedUsers(assignedUsers.filter(id => id !== userId));
    } else {
      setAssignedUsers([...assignedUsers, userId]);
    }
  };

  const handleSaveAssignment = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${import.meta.env.VITE_API_URL}/api/videos/assign`, {
        videoId: selectedVideo._id,
        userIds: assignedUsers
      }, config);
      setIsAssignModalOpen(false);
      fetchVideos();
      alert('Asset access successfully delegated');
    } catch (err) { alert('Access delegation protocol failure'); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title || file.name);
    try {
      const config = { 
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` },
        onUploadProgress: (p) => setUploadProgress(Math.round((p.loaded * 100) / p.total))
      };
      await axios.post(`${import.meta.env.VITE_API_URL}/api/videos`, formData, config);
      setTitle(''); setFile(null); fetchVideos(); fetchStats();
    } catch (err) { alert(err.response?.data?.message || 'Injection protocol failed'); } finally {
      setTimeout(() => { setUploading(false); setUploadProgress(0); }, 800);
    }
  };

  const filteredVideos = videos.filter(v => v.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const storageGBUsed = (stats.totalStorage / (1024 * 1024 * 1024)).toFixed(2);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ borderBottom: '1px solid var(--border)', backgroundColor: '#fff', zIndex: 10 }}>
        <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', height: '84px', alignItems: 'center', padding: '0 3rem', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
               <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--brand)' }}></div>
               <h1 className="font-black" style={{ fontSize: '1.75rem', color: 'var(--foreground)' }}>VIDEOVAULT</h1>
            </div>
            <nav style={{ display: 'flex', gap: '2.5rem' }}>
               <div onClick={() => setView('library')} className={`text-sm font-black ${view === 'library' ? 'text-brand' : 'text-slate'}`} style={{ borderBottom: view === 'library' ? '3px solid var(--brand)' : 'none', paddingBottom: '28px', marginTop: '28px', cursor: 'pointer' }}>Asset Flow</div>
               {user.role === 'Admin' && (
                 <div onClick={() => setView('users')} className={`text-sm font-black ${view === 'users' ? 'text-brand' : 'text-slate'}`} style={{ borderBottom: view === 'users' ? '3px solid var(--brand)' : 'none', paddingBottom: '28px', marginTop: '28px', cursor: 'pointer' }}>Network Hub</div>
               )}
            </nav>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '12px', backgroundColor: 'var(--secondary)', fontSize: '0.8rem', fontWeight: '800' }}>
               <Server size={14} className="text-brand" /> {user.organization}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
              <div style={{ textAlign: 'right' }}>
                <p className="font-extrabold text-sm">{user.username}</p>
                <Badge role={user.role} />
              </div>
              <button onClick={logout} className="p-button p-button-secondary" style={{ width: 'auto', padding: '0.625rem' }}><LogOut size={20} /></button>
            </div>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: '1440px', width: '100%', margin: '2.5rem auto', padding: '0 3rem' }}>
        
        <section className="animate-entrance" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '4rem' }}>
           <StatsCard icon={<Video size={20}/>} label="Archival Assets" value={stats.totalVideos} trend="+12% Sync" />
           <StatsCard icon={<ShieldCheck size={20}/>} label="Vetting Status" value={`${stats.safeVideos} Verified`} trend="100% Clean" />
           <StatsCard icon={<Users size={20}/>} label="Company Network" value={stats.totalUsers} trend="Active Pulse" />
           <StatsCard icon={<HardDrive size={20}/>} label="Storage Logic" value={`${storageGBUsed} GB`} trend="Tier Group A" color="var(--brand)" />
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: view === 'library' && user.role !== 'Viewer' ? '1fr 380px' : '1fr', gap: '5rem' }}>
          
          <section className="animate-entrance" style={{ animationDelay: '0.1s' }}>
            {view === 'library' ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3.5rem' }}>
                  <div>
                    <h2 className="font-black" style={{ fontSize: '2.5rem' }}>{user.role === 'Viewer' ? 'My Secure Feed' : 'Media Management Hub'}</h2>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                       <SortChip active={sortBy === 'newest'} onClick={() => setSortBy('newest')} label="Newest First" />
                       <SortChip active={sortBy === 'views'} onClick={() => setSortBy('views')} label="Most Viewed" />
                       <SortChip active={sortBy === 'likes'} onClick={() => setSortBy('likes')} label="Top Rated" />
                    </div>
                  </div>
                  <div style={{ width: '320px', position: 'relative' }}>
                    <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--brand)' }} />
                    <input type="text" placeholder="Query library..." className="p-input" style={{ paddingLeft: '52px' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '2.5rem' }}>
                  {filteredVideos.map((video) => (
                    <div key={video._id} className="p-card">
                      <div style={{ width: '100%', aspectRatio: '16/10', backgroundColor: '#f9fafb', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileVideo size={56} className="text-slate" opacity={0.1} />
                        <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '0.5rem' }}>
                          {user.role !== 'Viewer' && (
                            <>
                              <button onClick={() => handleOpenAssignModal(video)} className="p-button p-button-secondary" style={{ width: '36px', height: '36px', padding: 0, border: 'none', backgroundColor: 'var(--accent)', color: 'var(--brand)' }}><UserPlus size={16} /></button>
                              <button onClick={() => handleDeleteVideo(video._id)} className="p-button p-button-secondary" style={{ width: '36px', height: '36px', padding: 0, border: 'none', backgroundColor: 'rgba(239, 68, 68, 0.05)', color: 'var(--error)' }}><Trash2 size={16} /></button>
                            </>
                          )}
                          <StatusBadge status={video.status} />
                        </div>
                        <button 
                          onClick={() => handleLike(video._id)}
                          style={{ position: 'absolute', bottom: '16px', left: '16px', border: 'none', background: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.1)', color: 'var(--error)' }}>
                          <Heart size={20} fill={user.likedVideos?.includes(video._id) ? "currentColor" : "none"} />
                        </button>
                        <div style={{ position: 'absolute', bottom: '16px', right: '16px', display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'rgba(255,255,255,0.9)', padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '10px', fontWeight: '900' }}>
                           <Activity size={12} className="text-brand" /> {video.views} VIEWS
                        </div>
                      </div>
                      <div style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                           <p className="text-xs font-black text-slate italic">BY: {video.uploadedBy?.username || 'SYSTEM'}</p>
                           <p className="text-xs font-black text-brand flex items-center gap-1"><Users size={12}/> {video.assignedTo?.length || 0} SEERS</p>
                        </div>
                        <h3 className="font-black" style={{ fontSize: '1.2rem', marginBottom: '1.75rem' }}>{video.title}</h3>
                        {video.status === 'Processing' ? (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', fontWeight: '900', color: 'var(--brand)', marginBottom: '0.5rem' }}><span>SCANNING FILTERS</span><span>{video.progress}%</span></div>
                            <div className="p-progress-bar"><div className="p-progress-fill" style={{ width: `${video.progress}%` }}></div></div>
                          </>
                        ) : (
                          <button onClick={() => navigate(`/video/${video._id}`)} disabled={video.status !== 'Safe' && user.role === 'Viewer'} className="p-button p-button-brand" style={{ width: '100%', opacity: (video.status !== 'Safe' && user.role === 'Viewer') ? 0.35 : 1 }}><Play size={18} fill="currentColor" /> INITIATE STREAM</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <AdminUserPanel orgUsers={orgUsers} logout={logout} />
            )}
          </section>

          {user.role !== 'Viewer' && view === 'library' && (
            <aside>
               <div className="p-card" style={{ padding: '2.5rem', borderTop: '4px solid var(--brand)', position: 'sticky', top: '2rem' }}>
                  <h3 className="font-black" style={{ fontSize: '1.5rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}><UploadCloud size={24} className="text-brand" /> Media Ingest</h3>
                  <form onSubmit={handleUpload}>
                    <div style={{ marginBottom: '1.5rem' }}><label className="text-xs font-black text-slate uppercase">Internal Title</label><input type="text" className="p-input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
                    <div style={{ marginBottom: '2rem', border: '2px dashed var(--brand)', borderRadius: '16px', padding: '3.5rem 1.5rem', textAlign: 'center', backgroundColor: 'var(--accent)' }}>
                      <input type="file" id="v-up" hidden accept="video/*" onChange={(e) => setFile(e.target.files[0])} />
                      <label htmlFor="v-up" style={{ cursor: 'pointer' }}><Sparkles size={48} className="text-brand" style={{ marginBottom: '1rem' }} /><p className="font-black">{file ? file.name : "Select Media Source"}</p></label>
                    </div>
                    <button type="submit" disabled={uploading || !file} className="p-button p-button-brand" style={{ width: '100%', height: '3.75rem' }}>{uploading ? "SYNCING..." : "COMMIT SOURCE"}</button>
                  </form>
               </div>
            </aside>
          )}

          {user.role === 'Viewer' && (
            <aside>
               <div className="p-card" style={{ padding: '3rem', borderLeft: '6px solid var(--brand)' }}>
                  <TrendingUp size={48} className="text-brand" style={{ marginBottom: '1.5rem' }} />
                  <h3 className="font-black" style={{ fontSize: '1.5rem' }}>Security Protocol</h3>
                  <p className="text-slate font-bold text-sm" style={{ marginTop: '0.75rem', lineHeight: '1.7' }}>Authenticated as <strong>Associate ({user.username})</strong>. Your feed displays assets strictly assigned to your credentials for security vetting.</p>
                  <div style={{ marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <span className="text-xs font-black text-slate">DELEGATED STREAMS</span>
                         <span className="text-xs font-black text-brand">{videos.length} ASSIGNED</span>
                      </div>
                  </div>
               </div>
            </aside>
          )}
        </div>
      </main>

      {/* V7 Assignment Modal */}
      {isAssignModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
           <div className="p-card animate-entrance" style={{ width: '500px', padding: 0 }}>
              <div style={{ padding: '2rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                 <div>
                    <h3 className="font-black" style={{ fontSize: '1.25rem' }}>Delegate Asset Access</h3>
                    <p className="text-xs text-slate font-bold">Selecting viewers within organization</p>
                 </div>
                 <button onClick={() => setIsAssignModalOpen(false)} className="p-button p-button-secondary" style={{ width: '32px', height: '32px', padding: 0 }}><X size={16}/></button>
              </div>
              <div style={{ padding: '1.5rem', maxHeight: '400px', overflowY: 'auto' }}>
                 {orgUsers.filter(u => u._id !== user._id).length === 0 ? (
                    <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                       <Users size={48} className="text-slate" opacity={0.1} style={{ margin: '0 auto 1.5rem' }} />
                       <p className="text-sm font-black text-slate">No other associates discovered in <strong>{user.organization}</strong></p>
                       <p className="text-[10px] text-slate mt-3 font-bold uppercase italic opacity-60">Verification: All profiles must use the exact same organization name during registration.</p>
                    </div>
                 ) : (
                    orgUsers.filter(u => u._id !== user._id).map(u => (
                       <div 
                         key={u._id} 
                         onClick={() => handleToggleUserAssignment(u._id)}
                         style={{ padding: '1.25rem 1rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', backgroundColor: assignedUsers.includes(u._id) ? 'var(--accent)' : 'transparent', marginBottom: '0.5rem', transition: 'all 0.2s', border: assignedUsers.includes(u._id) ? '1px solid var(--brand)' : '1px solid transparent' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                             <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><UserIcon size={18} className="text-brand"/></div>
                             <div>
                                <p className="text-sm font-black text-foreground">{u.username} <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 ml-1">{u.role}</span></p>
                                <p className="text-xs text-slate font-bold">{u.email}</p>
                             </div>
                          </div>
                          {assignedUsers.includes(u._id) ? <Lock size={16} className="text-brand"/> : <Unlock size={16} className="text-slate" opacity={0.3}/>}
                       </div>
                    ))
                 )}
              </div>
              <div style={{ padding: '2rem', borderTop: '1px solid var(--border)' }}>
                 <button onClick={handleSaveAssignment} className="p-button p-button-brand" style={{ width: '100%', height: '3.5rem' }}>COMMIT DELEGATION</button>
              </div>
           </div>
        </div>
      )}

      <style>{`
        .animate-spin { animation: spin 1.2s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; padding: 1.5rem; color: #64748b; font-size: 0.75rem; text-transform: uppercase; font-weight: 800; border-bottom: 2px solid #f1f5f9; }
        td { padding: 1.5rem; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; }
        .flex { display: flex; } .items-center { align-items: center; } .gap-1 { gap: 0.25rem; } .gap-2 { gap: 0.5rem; }
      `}</style>
    </div>
  );
};

const StatsCard = ({ icon, label, value, trend, color = 'var(--foreground)' }) => (
  <div className="p-card" style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <p className="text-xs font-black text-slate uppercase" style={{ marginBottom: '0.5rem' }}>{label}</p>
      <h3 className="font-black" style={{ fontSize: '1.75rem', color: color }}>{value}</h3>
      <p className="text-xs font-bold text-success" style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Zap size={10} /> {trend}</p>
    </div>
    <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--brand)' }}>{icon}</div>
  </div>
);

const SortChip = ({ active, label, onClick }) => (
  <button 
    onClick={onClick}
    style={{ padding: '0.5rem 1.25rem', borderRadius: '99px', fontSize: '11px', fontWeight: '900', border: 'none', cursor: 'pointer', backgroundColor: active ? 'var(--brand)' : 'var(--secondary)', color: active ? '#fff' : 'var(--slate)', transition: 'all 0.2s' }}>
    {label}
  </button>
);

const AdminUserPanel = ({ orgUsers }) => (
  <div className="p-card">
    <div style={{ padding: '3rem', borderBottom: '1px solid var(--border)' }}>
       <h2 className="font-black" style={{ fontSize: '2rem' }}>Associate Management Portal</h2>
       <p className="text-slate font-bold text-sm">Reviewing and reassigning security tiers within the organization.</p>
    </div>
    {!orgUsers || orgUsers.length === 0 ? (
       <div style={{ padding: '8rem', textAlign: 'center' }}>
          <Activity size={48} className="animate-spin text-brand" style={{ margin: '0 auto 1.5rem' }} />
          <p className="font-black text-slate">Synchronizing registry...</p>
       </div>
    ) : (
      <table>
        <thead><tr><th>Identifier</th><th>Security Role</th><th>Archive Status</th><th>Tier</th></tr></thead>
        <tbody>
          {orgUsers.map(u => (
            <tr key={u._id}>
              <td className="font-extrabold">{u.username} <div className="text-xs text-slate font-bold">{u.email}</div></td>
              <td><Badge role={u.role} /></td>
              <td className="text-xs font-black text-slate">Verified Access</td>
              <td><p className="text-xs font-black text-slate uppercase italic">Registered Profile</p></td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);

const Badge = ({ role }) => {
  const s = role === 'Admin' ? { bg: 'rgba(249, 115, 22, 0.1)', fg: 'var(--brand)' } : role === 'Editor' ? { bg: 'rgba(67, 56, 202, 0.1)', fg: 'var(--primary)' } : { bg: '#f1f5f9', fg: '#64748b' };
  return <span className="p-badge" style={{ backgroundColor: s.bg, color: s.fg }}>{role}</span>;
};

const StatusBadge = ({ status }) => (
  <span className="p-badge" style={{ 
    backgroundColor: status === 'Safe' ? 'rgba(16, 185, 129, 0.1)' : 'var(--accent)',
    color: status === 'Safe' ? 'var(--success)' : 'var(--brand)',
    border: '1px solid currentColor'
  }}>{status}</span>
);

export default Dashboard;
