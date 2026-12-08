import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiImage, FiVideo, FiGrid } from 'react-icons/fi';
import { buildWorksList, groupWorksByService } from '../../utils/media';
import WorkMediaCard from '../WorkMediaCard';
import MediaLightbox from '../MediaLightbox';

const FeaturedProjects = ({ services = [] }) => {
    const [activeServiceId, setActiveServiceId] = useState('all');
    const [mediaFilter, setMediaFilter] = useState('all'); // 'all' | 'image' | 'video'
    const [lightboxIndex, setLightboxIndex] = useState(null);

    const allWorks = useMemo(
        () => buildWorksList({ services }),
        [services]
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

    const groupedWorks = useMemo(
        () => groupWorksByService(filteredWorks, services),
        [filteredWorks, services]
    );

    const lightboxPhotos = useMemo(
        () => filteredWorks.filter((item) => item.mediaType === 'image'),
        [filteredWorks]
    );

    const openPhotoLightbox = (item) => {
        const idx = lightboxPhotos.findIndex((p) => p.id === item.id);
        if (idx >= 0) setLightboxIndex(idx);
    };

    const handleServiceChange = (serviceId) => {
        setActiveServiceId(serviceId);
        setMediaFilter('all');
        setLightboxIndex(null);
    };

    const handleMediaFilterChange = (type) => {
        setMediaFilter(type);
        setLightboxIndex(null);
    };

    if (allWorks.length === 0) return null;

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
                        Browse site photos and walkthrough videos across every service we provide.
                    </p>
                </div>
                <div className="hidden md:flex items-center gap-3 shrink-0">
                    <Link to={galleryLink} className="btn-primary text-sm">
                        Full Gallery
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

            {/* Media Type Sub-Pills */}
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

            {/* Grouped Works by Service (side-by-side per service, then next service) */}
            {filteredWorks.length > 0 ? (
                activeServiceId === 'all' ? (
                    <div className="space-y-12">
                        {groupedWorks.map(({ service, items }) => (
                            <div key={service._id}>
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-xl md:text-2xl font-bold text-primary">
                                            {service.name}
                                        </h4>
                                        <span className="px-2.5 py-0.5 rounded-full bg-aqua-light text-secondary text-xs font-bold">
                                            {items.length} {items.length === 1 ? 'work' : 'works'}
                                        </span>
                                    </div>
                                    <Link
                                        to={`/services/${service.slug}`}
                                        className="text-xs md:text-sm font-bold text-secondary hover:text-primary inline-flex items-center transition-colors"
                                    >
                                        View Service <FiArrowRight className="ml-1" />
                                    </Link>
                                </div>

                                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <AnimatePresence mode="popLayout">
                                        {items.map((item, idx) => (
                                            <WorkMediaCard
                                                key={item.id}
                                                item={item}
                                                index={idx}
                                                onOpen={() => openPhotoLightbox(item)}
                                            />
                                        ))}
                                    </AnimatePresence>
                                </motion.div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <AnimatePresence mode="popLayout">
                            {filteredWorks.map((item, idx) => (
                                <WorkMediaCard
                                    key={item.id}
                                    item={item}
                                    index={idx}
                                    onOpen={() => openPhotoLightbox(item)}
                                />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )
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

            {/* Mobile Gallery CTA */}
            <div className="mt-10 flex md:hidden items-center justify-center">
                <Link to={galleryLink} className="btn-primary text-sm text-center w-full sm:w-auto">
                    Full Gallery
                </Link>
            </div>

            {/* Lightbox for Photos */}
            <MediaLightbox
                items={lightboxPhotos}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onNavigate={setLightboxIndex}
            />
        </section>
    );
};

export default FeaturedProjects;
