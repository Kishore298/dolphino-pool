import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiImage, FiVideo, FiGrid } from 'react-icons/fi';
import { buildWorksList } from '../../utils/media';
import WorkMediaCard from '../WorkMediaCard';
import MediaLightbox from '../MediaLightbox';

const INITIAL_VISIBLE = 6;
const LOAD_MORE_STEP = 6;

const FeaturedProjects = ({ services = [], projects = [] }) => {
    const [activeServiceId, setActiveServiceId] = useState('all');
    const [mediaFilter, setMediaFilter] = useState('all'); // 'all' | 'image' | 'video'
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const allWorks = useMemo(
        () => buildWorksList({ services, projects }),
        [services, projects]
    );

    const serviceTabs = useMemo(() => {
        return services.map((svc) => ({
            ...svc,
            count: allWorks.filter((item) => item.serviceIds.includes(svc._id)).length,
        }));
    }, [services, allWorks]);

    const activeService = useMemo(
        () => serviceTabs.find((s) => s._id === activeServiceId) || null,
        [serviceTabs, activeServiceId]
    );

    const serviceScopedWorks = useMemo(() => {
        if (activeServiceId === 'all') return allWorks;
        return allWorks.filter((item) => item.serviceIds.includes(activeServiceId));
    }, [allWorks, activeServiceId]);

    const photoCount = useMemo(
        () => serviceScopedWorks.filter((item) => item.mediaType === 'image').length,
        [serviceScopedWorks]
    );
    const videoCount = useMemo(
        () => serviceScopedWorks.filter((item) => item.mediaType === 'video').length,
        [serviceScopedWorks]
    );

    const filteredWorks = useMemo(() => {
        if (mediaFilter === 'all') return serviceScopedWorks;
        return serviceScopedWorks.filter((item) => item.mediaType === mediaFilter);
    }, [serviceScopedWorks, mediaFilter]);

    const visibleWorks = filteredWorks.slice(0, visibleCount);
    const hasMore = visibleCount < filteredWorks.length;

    const handleServiceChange = (serviceId) => {
        setActiveServiceId(serviceId);
        setMediaFilter('all');
        setVisibleCount(INITIAL_VISIBLE);
        setLightboxIndex(null);
    };

    const handleMediaFilterChange = (type) => {
        setMediaFilter(type);
        setVisibleCount(INITIAL_VISIBLE);
        setLightboxIndex(null);
    };

    if (allWorks.length === 0) return null;

    const projectsLink = activeService ? `/projects?service=${activeService.slug}` : '/projects';
    const galleryLink = activeService
        ? `/gallery?service=${activeService.slug}${mediaFilter !== 'all' ? `&type=${mediaFilter}` : ''}`
        : `/gallery${mediaFilter !== 'all' ? `?type=${mediaFilter}` : ''}`;

    return (
        <section id="works" className="section-padding bg-white">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-10 gap-4">
                <div className="max-w-2xl text-center md:text-left">
                    <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">Our Portfolio</h2>
                    <h3 className="text-2xl md:text-5xl font-bold text-primary">Our Works by Service</h3>
                    <p className="text-gray-600 mt-3 text-sm md:text-base">
                        Browse completed projects, site photos, and walkthrough videos across every service we provide.
                    </p>
                </div>
                <div className="hidden md:flex items-center gap-3 shrink-0">
                    <Link to={galleryLink} className="btn-outline text-sm">
                        Full Gallery
                    </Link>
                    <Link to={projectsLink} className="btn-primary text-sm">
                        All Projects
                    </Link>
                </div>
            </div>

            {/* Service Tabs */}
            {serviceTabs.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 custom-scrollbar md:flex-wrap md:justify-start">
                    <button
                        type="button"
                        onClick={() => handleServiceChange('all')}
                        className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 border ${
                            activeServiceId === 'all'
                                ? 'bg-primary text-white border-primary shadow-md'
                                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-secondary hover:text-secondary'
                        }`}
                    >
                        All Works ({allWorks.length})
                    </button>

                    {serviceTabs.map((svc) => (
                        <button
                            type="button"
                            key={svc._id}
                            onClick={() => handleServiceChange(svc._id)}
                            className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 border ${
                                activeServiceId === svc._id
                                    ? 'bg-primary text-white border-primary shadow-md'
                                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-secondary hover:text-secondary'
                            }`}
                        >
                            {svc.name} ({svc.count})
                        </button>
                    ))}
                </div>
            )}

            {/* Media Type Sub-Pills (Option A) */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handleMediaFilterChange('all')}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all ${
                            mediaFilter === 'all'
                                ? 'bg-secondary text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <FiGrid /> All ({serviceScopedWorks.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => handleMediaFilterChange('image')}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all ${
                            mediaFilter === 'image'
                                ? 'bg-secondary text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <FiImage /> Photos ({photoCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => handleMediaFilterChange('video')}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs md:text-sm font-bold transition-all ${
                            mediaFilter === 'video'
                                ? 'bg-secondary text-white shadow-sm'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        <FiVideo /> Videos ({videoCount})
                    </button>
                </div>

                {activeService && (
                    <Link
                        to={`/services/${activeService.slug}`}
                        className="text-sm font-bold text-secondary hover:text-primary inline-flex items-center transition-colors"
                    >
                        Explore {activeService.name} <FiArrowRight className="ml-1" />
                    </Link>
                )}
            </div>

            {/* Unified Works Grid */}
            {visibleWorks.length > 0 ? (
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {visibleWorks.map((item, idx) => (
                            <WorkMediaCard
                                key={item.id}
                                item={item}
                                index={idx}
                                onOpen={() => setLightboxIndex(idx)}
                            />
                        ))}
                    </AnimatePresence>
                </motion.div>
            ) : (
                <div className="text-center py-14 bg-gray-50 rounded-2xl border border-gray-100">
                    <p className="text-gray-600 font-medium mb-3">
                        No {mediaFilter === 'video' ? 'videos' : mediaFilter === 'image' ? 'photos' : 'works'} uploaded under this filter yet.
                    </p>
                    {activeService && (
                        <Link to={`/services/${activeService.slug}`} className="text-secondary font-bold text-sm hover:underline">
                            View {activeService.name} details &rarr;
                        </Link>
                    )}
                </div>
            )}

            {/* Load More / Deep-Link Footer */}
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                {hasMore && (
                    <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                        className="btn-primary px-8 py-3"
                    >
                        Load More Works ({filteredWorks.length - visibleCount} remaining)
                    </button>
                )}
                {!hasMore && filteredWorks.length > INITIAL_VISIBLE && (
                    <button
                        type="button"
                        onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                        className="btn-outline px-6 py-2.5 text-sm"
                    >
                        Show Less
                    </button>
                )}
                <div className="flex md:hidden items-center gap-3 w-full sm:w-auto justify-center">
                    <Link to={galleryLink} className="btn-outline text-sm text-center flex-1 sm:flex-initial">
                        Full Gallery
                    </Link>
                    <Link to={projectsLink} className="btn-primary text-sm text-center flex-1 sm:flex-initial">
                        All Projects
                    </Link>
                </div>
            </div>

            {/* Lightbox for Photos & Videos */}
            <MediaLightbox
                items={filteredWorks}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onNavigate={setLightboxIndex}
            />
        </section>
    );
};

export default FeaturedProjects;
