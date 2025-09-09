import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { uploadImageToSupabase, deleteImageFromSupabase, createImageResizedVersion } from '@/lib/imageUpload';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
  className?: string;
}

export const ImageUpload = ({ images, onImagesChange, maxImages = 5, className }: ImageUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    if (files.length === 0) return;
    
    // Check if adding these files would exceed the maximum
    if (images.length + files.length > maxImages) {
      toast({
        title: "Too many images",
        description: `You can only upload a maximum of ${maxImages} images.`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    const newImages: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileId = `${Date.now()}-${i}`;
        
        setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
        
        // Resize image if needed
        const resizedFile = await createImageResizedVersion(file, 1200);
        
        setUploadProgress(prev => ({ ...prev, [fileId]: 30 }));
        
        // Upload to Supabase
        const result = await uploadImageToSupabase(resizedFile);
        
        setUploadProgress(prev => ({ ...prev, [fileId]: 70 }));
        
        if (result.success && result.url) {
          newImages.push(result.url);
          setUploadProgress(prev => ({ ...prev, [fileId]: 100 }));
        } else {
          toast({
            title: "Upload failed",
            description: result.error || `Failed to upload ${file.name}`,
            variant: "destructive",
          });
        }
        
        // Clean up progress
        setTimeout(() => {
          setUploadProgress(prev => {
            const updated = { ...prev };
            delete updated[fileId];
            return updated;
          });
        }, 1000);
      }

      if (newImages.length > 0) {
        onImagesChange([...images, ...newImages]);
        toast({
          title: "Images uploaded successfully",
          description: `${newImages.length} image(s) have been uploaded.`,
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload error",
        description: "There was an error uploading your images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = async (imageUrl: string, index: number) => {
    try {
      // Remove from Supabase if it's a Supabase URL
      if (imageUrl.includes('supabase')) {
        await deleteImageFromSupabase(imageUrl);
      }
      
      // Remove from local state
      const updatedImages = images.filter((_, i) => i !== index);
      onImagesChange(updatedImages);
      
      toast({
        title: "Image removed",
        description: "Image has been successfully removed.",
      });
    } catch (error) {
      console.error('Error removing image:', error);
      toast({
        title: "Error",
        description: "Failed to remove image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const isProgressActive = Object.keys(uploadProgress).length > 0;

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="space-y-2">
        <Label>Room Images ({images.length}/{maxImages})</Label>
        
        {/* Upload button */}
        <div className="flex items-center space-x-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openFileDialog}
            disabled={isUploading || images.length >= maxImages}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Images
              </>
            )}
          </Button>
          
          <span className="text-xs text-muted-foreground">
            {images.length >= maxImages 
              ? `Maximum ${maxImages} images reached` 
              : `Add up to ${maxImages - images.length} more images`
            }
          </span>
        </div>

        {/* Progress indicators */}
        {isProgressActive && (
          <div className="space-y-1">
            {Object.entries(uploadProgress).map(([fileId, progress]) => (
              <div key={fileId} className="flex items-center space-x-2">
                <div className="flex-1 bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{progress}%</span>
              </div>
            ))}
          </div>
        )}

        {/* Hidden file input */}
        <Input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Image preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((imageUrl, index) => (
            <div key={index} className="relative group">
              <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                <img
                  src={imageUrl}
                  alt={`Room image ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                />
              </div>
              
              {/* Remove button */}
              <Button
                type="button"
                size="icon"
                variant="destructive"
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemoveImage(imageUrl, index)}
              >
                <X className="h-3 w-3" />
              </Button>
              
              {/* Image indicator */}
              <Badge variant="secondary" className="absolute bottom-2 left-2 text-xs">
                {index + 1}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {images.length === 0 && (
        <div 
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
          onClick={openFileDialog}
        >
          <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-1">No images uploaded yet</p>
          <p className="text-xs text-muted-foreground">Click to upload room images</p>
        </div>
      )}
    </div>
  );
};
