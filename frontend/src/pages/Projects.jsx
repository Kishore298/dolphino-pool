import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { FiMapPin, FiVideo, FiImage } from 'react-icons/fi';
import api from '../utils/api';
import SEO from '../components/SEO';
import { projectMatchesService } from '../utils/media';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();

    const activeServiceSlug = searchParams.get('service') || 'All';
    const activeCategory = searchParams.get('category') || 'All';

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [projectsRes, servicesRes] = await Promise.all([
                    api.get('/projects'),
                    api.get('/services')
                ]);
                setProjects((projectsRes.data || []).filter(p => p.isPublished !== false));
                setServices((servicesRes.data || []).filter(s => s.isPublished !== false));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const categories = useMemo(
        () => ['All', ...new Set(projects.map(p => p.category).filter(Boolean))],
        [projects]
    );

    const activeService = useMemo(
        () => services.find(s => s.slug === activeServiceSlug || s._id === activeServiceSlug) || null,
        [services, activeServiceSlug]
    );

    const filteredProjects = useMemo(() => {
        return projects.filter(project => {
            if (activeService && !projectMatchesService(project, activeService)) {
                return false;
            }
            if (activeCategory !== 'All' && project.category !== activeCategory) {
                return false;
            }
            return true;
        });
    }, [projects, activeService, activeCategory]);

    const updateFilter = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (!value || value === 'All') {
            next.delete(key);
        } else {
            next.set(key, value);
        }
        // Reset the orthogonal filter when picking a primary filter so users don't get stuck on an empty intersection
        if (key === 'service') next.delete('category');
        if (key === 'category') next.delete('service');
        setSearchParams(next);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-secondary rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="pt-24 min-h-screen bg-gray-50 pb-20"
        >
            <SEO title="Our Portfolio" url="/projects" description="Explore some of our most prestigious swimming pool and water feature projects across Tamil Nadu." />
            <div className="bg-navy-900 py-20 px-4 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Our Portfolio</h1>
                <p className="text-gray-300 max-w-2xl mx-auto">
                    {activeService
                        ? `Completed ${activeService.name} projects across Tamil Nadu.`
                        : 'Explore some of our most prestigious swimming pool and water feature projects across Tamil Nadu.'}
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12">
                {/* Service Filters */}
                {services.length > 0 && (
                    <div className="mb-6">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500 text-center mb-3">
                            Filter by Service
                        </p>
                        <div className="flex flex-wrap justify-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => updateFilter('service', 'All')}
                                className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
                                    !activeService && activeCategory === 'All'
                                        ? 'bg-primary text-white shadow-md'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                }`}
                            >
                                All Services
                            </button>
                            {services.map((svc) => (
                                <button
                                    type="button"
                                    key={svc._id}
                                    onClick={() => updateFilter('service', svc.slug)}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
                                        activeService?._id === svc._id
                                            ? 'bg-primary text-white shadow-md'
                                            : 'bg-white text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                    }`}
                                >
                                    {svc.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Category Filters */}
                {categories.length > 2 && (
                    <div className="flex flex-wrap justify-center gap-2.5 mb-12">
                        {categories.filter(c => c !== 'All').map((cat) => (
                            <button
                                type="button"
                                key={cat}
                                onClick={() => updateFilter('category', activeCategory === cat ? 'All' : cat)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
                                    activeCategory === cat
                                        ? 'bg-secondary text-white shadow-md'
                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}

                {/* Projects Grid */}
                <motion.div
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {filteredProjects.map((project) => {
                        const photoCount = 1 + (project.galleryImages?.length || 0);
                        const videoCount = project.projectVideos?.length || 0;

                        return (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                                key={project._id}
                                className="group relative bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                            >
                                <div className="h-72 overflow-hidden relative bg-gradient-to-br from-primary/10 to-secondary/20">
                                    {project.mainImage ? (
                                        <img
                                            src={project.mainImage}
                                            alt={project.name}
                                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-secondary/50">
                                            <FiImage size={40} />
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-white/90 backdrop-blur-sm text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                                            {project.category}
                                        </span>
                                    </div>
                                    <div className="absolute top-4 right-4 flex items-center gap-1.5">
                                        <span className="bg-navy-900/75 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1">
                                            <FiImage /> {photoCount}
                                        </span>
                                        {videoCount > 0 && (
                                            <span className="bg-secondary/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1">
                                                <FiVideo /> {videoCount}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-6">
                                    <h3 className="text-2xl font-bold text-primary mb-2 line-clamp-1">{project.name}</h3>
                                    <div className="flex items-center text-gray-500 text-sm mb-4">
                                        <FiMapPin className="mr-1" /> {project.location}
                                    </div>
                                    <p className="text-gray-600 text-sm mb-6 line-clamp-2">
                                        {project.description}
                                    </p>
                                    <Link to={`/projects/${project.slug}`} className="text-secondary font-bold text-sm hover:text-primary transition-colors flex items-center">
                                        View Case Study &rarr;
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>

                {filteredProjects.length === 0 && (
                    <div className="text-center py-20 text-gray-500">
                        <p className="text-xl mb-4">No projects found for this filter.</p>
                        <button
                            type="button"
                            onClick={() => setSearchParams({})}
                            className="btn-outline text-sm"
                        >
                            Show All Projects
                        </button>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default Projects;
