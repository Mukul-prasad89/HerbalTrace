import React, { useRef, useState, useEffect } from 'react';
import { Camera, X, Check, MapPin, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { extractExifData, computeFileHash, generatePreviewHash } from '@/lib/utils/exif-parser';
import { addEvent, saveFile, addToOutbox } from '@/lib/db';
import { toast } from '@/components/ui/use-toast';
import syncManager from '@/lib/sync/sync-manager';

interface CameraCaptureProps {
  batchId: string;
  onCapture: (imageData: {
    id: string;
    previewUrl: string;
    location?: { lat: number; lon: number; heading?: number };
    timestamp: number;
    hash: string;
    previewHash: string;
  }) => void;
  autoStart?: boolean;
}

export function CameraCapture({ batchId, onCapture, autoStart }: CameraCaptureProps) {
  const [captureMode, setCaptureMode] = useState<'idle' | 'capturing' | 'preview'>('idle');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exifData, setExifData] = useState<any>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [previewHash, setPreviewHash] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOnline, setIsOnline] = useState(true);
  const autoStartedRef = useRef(false);

  const getBrowserLocation = async (): Promise<{ lat: number; lon: number } | undefined> => {
    if (!('geolocation' in navigator)) return undefined;
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          resolve({ lat: latitude, lon: longitude });
        },
        () => resolve(undefined),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    });
  };

  useEffect(() => {
    // Subscribe to online/offline status
    const unsubscribe = syncManager.addStatusListener((online) => {
      setIsOnline(online);
    });
    
    return () => {
      unsubscribe();
      // Stop camera if component unmounts while in capture mode
      if (captureMode === 'capturing') {
        stopCamera();
      }
    };
  }, [captureMode]);

  // Auto-start camera when requested by parent
  useEffect(() => {
    if (autoStart && !autoStartedRef.current && captureMode === 'idle') {
      autoStartedRef.current = true;
      startCamera();
    }
  }, [autoStart, captureMode]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCaptureMode('capturing');
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast({
        title: 'Camera Error',
        description: 'Could not access camera. Please check permissions.',
        variant: 'destructive',
      });
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCaptureMode('idle');
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to blob and create URL
        canvas.toBlob(async (blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setPreviewUrl(url);
            
            // Create a File object from the blob
            const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            
            // Extract EXIF data
            const exif = await extractExifData(file);
            setExifData(exif);
            
            // Compute file hash
            const hash = await computeFileHash(file);
            setFileHash(hash);
            const shortHash = generatePreviewHash(hash);
            setPreviewHash(shortHash);
            
            // Stop camera and show preview
            stopCamera();
            setCaptureMode('preview');
          }
        }, 'image/jpeg', 0.95);
      }
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      
      // Extract EXIF data
      const exif = await extractExifData(file);
      setExifData(exif);
      
      // Compute file hash
      const hash = await computeFileHash(file);
      setFileHash(hash);
      const shortHash = generatePreviewHash(hash);
      setPreviewHash(shortHash);
      
      setCaptureMode('preview');
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: 'Processing Error',
        description: 'Could not process the selected image.',
        variant: 'destructive',
      });
    }
  };

  const saveCapture = async () => {
    if (!previewUrl || !fileHash || !previewHash) return;
    
    try {
      // Create a unique ID for this capture
      const captureId = crypto.randomUUID();
      const timestamp = exifData?.timestamp?.getTime() || Date.now();
      const fallbackLocation = await getBrowserLocation();
      const location = exifData?.location || fallbackLocation;
      
      // Fetch the blob from the preview URL
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      
      // Save file to IndexedDB
      await saveFile({
        id: captureId,
        batchId,
        eventId: captureId,
        type: 'collection',
        name: `capture-${timestamp}.jpg`,
        data: blob,
        hash: fileHash,
        previewHash,
        timestamp
      });
      
      // Create collection event
      const event: Parameters<typeof addEvent>[0] = {
        id: captureId,
        batchId,
        type: 'collection',
        timestamp,
        data: {
          imageHash: fileHash,
          previewHash,
          deviceInfo: {
            make: exifData?.make,
            model: exifData?.model,
            software: exifData?.software
          }
        },
        hash: fileHash,
        actor: 'current-user', // In a real app, this would be the actual user ID
        location
      };
      
      // Save event to local DB
      await addEvent(event);
      
      // Add to outbox for syncing when online
      if (!isOnline) {
        await addToOutbox({
          id: crypto.randomUUID(),
          batchId,
          eventId: captureId,
          type: 'collection',
          data: event,
          attempts: 0,
          createdAt: Date.now()
        });
        
        toast({
          title: 'Saved Offline',
          description: 'Your collection has been saved locally and will sync when you reconnect.',
          variant: 'default',
        });
      } else {
        // In a real app, this would make an API call
        toast({
          title: 'Collection Saved',
          description: 'Your collection has been recorded successfully.',
          variant: 'success',
        });
      }
      
      // Notify parent component
      onCapture({
        id: captureId,
        previewUrl,
        location,
        timestamp,
        hash: fileHash,
        previewHash
      });
      
      // Reset state
      setPreviewUrl(null);
      setExifData(null);
      setFileHash(null);
      setPreviewHash(null);
      setCaptureMode('idle');
      
    } catch (error) {
      console.error('Error saving capture:', error);
      toast({
        title: 'Save Error',
        description: 'Could not save the capture. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const cancelCapture = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setExifData(null);
    setFileHash(null);
    setPreviewHash(null);
    setCaptureMode('idle');
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0 relative">
        {captureMode === 'idle' && (
          <div className="flex flex-col items-center justify-center p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 w-full">
              <Button 
                onClick={startCamera} 
                className="flex items-center justify-center gap-2"
                size="lg"
              >
                <Camera className="h-5 w-5" />
                Take Photo
              </Button>
              <Button 
                onClick={triggerFileInput} 
                variant="outline" 
                className="flex items-center justify-center gap-2"
                size="lg"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                Upload Photo
              </Button>
            </div>
          </div>
        )}

        {captureMode === 'capturing' && (
          <div className="relative">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="w-full h-auto"
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
              <Button 
                onClick={capturePhoto} 
                size="lg" 
                className="rounded-full h-16 w-16 flex items-center justify-center"
              >
                <Camera className="h-8 w-8" />
              </Button>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70"
              onClick={stopCamera}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        )}

        {captureMode === 'preview' && previewUrl && (
          <div className="relative">
            <img 
              src={previewUrl} 
              alt="Captured" 
              className="w-full h-auto"
            />
            
            {exifData?.location && (
              <div className="absolute top-2 left-2 bg-black/50 text-white p-2 rounded-md flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                <span className="text-xs">
                  {exifData.location.lat.toFixed(6)}, {exifData.location.lon.toFixed(6)}
                </span>
              </div>
            )}
            
            {fileHash && (
              <div className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-md flex items-center gap-1">
                <Info className="h-4 w-4" />
                <span className="text-xs">
                  Hash: {previewHash}
                </span>
              </div>
            )}
            
            <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
              <Button 
                variant="destructive" 
                size="lg" 
                className="rounded-full h-12 w-12 flex items-center justify-center"
                onClick={cancelCapture}
              >
                <X className="h-6 w-6" />
              </Button>
              <Button 
                variant="default" 
                size="lg" 
                className="rounded-full h-12 w-12 flex items-center justify-center bg-green-600 hover:bg-green-700"
                onClick={saveCapture}
              >
                <Check className="h-6 w-6" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}