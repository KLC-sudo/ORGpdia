import React, { useState, useEffect } from 'react';
import { useContent } from '../../ContentContext';

// ─── Types ───────────────────────────────────────────────────────────────────
interface UserInfo {
    username: string;
    displayName: string;
    role: string;
}

// ─── ImageUpload Component ───────────────────────────────────────────────────
const ImageUpload: React.FC<{
    label: string;
    currentImage?: string;
    onUpload: (url: string) => void;
    uniqueId?: string;
}> = ({ label, currentImage, onUpload, uniqueId }) => {
    const { uploadImage } = useContent();
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const filename = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
            const url = await uploadImage(file, filename);
            onUpload(url);
        } catch (error) {
            console.error('Upload failed:', error);
            alert('Upload failed. Check console for details.');
        } finally {
            setUploading(false);
        }
    };

    const inputId = uniqueId || `upload-${label.replace(/\s+/g, '-')}`;

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">{label}</label>
            <div className="flex items-center space-x-4">
                {currentImage && (
                    <div className="relative">
                        <img
                            src={currentImage}
                            alt="Preview"
                            className="h-20 w-20 object-contain border-2 border-green-500 rounded bg-gray-50 p-1"
                        />
                        <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">✓</div>
                    </div>
                )}
                <div className="flex flex-col space-y-2">
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id={inputId} disabled={uploading} />
                    <label
                        htmlFor={inputId}
                        className={`cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pdi-red ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {uploading ? 'Uploading...' : currentImage ? 'Change Image' : 'Choose Image'}
                    </label>
                    {currentImage && <span className="text-xs text-green-600 font-medium">✓ Image uploaded</span>}
                </div>
            </div>
        </div>
    );
};

// ─── AdminDashboard ──────────────────────────────────────────────────────────
const AdminDashboard: React.FC<{ onLogout?: () => void }> = ({ onLogout }) => {
    const { content, updateContent, saveChanges } = useContent();
    const [activeTab, setActiveTab] = useState('branding');
    const [analytics, setAnalytics] = useState<any>(null);
    const [loadingAnalytics, setLoadingAnalytics] = useState(false);
    const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);

    // Fetch current user info
    useEffect(() => {
        fetch('/api/auth/verify')
            .then(r => r.json())
            .then(d => d.authenticated && setCurrentUser(d.user))
            .catch(() => {});
    }, []);

    // Fetch analytics when analytics tab is opened
    useEffect(() => {
        if (activeTab === 'analytics' && !analytics) fetchAnalytics();
    }, [activeTab]);

    const fetchAnalytics = async () => {
        setLoadingAnalytics(true);
        try {
            const response = await fetch('/api/analytics/stats');
            const data = await response.json();
            setAnalytics(data);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoadingAnalytics(false);
        }
    };

    // ── CRUD Helpers ──────────────────────────────────────────────────────────
    const handleServicesChange = (index: number, field: string, value: any) => {
        const newServices = [...content.services];
        newServices[index] = { ...newServices[index], [field]: value };
        updateContent({ ...content, services: newServices });
    };
    const addService = () => {
        updateContent({ ...content, services: [...content.services, { icon: 'BookOpenIcon', title: 'New Service', description: 'Service description here' }] });
    };
    const deleteService = (index: number) => {
        if (confirm('Are you sure?')) {
            updateContent({ ...content, services: content.services.filter((_, i) => i !== index) });
        }
    };

    const handleTeamChange = (index: number, field: string, value: string) => {
        const newTeam = [...content.team];
        newTeam[index] = { ...newTeam[index], [field]: value };
        updateContent({ ...content, team: newTeam });
    };
    const addTeamMember = () => {
        updateContent({ ...content, team: [...content.team, { name: 'New Team Member', role: 'Role description' }] });
    };
    const deleteTeamMember = (index: number) => {
        if (confirm('Are you sure?')) {
            updateContent({ ...content, team: content.team.filter((_, i) => i !== index) });
        }
    };

    const handleApproachChange = (index: number, field: string, value: string) => {
        const newApproach = [...content.approach];
        newApproach[index] = { ...newApproach[index], [field]: value };
        updateContent({ ...content, approach: newApproach });
    };
    const addApproach = () => {
        updateContent({ ...content, approach: [...content.approach, { icon: 'BeakerIcon', title: 'New Approach', description: 'Approach description' }] });
    };
    const deleteApproach = (index: number) => {
        if (confirm('Are you sure?')) {
            updateContent({ ...content, approach: content.approach.filter((_, i) => i !== index) });
        }
    };

    const handlePartnerChange = (index: number, field: string, value: string) => {
        const newPartners = [...content.partners];
        newPartners[index] = { ...newPartners[index], [field]: value };
        updateContent({ ...content, partners: newPartners });
    };
    const addPartner = () => {
        updateContent({ ...content, partners: [...content.partners, { name: 'New Partner', icon: 'AcademicCapIcon' }] });
    };
    const deletePartner = (index: number) => {
        if (confirm('Are you sure?')) {
            updateContent({ ...content, partners: content.partners.filter((_, i) => i !== index) });
        }
    };

    const handleNavLinkChange = (index: number, field: string, value: string) => {
        const newNavLinks = [...content.navLinks];
        newNavLinks[index] = { ...newNavLinks[index], [field]: value };
        updateContent({ ...content, navLinks: newNavLinks });
    };
    const addNavLink = () => {
        updateContent({ ...content, navLinks: [...content.navLinks, { name: 'New Link', href: '#new' }] });
    };
    const deleteNavLink = (index: number) => {
        if (confirm('Are you sure?')) {
            updateContent({ ...content, navLinks: content.navLinks.filter((_, i) => i !== index) });
        }
    };

    const handleGalleryChange = (index: number, field: string, value: string) => {
        if (!content.gallery) return;
        const newGallery = [...content.gallery];
        newGallery[index] = { ...newGallery[index], [field]: value };
        updateContent({ ...content, gallery: newGallery });
    };
    const addGalleryImage = () => {
        const currentGallery = content.gallery || [];
        updateContent({ ...content, gallery: [...currentGallery, { image: '/placeholder-gallery.jpg', caption: 'New gallery image', alt: 'Gallery image description' }] });
    };
    const deleteGalleryImage = (index: number) => {
        if (!content.gallery) return;
        if (confirm('Are you sure?')) {
            updateContent({ ...content, gallery: content.gallery.filter((_, i) => i !== index) });
        }
    };

    const handleBrandingChange = (field: string, value: string | number) => {
        updateContent({ ...content, branding: { ...content.branding, [field]: value } });
    };

    // ── Render ──────────────────────────────────────────────────────────────
    const tabs = ['branding', 'about', 'navigation', 'services', 'team', 'approach', 'partners', 'gallery', 'blog', 'account', 'users', 'analytics', 'contact'];

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-pdi-dark-blue">BBox Admin</h1>
                    {currentUser && (
                        <p className="text-sm text-gray-500 mt-1">
                            Logged in as <span className="font-semibold">{currentUser.displayName}</span>
                            {currentUser.role === 'admin' && <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-semibold uppercase">Admin</span>}
                        </p>
                    )}
                </div>
                <div className="flex gap-3">
                    {onLogout && (
                        <button onClick={onLogout} className="bg-gray-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-gray-700 transition-colors shadow-sm">
                            🚪 Logout
                        </button>
                    )}
                    <button onClick={saveChanges} className="bg-pdi-red text-white px-6 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition-colors shadow-sm">
                        Save All Changes
                    </button>
                </div>
            </div>

            <div className="flex border-b border-gray-200 mb-8 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-3 font-semibold capitalize transition-all border-b-2 whitespace-nowrap ${activeTab === tab ? 'border-pdi-red text-pdi-red' : 'border-transparent text-gray-500 hover:text-pdi-red'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8">
                {/* ── BRANDING ─────────────────────────────────────────────── */}
                {activeTab === 'branding' && (
                    <div className="max-w-2xl space-y-8">
                        <section>
                            <h3 className="text-xl font-bold text-pdi-dark-blue mb-4">Logo Management</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <ImageUpload label="Top Navigation Logo" currentImage={content.branding.logoTop} onUpload={(url) => handleBrandingChange('logoTop', url)} />
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Header Logo Size</label>
                                        <div className="flex flex-wrap gap-2">
                                            {[32, 48, 64, 80, 100, 120, 150].map(size => (
                                                <button key={size} onClick={() => handleBrandingChange('logoTopSize', size)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${content.branding.logoTopSize === size ? 'bg-pdi-red text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>{size}px</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <ImageUpload label="Footer Logo" currentImage={content.branding.logoBottom} onUpload={(url) => handleBrandingChange('logoBottom', url)} />
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Footer Logo Size</label>
                                        <div className="flex flex-wrap gap-2">
                                            {[64, 80, 100, 120, 150, 180, 200, 250].map(size => (
                                                <button key={size} onClick={() => handleBrandingChange('logoBottomSize', size)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${content.branding.logoBottomSize === size ? 'bg-pdi-red text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>{size}px</button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                )}

                {/* ── ABOUT ────────────────────────────────────────────────── */}
                {activeTab === 'about' && (
                    <div className="max-w-4xl space-y-6">
                        <h3 className="text-xl font-bold text-pdi-dark-blue mb-4">About Section Content</h3>
                        <div className="space-y-6">
                            {(['title', 'subtitle'] as const).map(field => (
                                <div key={field}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{field === 'title' ? 'Section Title' : 'Subtitle'}</label>
                                    <input type="text" value={content.about[field]} onChange={(e) => updateContent({ ...content, about: { ...content.about, [field]: e.target.value } })}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" />
                                </div>
                            ))}
                            {([['whoWeAre', 'Who We Are', 5], ['mission', 'Our Mission', 3], ['vision', 'Our Vision', 3]] as const).map(([field, label, rows]) => (
                                <div key={field}>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                                    <textarea rows={rows} value={content.about[field]} onChange={(e) => updateContent({ ...content, about: { ...content.about, [field]: e.target.value } })}
                                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── NAVIGATION ───────────────────────────────────────────── */}
                {activeTab === 'navigation' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl font-bold text-pdi-dark-blue">Navigation Links</h3>
                            <button onClick={addNavLink} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Link</button>
                        </div>
                        {content.navLinks.map((link, idx) => (
                            <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                                <button onClick={() => deleteNavLink(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Link Name</label>
                                        <input type="text" value={link.name} onChange={(e) => handleNavLinkChange(idx, 'name', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Link Target (href)</label>
                                        <input type="text" value={link.href} onChange={(e) => handleNavLinkChange(idx, 'href', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── SERVICES ─────────────────────────────────────────────── */}
                {activeTab === 'services' && (<div className="space-y-8">
                    <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                        <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.servicesTitle} onChange={(e) => updateContent({ ...content, servicesTitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.servicesSubtitle} onChange={(e) => updateContent({ ...content, servicesSubtitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-pdi-dark-blue">Services</h3><button onClick={addService} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Service</button></div>
                    {content.services.map((service, idx) => (
                        <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                            <button onClick={() => deleteService(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input type="text" value={service.title} onChange={(e) => handleServicesChange(idx, 'title', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                                <div className="space-y-3">
                                    <ImageUpload label="Icon (Image/SVG)" currentImage={service.icon.startsWith('/') ? service.icon : undefined} onUpload={(url) => handleServicesChange(idx, 'icon', url)} uniqueId={`service-icon-${idx}`} />
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Or Icon Name</label><input type="text" value={service.icon} onChange={(e) => handleServicesChange(idx, 'icon', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="e.g. BookOpenIcon" /></div>
                                </div>
                                <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={3} value={service.description} onChange={(e) => handleServicesChange(idx, 'description', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all shadow-sm" /></div>
                            </div>
                        </div>
                    ))}
                </div>)}

                {/* ── TEAM ─────────────────────────────────────────────────── */}
                {activeTab === 'team' && (<div className="space-y-8">
                    <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                        <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.teamTitle} onChange={(e) => updateContent({ ...content, teamTitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.teamSubtitle} onChange={(e) => updateContent({ ...content, teamSubtitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div className="flex items-center space-x-3">
                                <input type="checkbox" id="teamVisible" checked={content.teamVisible} onChange={(e) => updateContent({ ...content, teamVisible: e.target.checked })} className="w-5 h-5 text-pdi-red focus:ring-pdi-red border-gray-300 rounded" />
                                <label htmlFor="teamVisible" className="text-sm font-medium text-gray-700">Show this section on homepage</label>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-pdi-dark-blue">Team Members</h3><button onClick={addTeamMember} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Member</button></div>
                    {content.team.map((member, idx) => (
                        <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                            <button onClick={() => deleteTeamMember(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                <div className="space-y-4">
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Name</label><input type="text" value={member.name} onChange={(e) => handleTeamChange(idx, 'name', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Role</label><input type="text" value={member.role} onChange={(e) => handleTeamChange(idx, 'role', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                                </div>
                                <div className="flex items-center justify-center border-l border-gray-200 pl-6">
                                    <ImageUpload label="Team Photo" currentImage={member.image} onUpload={(url) => handleTeamChange(idx, 'image', url)} uniqueId={`team-photo-${idx}`} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>)}

                {/* ── APPROACH ─────────────────────────────────────────────── */}
                {activeTab === 'approach' && (<div className="space-y-8">
                    <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                        <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.approachTitle} onChange={(e) => updateContent({ ...content, approachTitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.approachSubtitle} onChange={(e) => updateContent({ ...content, approachSubtitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-pdi-dark-blue">Our Approach</h3><button onClick={addApproach} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Item</button></div>
                    {content.approach.map((item, idx) => (
                        <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                            <button onClick={() => deleteApproach(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input type="text" value={item.title} onChange={(e) => handleApproachChange(idx, 'title', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                                <div className="space-y-3">
                                    <ImageUpload label="Icon (Image/SVG)" currentImage={item.icon.startsWith('/') ? item.icon : undefined} onUpload={(url) => handleApproachChange(idx, 'icon', url)} uniqueId={`approach-icon-${idx}`} />
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Or Icon Name</label><input type="text" value={item.icon} onChange={(e) => handleApproachChange(idx, 'icon', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="e.g. BeakerIcon" /></div>
                                </div>
                                <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea rows={2} value={item.description} onChange={(e) => handleApproachChange(idx, 'description', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            </div>
                        </div>
                    ))}
                </div>)}

                {/* ── PARTNERS ─────────────────────────────────────────────── */}
                {activeTab === 'partners' && (<div className="space-y-8">
                    <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                        <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.partnersTitle} onChange={(e) => updateContent({ ...content, partnersTitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.partnersSubtitle} onChange={(e) => updateContent({ ...content, partnersSubtitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div className="flex items-center space-x-3">
                                <input type="checkbox" id="partnersVisible" checked={content.partnersVisible} onChange={(e) => updateContent({ ...content, partnersVisible: e.target.checked })} className="w-5 h-5 text-pdi-red focus:ring-pdi-red border-gray-300 rounded" />
                                <label htmlFor="partnersVisible" className="text-sm font-medium text-gray-700">Show this section on homepage</label>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-pdi-dark-blue">Partners</h3><button onClick={addPartner} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Partner</button></div>
                    {content.partners.map((partner, idx) => (
                        <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                            <button onClick={() => deletePartner(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                <div><label className="block text-sm font-medium text-gray-700 mb-1">Partner Name</label><input type="text" value={partner.name} onChange={(e) => handlePartnerChange(idx, 'name', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                                <div className="space-y-3">
                                    <ImageUpload label="Icon (Image/SVG)" currentImage={partner.icon.startsWith('/') ? partner.icon : undefined} onUpload={(url) => handlePartnerChange(idx, 'icon', url)} uniqueId={`partner-icon-${idx}`} />
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Or Icon Name</label><input type="text" value={partner.icon} onChange={(e) => handlePartnerChange(idx, 'icon', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="e.g. AcademicCapIcon" /></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>)}

                {/* ── GALLERY ──────────────────────────────────────────────── */}
                {activeTab === 'gallery' && (<div className="space-y-8">
                    <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                        <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.galleryTitle} onChange={(e) => updateContent({ ...content, galleryTitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.gallerySubtitle} onChange={(e) => updateContent({ ...content, gallerySubtitle: e.target.value })} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                            <div className="flex items-center space-x-3">
                                <input type="checkbox" id="galleryVisible" checked={content.galleryVisible} onChange={(e) => updateContent({ ...content, galleryVisible: e.target.checked })} className="w-5 h-5 text-pdi-red focus:ring-pdi-red border-gray-300 rounded" />
                                <label htmlFor="galleryVisible" className="text-sm font-medium text-gray-700">Show this section on homepage</label>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center"><h3 className="text-xl font-bold text-pdi-dark-blue">Gallery Images</h3><button onClick={addGalleryImage} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ Add Image</button></div>
                    {content.gallery?.map((item, idx) => (
                        <div key={idx} className="p-6 border border-gray-100 rounded-xl bg-gray-50/50 relative">
                            <button onClick={() => deleteGalleryImage(idx)} className="absolute top-4 right-4 text-red-600 hover:text-red-800 font-bold" title="Delete">✕</button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pr-8">
                                <div className="space-y-4">
                                    <ImageUpload label="Gallery Image" currentImage={item.image} onUpload={(url) => handleGalleryChange(idx, 'image', url)} uniqueId={`gallery-image-${idx}`} />
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Caption (Optional)</label><input type="text" value={item.caption || ''} onChange={(e) => handleGalleryChange(idx, 'caption', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="Brief description" /></div>
                                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Alt Text</label><input type="text" value={item.alt} onChange={(e) => handleGalleryChange(idx, 'alt', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="Image description for accessibility" /></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>)}

                {/* ── BLOG ─────────────────────────────────────────────────── */}
                {activeTab === 'blog' && (
                    <BlogTabContent content={content} updateContent={updateContent} />
                )}

                {/* ── ACCOUNT ──────────────────────────────────────────────── */}
                {activeTab === 'account' && (
                    <AccountTabContent />
                )}

                {/* ── USERS (admin only) ────────────────────────────────────── */}
                {activeTab === 'users' && (
                    <UsersTabContent currentUser={currentUser} />
                )}

                {/* ── ANALYTICS ────────────────────────────────────────────── */}
                {activeTab === 'analytics' && (
                    <div>
                        <h3 className="text-xl font-bold text-pdi-dark-blue mb-6">Visitor Analytics</h3>
                        {loadingAnalytics ? (
                            <p className="text-gray-500">Loading analytics data...</p>
                        ) : analytics ? (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">Total Page Views</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{(analytics.totalPageViews ?? analytics.totalViews ?? 0).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">Unique Visitors (All Time)</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{((analytics.uniqueVisitors?.allTime ?? analytics.uniqueVisitors ?? 0)).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">Today</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{((analytics.pageViews?.today ?? analytics.todayViews ?? 0)).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">Unique Today</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{((analytics.uniqueVisitors?.today ?? 0)).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">This Week</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{((analytics.pageViews?.week ?? 0)).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                                        <p className="text-sm text-gray-500 font-medium">This Month</p>
                                        <p className="text-3xl font-bold text-pdi-dark-blue mt-2">{((analytics.pageViews?.month ?? 0)).toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">No analytics data available.</p>
                        )}
                    </div>
                )}

                {/* ── CONTACT ──────────────────────────────────────────────── */}
                {activeTab === 'contact' && (
                    <div className="max-w-2xl space-y-6">
                        <h3 className="text-xl font-bold text-pdi-dark-blue mb-4">Contact Information</h3>
                        {(['email', 'phone', 'address'] as const).map(field => (
                            <div key={field}>
                                <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">{field === 'phone' ? 'Phone Number' : field === 'email' ? 'Email Address' : 'Physical Address'}</label>
                                <input type={field === 'email' ? 'email' : 'text'} value={content.contactInfo[field]} onChange={(e) => updateContent({ ...content, contactInfo: { ...content.contactInfo, [field]: e.target.value } })}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// ═════════════════════════════════════════════════════════════════════════════
//   BLOG TAB
// ═════════════════════════════════════════════════════════════════════════════
const BlogTabContent: React.FC<{ content: any; updateContent: (c: any) => void }> = ({ content, updateContent }) => {
    const [editingPost, setEditingPost] = useState<string | null>(null);

    const handleBlogChange = (field: string, value: any) => {
        updateContent({ ...content, [field]: value });
    };

    const addPost = () => {
        const newPost = {
            id: `post-${Date.now()}`,
            title: 'New Blog Post',
            excerpt: 'Brief excerpt here...',
            content: 'Full content here...',
            author: 'Admin',
            date: new Date().toISOString().split('T')[0],
            published: false,
            tags: []
        };
        updateContent({ ...content, blog: [...(content.blog || []), newPost] });
    };

    const deletePost = (idx: number) => {
        if (confirm('Delete this post?')) {
            const blog = [...content.blog];
            blog.splice(idx, 1);
            updateContent({ ...content, blog });
            setEditingPost(null);
        }
    };

    const updatePost = (idx: number, field: string, value: any) => {
        const blog = [...content.blog];
        blog[idx] = { ...blog[idx], [field]: value };
        updateContent({ ...content, blog });
    };

    const editingIndex = editingPost ? content.blog?.findIndex((p: any) => p.id === editingPost) : -1;
    const editing = editingIndex >= 0 ? content.blog[editingIndex] : null;

    return (
        <div className="space-y-8">
            <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30">
                <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Section Settings</h4>
                <div className="grid grid-cols-1 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label><input type="text" value={content.blogTitle} onChange={(e) => handleBlogChange('blogTitle', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label><textarea rows={2} value={content.blogSubtitle} onChange={(e) => handleBlogChange('blogSubtitle', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                    <div className="flex items-center space-x-3">
                        <input type="checkbox" id="blogVisible" checked={content.blogVisible} onChange={(e) => handleBlogChange('blogVisible', e.target.checked)} className="w-5 h-5 text-pdi-red focus:ring-pdi-red border-gray-300 rounded" />
                        <label htmlFor="blogVisible" className="text-sm font-medium text-gray-700">Show blog on homepage</label>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-pdi-dark-blue">Blog Posts ({content.blog?.length || 0})</h3>
                <button onClick={addPost} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">+ New Post</button>
            </div>

            {editing ? (
                <div className="space-y-6 border-2 border-pdi-red rounded-xl p-6 bg-red-50/10">
                    <div className="flex justify-between items-center">
                        <h4 className="text-lg font-bold text-pdi-dark-blue">✏️ Editing Post</h4>
                        <button onClick={() => setEditingPost(null)} className="text-sm text-gray-500 hover:text-gray-700">← Back to list</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label><input type="text" value={editing.title} onChange={(e) => updatePost(editingIndex, 'title', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Author</label><input type="text" value={editing.author} onChange={(e) => updatePost(editingIndex, 'author', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                        <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><input type="date" value={editing.date} onChange={(e) => updatePost(editingIndex, 'date', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                        <div className="flex items-center space-x-3 pt-7">
                            <input type="checkbox" id="blog-published" checked={editing.published} onChange={(e) => updatePost(editingIndex, 'published', e.target.checked)} className="w-5 h-5 text-pdi-red focus:ring-pdi-red border-gray-300 rounded" />
                            <label htmlFor="blog-published" className="text-sm font-medium text-gray-700">Published</label>
                        </div>
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label><textarea rows={2} value={editing.excerpt} onChange={(e) => updatePost(editingIndex, 'excerpt', e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" /></div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Content (HTML)</label>
                        <textarea rows={12} value={editing.content} onChange={(e) => updatePost(editingIndex, 'content', e.target.value)}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all font-mono text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                        <input type="text" value={(editing.tags || []).join(', ')} onChange={(e) => updatePost(editingIndex, 'tags', e.target.value.split(',').map((t: string) => t.trim()).filter(Boolean))}
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="education, technology, policy" />
                    </div>
                    <div>
                        <ImageUpload label="Featured Image" currentImage={editing.image} onUpload={(url) => updatePost(editingIndex, 'image', url)} uniqueId={`blog-image-${editing.id}`} />
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => setEditingPost(null)} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors">Done Editing</button>
                        <button onClick={() => { deletePost(editingIndex); }} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">Delete Post</button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {content.blog?.map((post: any, idx: number) => (
                        <div key={post.id} className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 flex items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <h4 className="font-semibold text-pdi-dark-blue">{post.title}</h4>
                                    {post.published ? (
                                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">Published</span>
                                    ) : (
                                        <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Draft</span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-500 mt-1">{post.date} — {post.author}</p>
                            </div>
                            <button onClick={() => setEditingPost(post.id)} className="bg-pdi-red text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-colors">Edit</button>
                        </div>
                    ))}
                    {(!content.blog || content.blog.length === 0) && (
                        <p className="text-gray-500 italic">No blog posts yet. Click "+ New Post" to create one.</p>
                    )}
                </div>
            )}
        </div>
    );
};

// ═════════════════════════════════════════════════════════════════════════════
//   ACCOUNT TAB (change own password)
// ═════════════════════════════════════════════════════════════════════════════
const AccountTabContent: React.FC = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match');
            return;
        }
        if (newPassword.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        setLoading(true);
        try {
            const resp = await fetch('/api/auth/change-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentPassword, newPassword })
            });
            const data = await resp.json();
            if (resp.ok) {
                setMessage('Password changed successfully!');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setError(data.error || 'Failed to change password');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md space-y-6">
            <h3 className="text-xl font-bold text-pdi-dark-blue">My Account</h3>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Current Password</label>
                    <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-pdi-red focus:border-pdi-red transition-all" required />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-pdi-red focus:border-pdi-red transition-all" required minLength={8} />
                </div>
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
                    <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-pdi-red focus:border-pdi-red transition-all" required minLength={8} />
                </div>

                {error && <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded"><p className="text-red-700 text-sm font-medium">{error}</p></div>}
                {message && <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded"><p className="text-green-700 text-sm font-medium">{message}</p></div>}

                <button type="submit" disabled={loading}
                    className="w-full bg-pdi-red text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all disabled:opacity-50 shadow-lg">
                    {loading ? 'Updating...' : 'Change Password'}
                </button>
            </form>
        </div>
    );
};

// ═════════════════════════════════════════════════════════════════════════════
//   USERS TAB (admin only)
// ═════════════════════════════════════════════════════════════════════════════
interface StoredUser {
    username: string;
    displayName: string;
    role: string;
    createdAt: string;
    mustChangePassword?: boolean;
}

const UsersTabContent: React.FC<{ currentUser: UserInfo | null }> = ({ currentUser }) => {
    const [users, setUsers] = useState<StoredUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // New user form
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newDisplayName, setNewDisplayName] = useState('');
    const [newRole, setNewRole] = useState('editor');

    // Reset password form
    const [resetTarget, setResetTarget] = useState('');
    const [resetPassword, setResetPassword] = useState('');
    const [showResetForm, setShowResetForm] = useState('');

    const isAdmin = currentUser?.role === 'admin';

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const resp = await fetch('/api/users');
            const data = await resp.json();
            if (resp.ok) setUsers(data.users || []);
            else setError(data.error || 'Failed to load users');
        } catch (err) {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (isAdmin) fetchUsers(); }, [isAdmin]);

    if (!isAdmin) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 text-lg">⚠️ Admin access required to manage users.</p>
            </div>
        );
    }

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const resp = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: newUsername, password: newPassword, displayName: newDisplayName || newUsername, role: newRole })
            });
            const data = await resp.json();
            if (resp.ok) {
                setSuccess(`User "${newUsername}" created successfully!`);
                setNewUsername('');
                setNewPassword('');
                setNewDisplayName('');
                setNewRole('editor');
                fetchUsers();
            } else {
                setError(data.error || 'Failed to create user');
            }
        } catch (err) {
            setError('Failed to create user');
        }
    };

    const handleDeleteUser = async (username: string) => {
        if (!confirm(`Are you sure you want to delete user "${username}"? This cannot be undone.`)) return;
        setError('');
        setSuccess('');
        try {
            const resp = await fetch(`/api/users/${encodeURIComponent(username)}`, { method: 'DELETE' });
            const data = await resp.json();
            if (resp.ok) {
                setSuccess(`User "${username}" deleted.`);
                fetchUsers();
            } else {
                setError(data.error || 'Failed to delete user');
            }
        } catch (err) {
            setError('Failed to delete user');
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            const resp = await fetch(`/api/users/${encodeURIComponent(showResetForm)}/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newPassword: resetPassword })
            });
            const data = await resp.json();
            if (resp.ok) {
                setSuccess(`Password reset for "${showResetForm}". User must change on next login.`);
                setShowResetForm('');
                setResetPassword('');
                fetchUsers();
            } else {
                setError(data.error || 'Failed to reset password');
            }
        } catch (err) {
            setError('Failed to reset password');
        }
    };

    return (
        <div className="space-y-10">
            {/* Existing Users */}
            <div>
                <h3 className="text-xl font-bold text-pdi-dark-blue mb-4">User Accounts</h3>

                {error && <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-4"><p className="text-red-700 text-sm font-medium">{error}</p></div>}
                {success && <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4"><p className="text-green-700 text-sm font-medium">{success}</p></div>}

                {loading ? (
                    <p className="text-gray-500">Loading users...</p>
                ) : (
                    <div className="space-y-3">
                        {users.map(u => (
                            <div key={u.username} className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <span className="font-semibold text-pdi-dark-blue">{u.displayName}</span>
                                        <span className="text-sm text-gray-500">@{u.username}</span>
                                        {u.role === 'admin' ? (
                                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-semibold">Admin</span>
                                        ) : (
                                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-semibold">Editor</span>
                                        )}
                                        {u.mustChangePassword && (
                                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full font-medium">Must Change</span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">Created {new Date(u.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => { setShowResetForm(u.username); setResetPassword(''); }}
                                        className="bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-yellow-700 transition-colors">
                                        Reset Password
                                    </button>
                                    {u.username !== currentUser?.username && u.username !== 'admin' && (
                                        <button onClick={() => handleDeleteUser(u.username)}
                                            className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">
                                            Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Reset Password Form */}
            {showResetForm && (
                <div className="p-6 border-2 border-yellow-300 rounded-xl bg-yellow-50/30 max-w-md">
                    <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">Reset Password for @{showResetForm}</h4>
                    <form onSubmit={handleResetPassword} className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                            <input type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-pdi-red focus:border-pdi-red transition-all" required minLength={8} />
                        </div>
                        <div className="flex gap-3">
                            <button type="submit" className="bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-700 transition-colors">Set Password</button>
                            <button type="button" onClick={() => setShowResetForm('')} className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-700 transition-colors">Cancel</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Create New User */}
            <div className="p-6 border border-gray-200 rounded-xl bg-blue-50/30 max-w-lg">
                <h4 className="text-lg font-bold text-pdi-dark-blue mb-4">➕ Create New User</h4>
                <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Username *</label>
                            <input type="text" value={newUsername} onChange={(e) => setNewUsername(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" required minLength={2} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                            <input type="text" value={newDisplayName} onChange={(e) => setNewDisplayName(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" placeholder="Defaults to username" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all" required minLength={8} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                            <select value={newRole} onChange={(e) => setNewRole(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-pdi-red focus:border-pdi-red transition-all bg-white">
                                <option value="editor">Editor</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>
                    <button type="submit" className="bg-pdi-red text-white px-6 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition-colors">
                        Create User
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminDashboard;