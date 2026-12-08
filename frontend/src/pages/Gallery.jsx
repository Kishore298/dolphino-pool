import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useSearchParams } from 'react-router-dom';
import { FiGrid, FiImage, FiVideo, FiArrowRight } from 'react-icons/fi';
import api from '../utils/api';
import SEO from '../components/SEO';
import { buildWorksList, groupWorksByService } from '../utils/media';
import WorkMediaCard from '../components/WorkMediaCard';
import MediaLightbox from '../components/MediaLightbox';

const Gallery = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lightboxIndex, setLightboxIndex] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    const activeServiceSlug = searchParams.get('service') || 'All';
    const activeCategory = searchParams.get('category') || 'All';
    const activeType = searchParams.get('type') || 'all'; // 'all' | 'image' | 'video'

    useEffect(() => {
        const fetchGalleryData = async () => {
            try {
                const { data } = await api.get('/services');
                setServices((data || []).filter(s => s.isPublished !== false));
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchGalleryData();
    }, []);

    const activeService = useMemo(
        () => services.find(s => s.slug === activeServiceSlug || s._id === activeServiceSlug) || null,
        [services, activeServiceSlug]
    );

    const allMediaItems = useMemo(
        () => buildWorksList({ services }),
        [services]
    );

    const categories = useMemo(
        () => ['All', ...new Set(allMediaItems.map(item => item.category).filter(Boolean))],
        [allMediaItems]
    );

    const scopeFilteredItems = useMemo(() => {
        return allMediaItems.filter(item => {
            if (activeService && !item.serviceIds.includes(activeService._id)) {
                return false;
            }
            if (activeCategory !== 'All' && item.category !== activeCategory) {
                return false;
            }
            return true;
        });
    }, [allMediaItems, activeService, activeCategory]);

    const photoCount = useMemo(
        () => scopeFilteredItems.filter(item => item.mediaType === 'image').length,
        [scopeFilteredItems]
    );
    const videoCount = useMemo(
        () => scopeFilteredItems.filter(item => item.mediaType === 'video').length,
        [scopeFilteredItems]
    );

    const filteredItems = useMemo(() => {
        if (activeType === 'all') return scopeFilteredItems;
        return scopeFilteredItems.filter(item => item.mediaType === activeType);
    }, [scopeFilteredItems, activeType]);

    const groupedItems = useMemo(
        () => groupWorksByService(filteredItems, services),
        [filteredItems, services]
    );

    const lightboxPhotos = useMemo(
        () => filteredItems.filter((item) => item.mediaType === 'image'),
        [filteredItems]
    );

    const openPhotoLightbox = (item) => {
        const idx = lightboxPhotos.findIndex((p) => p.id === item.id);
        if (idx >= 0) setLightboxIndex(idx);
    };

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (!value || value === 'All' || value === 'all') {
            next.delete(key);
        } else {
            next.set(key, value);
        }
        if (key === 'service') next.delete('category');
        if (key === 'category') next.delete('service');
        setLightboxIndex(null);
        setSearchParams(next);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-gray-200 border-t-secondary rounded-full animate-spin"></div>
            </div>
        );
    }

    const showGrouped = !activeService && activeCategory === 'All';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="pt-24 min-h-screen bg-white pb-20"
        >
            <SEO
                title={activeService ? `${activeService.name} Gallery` : 'Works & Media Gallery'}
                url="/gallery"
                keywords={`${activeService ? `${activeService.name}, ` : ''}swimming pool gallery Tamil Nadu, FRP pool photos, civil pool videos, water features Tamil Nadu, Dolphino`}
                description={
                    activeService
                        ? `Browse completed ${activeService.name} photos and walkthrough videos built across Tamil Nadu by Dolphino.`
                        : 'A visual showcase of our completed swimming pools, fountains, waterfalls, and rain dance setups across Tamil Nadu.'
                }
            />
            <div className="bg-navy-900 py-20 px-4 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Gallery</h1>
                <p className="text-gray-300 max-w-2xl mx-auto">
                    {activeService
                        ? `Photos and videos of our ${activeService.name} works.`
                        : 'A visual showcase of our completed swimming pools and water features.'}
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
                                onClick={() => updateParam('service', 'All')}
                                className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
                                    !activeService && activeCategory === 'All'
                                        ? 'bg-primary text-white shadow-md'
                                        : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                }`}
                            >
                                All Services
                            </button>
                            {services.map((svc) => (
                                <button
                                    type="button"
                                    key={svc._id}
                                    onClick={() => updateParam('service', svc.slug)}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
                                        activeService?._id === svc._id
                                            ? 'bg-primary text-white shadow-md'
                                            : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                    }`}
                                >
                                    {svc.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Category & Media Type Controls */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-gray-100">
                    <div className="flex flex-wrap justify-center md:justify-start gap-2">
                        {categories.filter(c => c !== 'All').map((cat) => (
                            <button
                                type="button"
                                key={cat}
                                onClick={() => updateParam('category', activeCategory === cat ? 'All' : cat)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${
                                    activeCategory === cat
                                        ? 'bg-secondary text-white shadow-sm'
                                        : 'bg-gray-50 text-gray-600 border border-gray-200 hover:border-secondary hover:text-secondary'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => updateParam('type', 'all')}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                activeType === 'all' ? 'bg-secondary text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <FiGrid /> All ({scopeFilteredItems.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => updateParam('type', 'image')}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                activeType === 'image' ? 'bg-secondary text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <FiImage /> Photos ({photoCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => updateParam('type', 'video')}
                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                                activeType === 'video' ? 'bg-secondary text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            <FiVideo /> Videos ({videoCount})
                        </button>
                    </div>
                </div>

                {/* Grouped by Service or Single Filtered Grid */}
                {filteredItems.length > 0 ? (
                    showGrouped ? (
                        <div className="space-y-12">
                            {groupedItems.map(({ service, items }) => (
                                <div key={service._id}>
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                                        <div className="flex items-center gap-3">
                                            <h2 className="text-xl md:text-2xl font-bold text-primary">
                                                {service.name}
                                            </h2>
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
                                                    heightClass="h-64 sm:h-72"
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
                                {filteredItems.map((item, idx) => (
                                    <WorkMediaCard
                                        key={item.id}
                                        item={item}
                                        index={idx}
                                        heightClass="h-64 sm:h-72"
                                        onOpen={() => openPhotoLightbox(item)}
                                    />
                                ))}
                            </AnimatePresence>
                        </motion.div>
                    )
                ) : (
                    <div className="text-center py-20 text-gray-500">
                        <p className="text-xl mb-4">No media found for this filter.</p>
                        <button
                            type="button"
                            onClick={() => setSearchParams({})}
                            className="btn-outline text-sm"
                        >
                            Show All Gallery Media
                        </button>
                    </div>
                )}
            </div>

            <MediaLightbox
                items={lightboxPhotos}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onNavigate={setLightboxIndex}
            />
        </motion.div>
    );
};

export default Gallery;
