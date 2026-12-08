import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiVolume2, FiVolumeX, FiImage, FiArrowRight } from 'react-icons/fi';
import { getThumbUrl } from '../utils/media';
import { optimizeCloudinaryUrl } from '../utils/optimizeCloudinaryUrl';

const WorkMediaCard = ({ item, index = 0, onOpen, heightClass = 'h-72 md:h-80', showServiceLink = true }) => {
    const [isMuted, setIsMuted] = useState(true);
    const videoRef = useRef(null);
    const isVideo = item.mediaType === 'video';
    const posterUrl = isVideo ? getThumbUrl(item.url, 'video', 800) : getThumbUrl(item.url, 'image', 800);

    const handleCardClick = () => {
        if (isVideo) {
            const nextMuted = !isMuted;
            setIsMuted(nextMuted);
            if (videoRef.current) {
                videoRef.current.muted = nextMuted;
                if (videoRef.current.paused) {
                    videoRef.current.play().catch(() => {});
                }
            }
            return;
        }
        onOpen?.();
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.25) }}
            onClick={handleCardClick}
            className={`group relative rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer bg-navy-900 ${heightClass}`}
        >
            {isVideo ? (
                <video
                    ref={videoRef}
                    src={optimizeCloudinaryUrl(item.url, 'video', 800)}
                    poster={posterUrl || undefined}
                    autoPlay
                    muted={isMuted}
                    loop
                    playsInline
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 bg-black"
                />
            ) : (
                <img
                    src={posterUrl || item.url}
                    alt={item.title || 'Completed work'}
                    loading="lazy"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
            )}

            {/* Top badges — Service Name Tag on Top Left */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                {item.badge && (
                    <span className="px-2.5 py-1 bg-navy-900/80 backdrop-blur-sm text-white text-[11px] font-bold rounded-full uppercase tracking-wider truncate max-w-[65%] shadow-sm">
                        {item.badge}
                    </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-primary text-[11px] font-bold rounded-full shadow-sm">
                    {isVideo ? (
                        isMuted ? (
                            <>
                                <FiVolumeX className="text-secondary" /> Muted
                            </>
                        ) : (
                            <>
                                <FiVolume2 className="text-secondary" /> Sound
                            </>
                        )
                    ) : (
                        <>
                            <FiImage className="text-secondary" /> Photo
                        </>
                    )}
                </span>
            </div>

            {/* Bottom Gradient & Info */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-transparent to-transparent flex flex-col justify-end p-5 pointer-events-none">
                {item.title && (
                    <h4 className="text-white font-bold text-lg md:text-xl leading-snug line-clamp-1 drop-shadow">
                        {item.title}
                    </h4>
                )}
                <div className="flex items-center justify-between gap-2 mt-1">
                    {item.subtitle && (
                        <span className="text-gray-200 text-xs md:text-sm truncate">
                            {item.subtitle}
                        </span>
                    )}
                    {showServiceLink && item.serviceSlug && (
                        <Link
                            to={`/services/${item.serviceSlug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="pointer-events-auto ml-auto shrink-0 inline-flex items-center text-accent hover:text-white text-xs font-bold transition-colors"
                        >
                            View Service <FiArrowRight className="ml-1" />
                        </Link>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default WorkMediaCard;
