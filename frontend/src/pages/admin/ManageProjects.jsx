import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { FiEdit, FiTrash2, FiPlus, FiX, FiUploadCloud, FiArrowLeft, FiArrowRight, FiImage, FiVideo } from 'react-icons/fi';
import api from '../../utils/api';
import { isVideoUrl } from '../../utils/media';

const ManageProjects = () => {
    const [projects, setProjects] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadingField, setUploadingField] = useState(null);

    const { register, handleSubmit, reset, setValue, getValues, watch } = useForm({
        defaultValues: {
            galleryImages: [],
            projectVideos: [],
            relatedServices: [],
        }
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [projectsRes, servicesRes] = await Promise.all([
                api.get('/projects?category=All'),
                api.get('/services')
            ]);
            setProjects(projectsRes.data);
            setServices(servicesRes.data);
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const openModal = (project = null) => {
        if (project) {
            setEditingId(project._id);
            reset({
                name: project.name || '',
                slug: project.slug || '',
                category: project.category || 'Civil Pool',
                location: project.location || '',
                description: project.description || '',
                scopeOfWork: Array.isArray(project.scopeOfWork) ? project.scopeOfWork.join('\n') : '',
                mainImage: project.mainImage || '',
                galleryImages: Array.isArray(project.galleryImages) ? project.galleryImages : [],
                projectVideos: Array.isArray(project.projectVideos) ? project.projectVideos : [],
                relatedServices: Array.isArray(project.relatedServices)
                    ? project.relatedServices.map(s => s._id || s)
                    : [],
                isFeatured: Boolean(project.isFeatured),
                isPublished: project.isPublished !== false,
            });
        } else {
            setEditingId(null);
            reset({
                name: '',
                slug: '',
                category: 'Civil Pool',
                location: '',
                description: '',
                scopeOfWork: '',
                mainImage: '',
                galleryImages: [],
                projectVideos: [],
                isFeatured: false,
                isPublished: true,
                relatedServices: []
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
            toast.error('Please upload a Main Image for the project');
            return;
        }
        setIsSubmitting(true);

        const formattedData = {
            ...data,
            slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
            scopeOfWork: data.scopeOfWork ? data.scopeOfWork.split('\n').filter(Boolean) : [],
            galleryImages: Array.isArray(data.galleryImages) ? data.galleryImages.filter(Boolean) : [],
            projectVideos: Array.isArray(data.projectVideos) ? data.projectVideos.filter(Boolean) : [],
        };

        try {
            if (editingId) {
                await api.put(`/projects/${editingId}`, formattedData);
                toast.success('Project updated successfully');
            } else {
                await api.post('/projects', formattedData);
                toast.success('Project created successfully');
            }
            closeModal();
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await api.delete(`/projects/${id}`);
                toast.success('Project deleted');
                fetchData();
            } catch (error) {
                toast.error('Failed to delete project');
            }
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
    const watchedVideos = watch('projectVideos') || [];
    const watchedGallery = watch('galleryImages') || [];

    if (loading) return <div className="flex justify-center py-10"><div className="w-10 h-10 border-4 border-t-secondary rounded-full animate-spin"></div></div>;

    const categories = ['Civil Pool', 'FRP Pool', 'Fountain', 'Waterfall', 'Rain Dance', 'Other'];

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-primary">Manage Projects</h1>
                <button onClick={() => openModal()} className="btn-primary flex items-center px-4 py-2">
                    <FiPlus className="mr-2" /> Add Project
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
                                <th className="p-4 font-semibold text-gray-600">Media</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {projects.map((project) => {
                                const imgCount = (project.mainImage ? 1 : 0) + (project.galleryImages?.length || 0);
                                const vidCount = project.projectVideos?.length || 0;
                                return (
                                    <tr key={project._id} className="hover:bg-gray-50">
                                        <td className="p-4">
                                            {project.mainImage ? (
                                                <img src={project.mainImage} alt={project.name} className="w-16 h-16 object-cover rounded" />
                                            ) : (
                                                <div className="w-16 h-16 rounded bg-gray-100 flex items-center justify-center text-gray-400">
                                                    <FiImage />
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="font-bold text-gray-800">{project.name}</div>
                                            <div className="text-xs text-gray-500">{project.location}</div>
                                        </td>
                                        <td className="p-4 text-sm text-gray-500">{project.category}</td>
                                        <td className="p-4 text-xs text-gray-600">
                                            <span className="inline-flex items-center mr-3"><FiImage className="mr-1 text-secondary" /> {imgCount}</span>
                                            <span className="inline-flex items-center"><FiVideo className="mr-1 text-secondary" /> {vidCount}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${project.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                                {project.isPublished ? 'Published' : 'Draft'}
                                            </span>
                                            {project.isFeatured && (
                                                <span className="ml-2 px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700">Featured</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <button onClick={() => openModal(project)} className="text-blue-500 hover:bg-blue-50 p-2 rounded"><FiEdit /></button>
                                                <button onClick={() => handleDelete(project._id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><FiTrash2 /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                            <h2 className="text-2xl font-bold text-primary">{editingId ? 'Edit Project' : 'Add Project'}</h2>
                            <button onClick={closeModal} className="text-gray-500 hover:text-gray-800 text-2xl"><FiX /></button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
                                    <input type="text" {...register("name", { required: true })} className="w-full px-4 py-2 border rounded-md" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                                    <select {...register("category", { required: true })} className="w-full px-4 py-2 border rounded-md">
                                        {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                                    <input type="text" {...register("location", { required: true })} className="w-full px-4 py-2 border rounded-md" />
                                </div>
                            </div>

                            {/* Main Image (Upload Only) */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Main Cover Image *</label>
                                <input type="hidden" {...register("mainImage")} />
                                <div className="flex items-center space-x-4">
                                    {watchedMainImage && (
                                        <div className="relative w-24 h-24 rounded-lg overflow-hidden shadow-sm border border-gray-200 group">
                                            {isVideoUrl(watchedMainImage) ? (
                                                <video src={watchedMainImage} className="w-full h-full object-cover" muted />
                                            ) : (
                                                <img src={watchedMainImage} className="w-full h-full object-cover" alt="Preview" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setValue('mainImage', '')}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    )}
                                    <label className="cursor-pointer bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 px-4 py-2.5 rounded-md flex items-center shadow-sm transition-colors shrink-0">
                                        <FiUploadCloud className="mr-2" />
                                        {uploadingField === 'mainImage' ? 'Uploading...' : (watchedMainImage ? 'Replace Cover Image' : 'Upload Cover Image')}
                                        <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'mainImage')} accept="image/*" disabled={Boolean(uploadingField)} />
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                                <textarea {...register("description", { required: true })} rows="4" className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Scope of Work (One per line)</label>
                                <textarea {...register("scopeOfWork")} rows="3" className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>

                            {/* Upload-only Project Photos & Videos */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Project Photos */}
                                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                                    <div className="flex justify-between items-center mb-3">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-800">Project Photos ({watchedGallery.length})</label>
                                            <p className="text-xs text-gray-500">Upload photos to showcase under this project</p>
                                        </div>
                                        <label className="cursor-pointer text-xs bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md flex items-center shadow-sm transition-colors">
                                            <FiUploadCloud className="mr-1.5" />
                                            {uploadingField === 'galleryImages' ? 'Uploading...' : 'Upload Photos'}
                                            <input type="file" multiple className="hidden" onChange={(e) => handleFileUpload(e, 'galleryImages')} accept="image/*,video/*" disabled={Boolean(uploadingField)} />
                                        </label>
                                    </div>

                                    {watchedGallery.length > 0 ? (
                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                            {watchedGallery.map((url, i) => (
                                                <div key={`${url}-${i}`} className="relative h-20 rounded-lg overflow-hidden border border-gray-200 bg-white group">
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
                                        <p className="text-xs text-gray-400 py-4 text-center">No photos uploaded yet.</p>
                                    )}
                                </div>

                                {/* Project Videos */}
                                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                                    <div className="flex justify-between items-center mb-3">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-800">Project Videos ({watchedVideos.length})</label>
                                            <p className="text-xs text-gray-500">Upload walkthrough or site videos</p>
                                        </div>
                                        <label className="cursor-pointer text-xs bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md flex items-center shadow-sm transition-colors">
                                            <FiUploadCloud className="mr-1.5" />
                                            {uploadingField === 'projectVideos' ? 'Uploading...' : 'Upload Videos'}
                                            <input type="file" multiple className="hidden" onChange={(e) => handleFileUpload(e, 'projectVideos')} accept="video/*" disabled={Boolean(uploadingField)} />
                                        </label>
                                    </div>

                                    {watchedVideos.length > 0 ? (
                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                            {watchedVideos.map((url, i) => (
                                                <div key={`${url}-${i}`} className="relative h-20 rounded-lg overflow-hidden border border-gray-200 bg-black group">
                                                    <video src={url} className="w-full h-full object-cover" muted />
                                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                                                        {i > 0 && <button type="button" onClick={() => moveItem('projectVideos', i, -1)} className="text-white hover:text-accent"><FiArrowLeft size={14} /></button>}
                                                        <button type="button" onClick={() => removeItem('projectVideos', i)} className="text-white hover:text-red-400"><FiTrash2 size={14} /></button>
                                                        {i < watchedVideos.length - 1 && <button type="button" onClick={() => moveItem('projectVideos', i, 1)} className="text-white hover:text-accent"><FiArrowRight size={14} /></button>}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-gray-400 py-4 text-center">No videos uploaded yet.</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Related Services (Ctrl+Click to select multiple)</label>
                                <select multiple {...register("relatedServices")} className="w-full px-4 py-2 border rounded-md h-32">
                                    {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                            </div>

                            <div className="flex space-x-6">
                                <label className="flex items-center space-x-2">
                                    <input type="checkbox" {...register("isPublished")} className="rounded text-secondary" />
                                    <span>Published</span>
                                </label>
                                <label className="flex items-center space-x-2">
                                    <input type="checkbox" {...register("isFeatured")} className="rounded text-secondary" />
                                    <span>Featured Project</span>
                                </label>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-gray-100">
                                <button type="button" onClick={closeModal} className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 mr-4">Cancel</button>
                                <button type="submit" disabled={isSubmitting || Boolean(uploadingField)} className="btn-primary px-8 py-2">
                                    {isSubmitting ? 'Saving...' : 'Save Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageProjects;
