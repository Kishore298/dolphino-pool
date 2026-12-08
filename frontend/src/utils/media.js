import { optimizeCloudinaryUrl } from './optimizeCloudinaryUrl';

export const isVideoUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('/video/upload/') || /\.(mp4|mov|avi|mkv|webm)(\?.*)?$/i.test(lowerUrl);
};

/**
 * Generates a lightweight JPEG poster thumbnail from a Cloudinary video URL.
 * Returns null for non-Cloudinary URLs so callers can fall back to <video preload="metadata">.
 */
export const getVideoPosterUrl = (url, width = 800) => {
    if (!url || !url.includes('cloudinary.com') || !url.includes('/video/upload/')) {
        return null;
    }
    return url
        .replace('/upload/', `/upload/so_0,q_auto,f_jpg,w_${width}/`)
        .replace(/\.(mp4|mov|avi|mkv|webm)(\?.*)?$/i, '.jpg');
};

export const getThumbUrl = (url, mediaType = 'image', width = 800) => {
    if (mediaType === 'video') {
        return getVideoPosterUrl(url, width);
    }
    return optimizeCloudinaryUrl(url, 'image', width);
};

/**
 * Builds a unified, deduplicated list of works (photos & videos) uploaded under Services.
 * If `targetService` is provided, scopes items strictly to that service.
 */
export const buildWorksList = ({ services = [], targetService = null }) => {
    const items = [];
    const seenUrls = new Set();

    const addItem = (entry) => {
        if (!entry.url) return;
        const normalizedUrl = entry.url.trim();
        if (seenUrls.has(normalizedUrl)) return;
        seenUrls.add(normalizedUrl);
        items.push({ ...entry, url: normalizedUrl });
    };

    const scopedServices = targetService ? [targetService] : services;
    scopedServices.forEach((svc) => {
        if (!svc || svc.isPublished === false) return;
        (svc.galleryImages || []).forEach((url, idx) => {
            const type = isVideoUrl(url) ? 'video' : 'image';
            addItem({
                id: `service-${svc._id}-${idx}`,
                kind: 'service-media',
                mediaType: type,
                url,
                title: svc.name,
                subtitle: svc.category,
                badge: svc.name,
                category: svc.category,
                serviceSlug: svc.slug,
                serviceIds: [svc._id],
            });
        });
    });

    return items;
};

/**
 * Groups unified work items by service in displayOrder, omitting empty groups.
 */
export const groupWorksByService = (works = [], services = []) => {
    return services
        .map((svc) => ({
            service: svc,
            items: works.filter((item) => item.serviceIds.includes(svc._id)),
        }))
        .filter((group) => group.items.length > 0);
};
