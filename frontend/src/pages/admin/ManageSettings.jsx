import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useForm, useFieldArray } from 'react-hook-form';
import { FiUploadCloud, FiTrash2, FiPlus, FiArrowUp, FiArrowDown, FiX } from 'react-icons/fi';
import api from '../../utils/api';

const DEFAULT_SPACES = [
    { name: 'Homes & Villas', description: 'Bespoke backyard pools and private plunge pools crafted for modern residences.' },
    { name: 'Farmhouses', description: 'Expansive leisure pools and natural waterfall setups for weekend retreats.' },
    { name: 'Resorts', description: 'Statement infinity pools, rain dance zones, and signature water features.' },
    { name: 'Hotels', description: 'Architectural pool decks and cascading fountains built for hospitality.' },
    { name: 'Schools & Institutions', description: 'Safe, durable, regulation-ready civil and FRP training pools.' },
    { name: 'Commercial Spaces', description: 'Striking entrance fountains and recreational water installations.' }
];

const ManageSettings = () => {
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState(null);

    const { register, control, handleSubmit, reset, setValue, getValues, watch } = useForm({
        defaultValues: {
            heroImage: '',
            aboutImage: '',
            whyChooseUsImages: [],
            spacesWeTransform: DEFAULT_SPACES,
        }
    });

    const { fields: spaceFields, append, remove, move } = useFieldArray({
        control,
        name: 'spacesWeTransform'
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data } = await api.get('/settings');
                reset({
                    ...data,
                    heroImage: data?.heroImage || '',
                    aboutImage: data?.aboutImage || '',
                    whyChooseUsImages: Array.isArray(data?.whyChooseUsImages) ? data.whyChooseUsImages : [],
                    spacesWeTransform: Array.isArray(data?.spacesWeTransform) && data.spacesWeTransform.length > 0
                        ? data.spacesWeTransform
                        : DEFAULT_SPACES,
                });
            } catch (error) {
                toast.error('Failed to fetch settings');
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, [reset]);

    const handleImageUpload = async (e, field) => {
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

            if (field === 'whyChooseUsImages') {
                const existing = getValues('whyChooseUsImages') || [];
                setValue('whyChooseUsImages', [...existing, ...uploadedUrls].slice(0, 2), { shouldDirty: true });
            } else {
                setValue(field, uploadedUrls[0], { shouldDirty: true });
            }
            toast.success('Image uploaded successfully');
        } catch (error) {
            toast.error('Failed to upload image');
        } finally {
            setUploadingField(null);
            e.target.value = '';
        }
    };

    const removeWhyChooseUsImage = (idx) => {
        const arr = [...(getValues('whyChooseUsImages') || [])];
        arr.splice(idx, 1);
        setValue('whyChooseUsImages', arr, { shouldDirty: true });
    };

    const onSubmit = async (data) => {
        setIsSaving(true);
        const sanitizedSpaces = (data.spacesWeTransform || [])
            .map((s) => ({
                name: (s.name || '').trim(),
                description: (s.description || '').trim(),
            }))
            .filter((s) => s.name.length > 0);

        const payload = {
            ...data,
            whyChooseUsImages: Array.isArray(data.whyChooseUsImages) ? data.whyChooseUsImages.filter(Boolean) : [],
            spacesWeTransform: sanitizedSpaces,
        };

        try {
            await api.put('/settings', payload);
            toast.success('Settings updated successfully');
        } catch (error) {
            toast.error('Failed to update settings');
        } finally {
            setIsSaving(false);
        }
    };

    const heroImage = watch('heroImage');
    const aboutImage = watch('aboutImage');
    const whyChooseUsImages = watch('whyChooseUsImages') || [];

    if (loading) {
        return <div className="flex justify-center py-10"><div className="w-10 h-10 border-4 border-t-secondary rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="max-w-4xl">
            <h1 className="text-3xl font-bold text-primary mb-8">Site Settings</h1>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">

                    {/* General Info */}
                    <div>
                        <h3 className="text-xl font-bold text-primary mb-4 border-b pb-2">General Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                                <input type="text" {...register("businessName")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Owner / Proprietor Name</label>
                                <input type="text" {...register("ownerName")} placeholder="K. Subburaj" className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
                                <input type="text" {...register("gstin")} placeholder="33MRKPS6526G1Z8" className="w-full px-4 py-2 border rounded-md uppercase" />
                            </div>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h3 className="text-xl font-bold text-primary mb-4 border-b pb-2">Contact Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                <input type="text" {...register("phone")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number (incl country code)</label>
                                <input type="text" {...register("whatsapp")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input type="email" {...register("email")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Service Areas</label>
                                <input type="text" {...register("serviceAreas")} placeholder="All over Tamil Nadu" className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea rows="2" {...register("address")} className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Google Maps Embed URL</label>
                                <input type="text" {...register("googleMapsUrl")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                        </div>
                    </div>

                    {/* Social Media */}
                    <div>
                        <h3 className="text-xl font-bold text-primary mb-4 border-b pb-2">Social Media Links</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
                                <input type="text" {...register("instagramUrl")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
                                <input type="text" {...register("facebookUrl")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube URL</label>
                                <input type="text" {...register("youtubeUrl")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                        </div>
                    </div>

                    {/* Home Page Images (Upload Only) */}
                    <div>
                        <h3 className="text-xl font-bold text-primary mb-2 border-b pb-2">Home Page Section Images</h3>
                        <p className="text-sm text-gray-500 mb-5">Upload images directly for the Hero, About, and Why Choose Us sections.</p>

                        <input type="hidden" {...register("heroImage")} />
                        <input type="hidden" {...register("aboutImage")} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {/* Hero Image */}
                            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                                <label className="block text-sm font-bold text-gray-800 mb-2">Hero Banner Image</label>
                                <div className="flex items-center gap-4">
                                    {heroImage && (
                                        <div className="relative w-24 h-16 rounded-lg overflow-hidden border border-gray-200 group shrink-0">
                                            <img src={heroImage} alt="Hero" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setValue('heroImage', '')}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    )}
                                    <label className="cursor-pointer bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md text-xs font-medium flex items-center shadow-sm">
                                        <FiUploadCloud className="mr-1.5" />
                                        {uploadingField === 'heroImage' ? 'Uploading...' : (heroImage ? 'Replace Image' : 'Upload Hero Image')}
                                        <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'heroImage')} accept="image/*" disabled={Boolean(uploadingField)} />
                                    </label>
                                </div>
                            </div>

                            {/* About Image */}
                            <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                                <label className="block text-sm font-bold text-gray-800 mb-2">About Section Image</label>
                                <div className="flex items-center gap-4">
                                    {aboutImage && (
                                        <div className="relative w-24 h-16 rounded-lg overflow-hidden border border-gray-200 group shrink-0">
                                            <img src={aboutImage} alt="About" className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setValue('aboutImage', '')}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <FiX size={12} />
                                            </button>
                                        </div>
                                    )}
                                    <label className="cursor-pointer bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md text-xs font-medium flex items-center shadow-sm">
                                        <FiUploadCloud className="mr-1.5" />
                                        {uploadingField === 'aboutImage' ? 'Uploading...' : (aboutImage ? 'Replace Image' : 'Upload About Image')}
                                        <input type="file" className="hidden" onChange={(e) => handleImageUpload(e, 'aboutImage')} accept="image/*" disabled={Boolean(uploadingField)} />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Why Choose Us Images */}
                        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                            <div className="flex justify-between items-center mb-3">
                                <div>
                                    <label className="block text-sm font-bold text-gray-800">Why Choose Us Images ({whyChooseUsImages.length}/2)</label>
                                    <p className="text-xs text-gray-500">Upload up to 2 showcase images for the Why Choose Us section</p>
                                </div>
                                {whyChooseUsImages.length < 2 && (
                                    <label className="cursor-pointer bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-2 rounded-md text-xs font-medium flex items-center shadow-sm">
                                        <FiUploadCloud className="mr-1.5" />
                                        {uploadingField === 'whyChooseUsImages' ? 'Uploading...' : 'Upload Image'}
                                        <input type="file" multiple className="hidden" onChange={(e) => handleImageUpload(e, 'whyChooseUsImages')} accept="image/*" disabled={Boolean(uploadingField)} />
                                    </label>
                                )}
                            </div>
                            {whyChooseUsImages.length > 0 ? (
                                <div className="flex gap-3">
                                    {whyChooseUsImages.map((url, idx) => (
                                        <div key={`${url}-${idx}`} className="relative w-28 h-20 rounded-lg overflow-hidden border border-gray-200 group">
                                            <img src={url} alt={`Showcase ${idx + 1}`} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => removeWhyChooseUsImage(idx)}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <FiTrash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400">No images uploaded yet (falls back to admin-uploaded project images).</p>
                            )}
                        </div>
                    </div>

                    {/* Spaces We Transform Manager */}
                    <div>
                        <div className="flex justify-between items-center border-b pb-2 mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-primary">Spaces We Transform</h3>
                                <p className="text-sm text-gray-500">Manage the spaces displayed on the home page (no images needed).</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => append({ name: '', description: '' })}
                                className="inline-flex items-center text-sm bg-secondary text-white px-3.5 py-2 rounded-md hover:bg-primary transition-colors"
                            >
                                <FiPlus className="mr-1.5" /> Add Space
                            </button>
                        </div>

                        <div className="space-y-3">
                            {spaceFields.map((field, index) => (
                                <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start bg-gray-50 p-4 rounded-xl border border-gray-200">
                                    <div className="md:col-span-4">
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Space Title *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Homes & Villas"
                                            {...register(`spacesWeTransform.${index}.name`, { required: true })}
                                            className="w-full px-3 py-2 border rounded-md bg-white text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-6">
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Short Description</label>
                                        <input
                                            type="text"
                                            placeholder="Brief 1-line description"
                                            {...register(`spacesWeTransform.${index}.description`)}
                                            className="w-full px-3 py-2 border rounded-md bg-white text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-2 flex items-center justify-end gap-1.5 md:mt-6">
                                        <button
                                            type="button"
                                            onClick={() => index > 0 && move(index, index - 1)}
                                            disabled={index === 0}
                                            className="p-2 text-gray-500 hover:text-primary disabled:opacity-30"
                                            title="Move up"
                                        >
                                            <FiArrowUp size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => index < spaceFields.length - 1 && move(index, index + 1)}
                                            disabled={index === spaceFields.length - 1}
                                            className="p-2 text-gray-500 hover:text-primary disabled:opacity-30"
                                            title="Move down"
                                        >
                                            <FiArrowDown size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(index)}
                                            className="p-2 text-red-500 hover:bg-red-50 rounded"
                                            title="Remove space"
                                        >
                                            <FiTrash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {spaceFields.length === 0 && (
                                <p className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                    No spaces added. Click "Add Space" to create one.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Content Overrides */}
                    <div>
                        <h3 className="text-xl font-bold text-primary mb-4 border-b pb-2">Content Customization</h3>
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hero Heading</label>
                                <input type="text" {...register("heroHeading")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hero Subheading</label>
                                <input type="text" {...register("heroSubheading")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Hero CTA Text</label>
                                <input type="text" {...register("ctaText")} className="w-full px-4 py-2 border rounded-md" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">About Section Content</label>
                                <textarea rows="4" {...register("aboutContent")} className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Footer Content</label>
                                <textarea rows="2" {...register("footerContent")} className="w-full px-4 py-2 border rounded-md"></textarea>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button
                            type="submit"
                            disabled={isSaving || Boolean(uploadingField)}
                            className="btn-primary py-3 px-8 flex items-center"
                        >
                            {isSaving ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ManageSettings;
