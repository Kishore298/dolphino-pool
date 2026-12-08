import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { FiEdit, FiTrash2, FiPlus, FiX, FiUploadCloud, FiArrowLeft, FiArrowRight, FiImage } from 'react-icons/fi';
import api from '../../utils/api';
import { isVideoUrl } from '../../utils/media';
import ConfirmModal from '../../components/ConfirmModal';

const ManageServices = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadingField, setUploadingField] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const { register, handleSubmit, reset, setValue, getValues, watch } = useForm({
        defaultValues: {
            galleryImages: [],
        }
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const { data } = await api.get('/services');
            setServices(data);
        } catch (error) {
            toast.error('Failed to fetch services');
        } finally {
            setLoading(false);
        }
    };

    const openModal = (service = null) => {
        if (service) {
            setEditingId(service._id);
            reset({
                name: service.name || '',
                slug: service.slug || '',
                category: service.category || 'Swimming Pools',
                shortDescription: service.shortDescription || '',
                detailedDescription: service.detailedDescription || '',
                features: Array.isArray(service.features) ? service.features.join('\n') : '',
                benefits: Array.isArray(service.benefits) ? service.benefits.join('\n') : '',
                mainImage: service.mainImage || '',
                galleryImages: Array.isArray(service.galleryImages) ? service.galleryImages : [],
                seoTitle: service.seoTitle || '',
                seoDescription: service.seoDescription || '',
                seoKeywords: service.seoKeywords || '',
                displayOrder: service.displayOrder ?? 0,
                isPublished: service.isPublished !== false,
            });
        } else {
            setEditingId(null);
            reset({
                name: '',
                slug: '',
                category: 'Swimming Pools',
                shortDescription: '',
                detailedDescription: '',
                features: '',
                benefits: '',
                mainImage: '',
                galleryImages: [],
                seoTitle: '',
                seoDescription: '',
                seoKeywords: '',
                displayOrder: 0,
                isPublished: true
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        reset();
    };

    const onSubmit = async (data) => {
        if (!data.mainImage) {
            toast.error('Please upload a Main Image for the service');
            return;
        }
        setIsSubmitting(true);

        const formattedData = {
            ...data,
            slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
            features: data.features ? data.features.split('\n').filter(Boolean) : [],
            benefits: data.benefits ? data.benefits.split('\n').filter(Boolean) : [],
            galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages.filter(Boolean) : []
        };

        try {
            if (editingId) {
                await api.put(`/services/${editingId}`, formattedData);
                toast.success('Service updated successfully');
            } else {
                await api.post('/services', formattedData);
                toast.success('Service created successfully');
            }
            closeModal();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = (id) => {
        setDeleteId(id);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;
        setIsDeleting(true);
        try {
            await api.delete(`/services/${deleteId}`);
            toast.success('Service deleted');
            setDeleteId(null);
            fetchData();
        } catch (error) {
            toast.error('Failed to delete service');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleFileUpload = async (e, field) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setUploadingField(field);
        try {
            const uploadedUrls = [];
            for (const file of files) {
                const formData = new FormData();
                formData.append('image', file);
                const { data } = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                uploadedUrls.push(data.url);
            }

            if (field === 'mainImage') {
                setValue('mainImage', uploadedUrls[0], { shouldDirty: true });
            } else {
                const currentArr = getValues(field) || [];
                setValue(field, [...currentArr, ...uploadedUrls], { shouldDirty: true });
            }
            toast.success(`${uploadedUrls.length} file${uploadedUrls.length > 1 ? 's' : ''} uploaded successfully`);
        } catch (error) {
            toast.error('Failed to upload file(s)');
        } finally {
            setUploadingField(null);
            e.target.value = '';
        }
    };

    const moveItem = (field, index, direction) => {
        const arr = [...(getValues(field) || [])];
        if (direction === -1 && index > 0) {
            [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
        } else if (direction === 1 && index < arr.length - 1) {
            [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
        }
        setValue(field, arr, { shouldDirty: true });
    };

    const removeItem = (field, index) => {
        const arr = [...(getValues(field) || [])];
        arr.splice(index, 1);
        setValue(field, arr, { shouldDirty: true });
    };

    const watchedMainImage = watch('mainImage');
    const watchedGallery = watch('galleryImages') || [];

    if (loading) return <div className="flex justify-center py-10"><div className="w-10 h-10 border-4 border-t-secondary rounded-full animate-spin"></div></div>;

    const categories = ['Swimming Pools', 'Water Features', 'Recreational Water Features'];

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-primary">Manage Services</h1>
                <button onClick={() => openModal()} className="btn-primary flex items-center px-4 py-2">
                    <FiPlus className="mr-2" /> Add Service
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="p-4 font-semibold text-gray-600">Image</th>
                                <th className="p-4 font-semibold text-gray-600">Name</th>
                                <th className="p-4 font-semibold text-gray-600">Category</th>
                                <th className="p-4 font-semibold text-gray-600">Order</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {services.map((service) => (
                                <tr key={service._id} className="hover:bg-gray-50">
                                    <td className="p-4">
                                        {service.mainImage ? (
                                            <img src={service.mainImage} alt={service.name} className="w-16 h-16 object-cover rounded" />
                                        ) : (
                                            <div className="w-16 h-16 rounded bg-gray-100 flex items-center justify-center text-gray-400">
                                                <FiImage />
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 font-bold text-gray-800">{service.name}</td>
                                    <td className="p-4 text-sm text-gray-500">{service.category}</td>
                                    <td className="p-4 text-sm text-gray-500">{service.displayOrder}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${service.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                            {service.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex space-x-2">
                                            <button onClick={() => openModal(service)} className="text-blue-500 hover:bg-blue-50 p-2 rounded"><FiEdit /></button>
                                            <button onClick={() => handleDelete(service._id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><FiTrash2 /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                            <h2 className="text-2xl font-bold text-primary">{editingId ? 'Edit Service' : 'Add Service'}</h2>
                            <button onClick={closeModal} className="text-gray-500 hover:text-gray-800 text-2xl"><FiX /></button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                                    <input type="text" {...register("name", { required: true })} className="w-full px-4 py-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                    <select {...register("category", { required: true })} className="w-full px-4 py-2 border rounded-md">
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Main Image *</label>
                                    <input type="hidden" {...register("mainImage")} />
                                    <div className="flex items-center space-x-4">
                                        {watchedMainImage && (
                                            <div className="relative w-20 h-20 rounded overflow-hidden shadow-sm border border-gray-200 group">
                                                <img src={watchedMainImage} className="w-full h-full object-cover" alt="Preview" />
                                                <button
                                                    type="button"
                                                    onClick={() => setValue('mainImage', '')}
                                                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <FiX size={12} />
                                                </button>
                                            </div>
                                        )}
                                        <label className="cursor-pointer bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 px-4 py-2 rounded-md flex items-center shadow-sm transition-colors">
                                            <FiUploadCloud className="mr-2" />
                                            {uploadingField === 'mainImage' ? 'Uploading...' : (watchedMainImage ? 'Replace Image' : 'Upload Image')}
                                            <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'mainImage')} accept="image/*" disabled={Boolean(uploadingField)} />
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Short Description *</label>
                                <textarea {...register("shortDescription", { required: true })} rows="2" className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Description *</label>
                                <textarea {...register("detailedDescription", { required: true })} rows="5" className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Features (One per line)</label>
                                    <textarea {...register("features")} rows="4" className="w-full px-4 py-2 border rounded-md"></textarea>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Benefits (One per line)</label>
                                    <textarea {...register("benefits")} rows="4" className="w-full px-4 py-2 border rounded-md"></textarea>
                                </div>
                            </div>

                            {/* Upload-only Service Photos & Videos */}
                            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-800">Work Photos & Videos ({watchedGallery.length})</label>
                                        <p className="text-xs text-gray-500">Upload photos or videos completed under this service</p>
                                    </div>
                                    <label className="cursor-pointer text-xs bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md flex items-center shadow-sm transition-colors">
                                        <FiUploadCloud className="mr-1.5" />
                                        {uploadingField === 'galleryImages' ? 'Uploading...' : 'Upload Photos / Videos'}
                                        <input type="file" multiple className="hidden" onChange={(e) => handleFileUpload(e, 'galleryImages')} accept="image/*,video/*" disabled={Boolean(uploadingField)} />
                                    </label>
                                </div>

                                {watchedGallery.length > 0 ? (
                                    <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-2">
                                        {watchedGallery.map((url, i) => (
                                            <div key={`${url}-${i}`} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 bg-white shrink-0 group">
                                                {isVideoUrl(url) ? (
                                                    <video src={url} className="w-full h-full object-cover" muted />
                                                ) : (
                                                    <img src={url} className="w-full h-full object-cover" alt="" />
                                                )}
                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                                                    {i > 0 && <button type="button" onClick={() => moveItem('galleryImages', i, -1)} className="text-white hover:text-accent"><FiArrowLeft size={14} /></button>}
                                                    <button type="button" onClick={() => removeItem('galleryImages', i)} className="text-white hover:text-red-400"><FiTrash2 size={14} /></button>
                                                    {i < watchedGallery.length - 1 && <button type="button" onClick={() => moveItem('galleryImages', i, 1)} className="text-white hover:text-accent"><FiArrowRight size={14} /></button>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-400 py-4 text-center">No media uploaded yet.</p>
                                )}
                            </div>

                            {/* SEO Metadata (Optional) */}
                            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50 space-y-4">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-800">SEO Settings (Optional)</h4>
                                    <p className="text-xs text-gray-500">Leave blank to auto-generate Tamil Nadu construction SEO from service details.</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">SEO Title</label>
                                        <input type="text" {...register("seoTitle")} placeholder="e.g. FRP Swimming Pool Construction in Tamil Nadu" className="w-full px-3 py-2 border rounded-md bg-white text-sm" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">SEO Keywords</label>
                                        <input type="text" {...register("seoKeywords")} placeholder="e.g. FRP pool Tamil Nadu, readymade pool" className="w-full px-3 py-2 border rounded-md bg-white text-sm" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">SEO Meta Description</label>
                                    <textarea {...register("seoDescription")} rows="2" placeholder="Brief search engine summary..." className="w-full px-3 py-2 border rounded-md bg-white text-sm"></textarea>
                                </div>
                            </div>

                            <div className="flex space-x-6 items-center">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                                    <input type="number" {...register("displayOrder")} className="w-32 px-4 py-2 border rounded-md" />
                                </div>
                                <label className="flex items-center space-x-2 mt-6">
                                    <input type="checkbox" {...register("isPublished")} className="rounded text-secondary" />
                                    <span>Published</span>
                                </label>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-gray-100">
                                <button type="button" onClick={closeModal} className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 mr-4">Cancel</button>
                                <button type="submit" disabled={isSubmitting || Boolean(uploadingField)} className="btn-primary px-8 py-2">
                                    {isSubmitting ? 'Saving...' : 'Save Service'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal
                isOpen={Boolean(deleteId)}
                title="Delete Service"
                message="Are you sure you want to delete this service? This action cannot be undone."
                confirmText="Delete Service"
                isProcessing={isDeleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteId(null)}
            />
        </div>
    );
};

export default ManageServices;
