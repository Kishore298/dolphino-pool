import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiX, FiChevronLeft, FiChevronRight, FiExternalLink, FiMapPin } from 'react-icons/fi';
import { optimizeCloudinaryUrl } from '../utils/optimizeCloudinaryUrl';

const MediaLightbox = ({ items = [], activeIndex, onClose, onNavigate }) => {
    const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
    const current = isOpen ? items[activeIndex] : null;
    const hasPrev = isOpen && items.length > 1;
    const hasNext = isOpen && items.length > 1;

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowLeft' && hasPrev) {
                onNavigate((activeIndex - 1 + items.length) % items.length);
            }
            if (e.key === 'ArrowRight' && hasNext) {
                onNavigate((activeIndex + 1) % items.length);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, activeIndex, items.length, hasPrev, hasNext, onClose, onNavigate]);

    return (
        <AnimatePresence>
            {isOpen && current && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-900/95 backdrop-blur-sm p-4 md:p-8"
                    onClick={onClose}
                >
                    <button
                        type="button"
                        aria-label="Close lightbox"
                        className="absolute top-5 right-5 text-white text-3xl hover:text-secondary transition-colors z-50 p-2"
                        onClick={onClose}
                    >
                        <FiX />
                    </button>

                    {hasPrev && (
                        <button
                            type="button"
                            aria-label="Previous media"
                            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-secondary text-white p-3 rounded-full transition-colors z-50"
                            onClick={(e) => {
                                e.stopPropagation();
                                onNavigate((activeIndex - 1 + items.length) % items.length);
                            }}
                        >
                            <FiChevronLeft size={24} />
                        </button>
                    )}

                    {hasNext && (
                        <button
                            type="button"
                            aria-label="Next media"
                            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-secondary text-white p-3 rounded-full transition-colors z-50"
                            onClick={(e) => {
                                e.stopPropagation();
                                onNavigate((activeIndex + 1) % items.length);
                            }}
                        >
                            <FiChevronRight size={24} />
                        </button>
                    )}

                    <motion.div
                        key={current.id || activeIndex}
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="relative max-w-5xl max-h-[90vh] flex flex-col items-center justify-center w-full"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {current.mediaType === 'video' ? (
                            <video
                                src={optimizeCloudinaryUrl(current.url, 'video', 1280)}
                                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl bg-black"
                                controls
                                autoPlay
                                playsInline
                            />
                        ) : (
                            <img
                                src={optimizeCloudinaryUrl(current.url, 'image', 1400)}
                                alt={current.title || 'Project work'}
                                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
                            />
                        )}

                        <div className="mt-4 text-center max-w-2xl">
                            {current.badge && (
                                <span className="inline-block bg-secondary text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2">
                                    {current.badge}
                                </span>
                            )}
                            {current.title && (
                                <h3 className="text-white font-bold text-lg md:text-xl">{current.title}</h3>
                            )}
                            {current.subtitle && current.subtitle !== current.badge && (
                                <p className="text-gray-300 text-sm flex items-center justify-center mt-1">
                                    {current.kind === 'project' && <FiMapPin className="mr-1" />}
                                    {current.subtitle}
                                </p>
                            )}
                            <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
                                <span>{activeIndex + 1} / {items.length}</span>
                                {current.projectSlug && (
                                    <Link
                                        to={`/projects/${current.projectSlug}`}
                                        onClick={onClose}
                                        className="inline-flex items-center text-accent hover:text-white font-semibold"
                                    >
                                        View Case Study <FiExternalLink className="ml-1" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default MediaLightbox;
