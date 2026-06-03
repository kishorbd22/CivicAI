import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Upload, MapPin, Send, Loader2, Zap, Car, Droplets, Trash2, TreePine, HelpCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateIssueSummary } from '../lib/gemini';
import { incrementUserPoints, USER_REPORT_POINTS } from '../lib/user';
import { db, storage } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const issueTypes = [
  { id: 'Street Light', icon: Zap, label: 'Street Light' },
  { id: 'Road/Pothole', icon: Car, label: 'Road/Pothole' },
  { id: 'Water Supply', icon: Droplets, label: 'Water Supply' },
  { id: 'Garbage', icon: Trash2, label: 'Garbage' },
  { id: 'Parks/Trees', icon: TreePine, label: 'Parks/Trees' },
  { id: 'Other', icon: HelpCircle, label: 'Other' }
];

export default function Report() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  
  // Form State
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  
  // UI State
  const [locating, setLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const getLocation = () => {
    setLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLocating(false);
          toast.success('Location detected successfully');
        },
        (error) => {
          console.error(error);
          setLocating(false);
          toast.error('Failed to get location. Please allow permissions.');
        }
      );
    } else {
      setLocating(false);
      toast.error('Geolocation not supported by your browser');
    }
  };

  const clearForm = () => {
    setCategory('');
    setDescription('');
    setImage(null);
    setImagePreview(null);
    setLatitude(null);
    setLongitude(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!category) {
      toast.error('Please select an issue type (Step 1)');
      return;
    }
    if (!description.trim()) {
      toast.error('Please add details about the issue (Step 2)');
      return;
    }
    if (latitude === null || longitude === null) {
      toast.error('Please detect your location (Step 4)');
      return;
    }

    // Prevent duplicate submissions
    if (isSubmitting) return;
    
    setSubmissionError(null);
    setIsSubmitting(true);
    const loadingToast = toast.loading('Starting submission...');

    // Helper function to add a timeout to any Promise
    async function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
      let timeoutId: NodeJS.Timeout;
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error(timeoutMessage)), ms);
      });
      return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
    }

    try {
      // 1. Upload Image to Firebase Storage (if provided)
      let imageUrl = 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80'; // Default fallback
      if (image) {
        console.log('upload started');
        toast.loading('Uploading photo...', { id: loadingToast });
        const imageRef = ref(storage, `complaints/${Date.now()}_${image.name}`);
        
        // Timeout protection for upload (15 seconds)
        const snapshot = await withTimeout(
          uploadBytes(imageRef, image),
          15000,
          'Image upload timed out. Please try again or skip photo.'
        );
        imageUrl = await getDownloadURL(snapshot.ref);
        console.log('upload completed');
      }

      // 2. Generate AI Summary (using the Gemini utility)
      toast.loading('Analyzing issue...', { id: loadingToast });
      const aiGeneratedSummary = await generateIssueSummary(description);

      // 3. Save to Firestore `complaints` collection
      console.log('firestore save started');
      toast.loading('Saving to database...', { id: loadingToast });
      const complaintData = {
        title: `${category} Issue Reported`,
        description,
        aiSummary: aiGeneratedSummary,
        category,
        severity: 'Medium', // Default or AI generated
        status: 'Pending',
        imageUrl,
        latitude,
        longitude,
        createdBy: user?.uid || 'anonymous',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        votes: 0,
        commentsCount: 0,
        timeline: [
          {
            status: 'Reported',
            time: Date.now() // Local timestamp for immediate render
          }
        ]
      };

      // Timeout protection for Firestore save (10 seconds)
      const docRef = await withTimeout(
        addDoc(collection(db, 'complaints'), complaintData),
        10000,
        'Database save timed out. Please check your connection and Firebase rules.'
      );
      
      console.log('firestore save completed', docRef.id);

      // 4. Reward the reporter
      if (user?.uid) {
        const updatedPoints = await incrementUserPoints(user.uid, USER_REPORT_POINTS);
        if (updatedPoints !== null) {
          setUser({ ...user, points: updatedPoints });
          toast.success(`You earned ${USER_REPORT_POINTS} points for reporting!`, { id: loadingToast });
        }
      }

      clearForm();
      toast.success('Issue reported successfully!', { id: loadingToast });
      console.log('navigation started');
      navigate('/feed');

    } catch (error: any) {
      console.error('Error submitting complaint:', error);
      const message = error?.message || 'Failed to submit report. Please try again.';
      setSubmissionError(message);
      toast.error(message, { id: loadingToast });
    } finally {
      // Ensure loading state resets correctly
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 w-full">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight mb-3">Quick Report</h1>
        <p className="text-muted-foreground text-lg">Follow the steps below to report a civic issue instantly.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Select Issue Type */}
        <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden transition-all">
          <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
          <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
            <span className="flex items-center justify-center bg-primary text-primary-foreground w-8 h-8 rounded-full text-sm font-bold">1</span>
            Select Issue Type
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {issueTypes.map((type) => {
              const isSelected = category === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setCategory(type.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                    isSelected 
                      ? 'border-primary bg-primary/10 text-primary scale-[1.02] shadow-md' 
                      : 'border-border bg-background hover:border-primary/50 hover:bg-muted'
                  }`}
                >
                  <type.icon className={`h-8 w-8 mb-3 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                  <span className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                    {type.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Add Details */}
        <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-blue-500" />
          <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
            <span className="flex items-center justify-center bg-blue-500 text-white w-8 h-8 rounded-full text-sm font-bold">2</span>
            Add Details
          </h2>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue briefly. (e.g., Streetlight pole #142 is blinking rapidly)"
            rows={4}
            className="w-full px-5 py-4 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none text-base"
          />
        </div>

        {/* Step 3: Upload Photo */}
        <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-purple-500" />
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <span className="flex items-center justify-center bg-purple-500 text-white w-8 h-8 rounded-full text-sm font-bold">3</span>
              Upload Photo
            </h2>
            <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">Optional</span>
          </div>
          
          <div 
            className={`border-2 border-dashed rounded-2xl overflow-hidden transition-colors ${imagePreview ? 'border-purple-500/50' : 'border-border hover:border-purple-500/50'}`}
          >
            {imagePreview ? (
              <div className="relative group">
                <img src={imagePreview} alt="Preview" className="w-full h-56 object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm">
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-6 py-3 bg-white text-black rounded-xl font-bold shadow-xl hover:scale-105 transition-transform"
                  >
                    Change Photo
                  </button>
                </div>
              </div>
            ) : (
              <div 
                className="h-40 flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="h-14 w-14 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="h-7 w-7" />
                </div>
                <p className="font-bold text-foreground">Click to upload photo</p>
                <p className="text-sm text-muted-foreground mt-1">Provide visual evidence (JPG, PNG)</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef}
              className="hidden" 
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>
        </div>

        {/* Step 4: Detect Location */}
        <div className="bg-card border rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500" />
          <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
            <span className="flex items-center justify-center bg-emerald-500 text-white w-8 h-8 rounded-full text-sm font-bold">4</span>
            Location
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={getLocation}
              disabled={locating || (latitude !== null)}
              className={`flex-1 w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                latitude !== null
                  ? 'bg-emerald-500/10 text-emerald-600 border-2 border-emerald-500/20 cursor-default'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
              }`}
            >
              {locating ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : latitude !== null ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <MapPin className="h-5 w-5" />
              )}
              {latitude !== null ? 'Location Captured' : 'Detect My Location'}
            </button>
            
            {latitude && longitude && (
              <div className="flex-1 w-full text-center sm:text-left px-4">
                <p className="text-sm font-medium text-emerald-600">Coordinates:</p>
                <p className="text-xs text-muted-foreground font-mono">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Step 5: Submit */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-foreground text-background py-5 rounded-3xl font-extrabold text-xl flex items-center justify-center gap-3 hover:bg-foreground/90 transition-all shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-6 w-6 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Send className="h-6 w-6" />
                Submit Report
              </>
            )}
          </button>

          {submissionError && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {submissionError}
            </div>
          )}
        </div>

      </form>
    </div>
  );
}
