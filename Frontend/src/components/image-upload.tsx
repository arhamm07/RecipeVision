'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UploadCloud, FileImage, X, RotateCw, Crop, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue
} from '@/components/ui/select';

type ModelType = 'retrieval' | 'generation';

type ImageUploadProps = {
  onGenerate: (imageDataUri: string, k: number, alpha: number, modelType: ModelType) => void;
  isLoading: boolean;
};

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  size: number;
  name: string;
}

export function ImageUpload({ onGenerate, isLoading }: ImageUploadProps) {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [k, setK] = useState(5);
  const [alpha, setAlpha] = useState(0.5);
  const [modelType, setModelType] = useState<ModelType>('retrieval');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const validateFile = (file: File): string | null => {
    const maxSize = 4 * 1024 * 1024; // 4MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    
    if (!allowedTypes.includes(file.type)) {
      return 'File type not supported. Please upload PNG, JPG, or WEBP files.';
    }
    
    if (file.size > maxSize) {
      return 'File size too large. Please upload an image smaller than 4MB.';
    }
    
    return null;
  };

  const processFile = useCallback((file: File): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
      const error = validateFile(file);
      if (error) {
        reject(new Error(error));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const imageFile: ImageFile = {
          id: `${Date.now()}-${Math.random()}`,
          file,
          preview: reader.result as string,
          size: file.size,
          name: file.name,
        };
        resolve(imageFile);
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }, []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setErrors([]);
    setUploadProgress(0);

    try {
      const newImages: ImageFile[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgress(((i + 1) / files.length) * 100);
        
        try {
          const imageFile = await processFile(file);
          newImages.push(imageFile);
        } catch (error) {
          setErrors(prev => [...prev, `${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`]);
        }
      }

      setImages(prev => [...prev, ...newImages]);
      if (newImages.length > 0 && !selectedImageId) {
        setSelectedImageId(newImages[0].id);
      }

      if (newImages.length > 0) {
        toast({
          title: "Images uploaded successfully",
          description: `Added ${newImages.length} image${newImages.length > 1 ? 's' : ''}`,
        });
      }
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = useCallback(async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    const files = Array.from(event.dataTransfer.files);
    if (files.length === 0) return;

    const syntheticEvent = {
      target: { files: event.dataTransfer.files },
    } as unknown as React.ChangeEvent<HTMLInputElement>;
    
    await handleFileChange(syntheticEvent);
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleGenerateClick = () => {
    const selectedImage = images.find(img => img.id === selectedImageId);
    if (selectedImage) {
      onGenerate(selectedImage.preview, k, alpha, modelType);
    } else {
      // No image selected
      toast({
        title: "No Image Selected",
        description: "Please upload an image before generating a recipe.",
        variant: "destructive",
      });
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (selectedImageId === id) {
      const remainingImages = images.filter(img => img.id !== id);
      setSelectedImageId(remainingImages.length > 0 ? remainingImages[0].id : null);
    }
  };

  const selectedImage = images.find(img => img.id === selectedImageId);

  return (
    <div className="flex flex-1 items-center justify-center p-4 md:p-8">
      <Card className="w-full max-w-4xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Upload Your Food Image
          </CardTitle>
          <CardDescription className="text-lg">
            Upload a photo of a dish or ingredients to get personalized recipe suggestions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Selection Dropdown */}
          <div className="flex items-center gap-4">
            <label htmlFor="model-select" className="font-medium">Recipe Model:</label>
            <Select
              value={modelType || 'retrieval'}
              onValueChange={val => setModelType((val as ModelType) || 'retrieval')}
              disabled={isLoading}
            >
              <SelectTrigger className="w-56" id="model-select">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="retrieval">Retrieval Model</SelectItem>
                <SelectItem value="generation">Generation Model</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Upload Area */}
          <div
            className={cn(
              "relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 text-center transition-all duration-300",
              isDragOver 
                ? "border-primary bg-primary/5 scale-105" 
                : "border-border hover:border-primary hover:bg-muted/50",
              images.length > 0 && "min-h-[200px]"
            )}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            role="button"
            tabIndex={0}
            aria-label="Upload image area"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-xl">
                <div className="text-center space-y-4">
                  <Progress value={uploadProgress} className="w-64" />
                  <p className="text-sm text-muted-foreground">Processing images...</p>
                </div>
              </div>
            )}

            {images.length === 0 ? (
              <div className="space-y-4">
                <div className="relative">
                  <UploadCloud className="mx-auto h-16 w-16 text-muted-foreground transition-colors group-hover:text-primary" />
                  <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">+</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold">Click to upload or drag and drop</p>
                  <p className="text-sm text-muted-foreground">PNG, JPG, or WEBP (max. 4MB each)</p>
                  <p className="text-xs text-muted-foreground">You can upload multiple images</p>
                </div>

              </div>
            ) : (
              <div className="w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className={cn(
                        "relative group rounded-lg border-2 transition-all duration-200 cursor-pointer",
                        selectedImageId === image.id 
                          ? "border-primary ring-2 ring-primary/20" 
                          : "border-border hover:border-primary/50"
                      )}
                      onClick={() => setSelectedImageId(image.id)}
                    >
                      <Image
                        src={image.preview}
                        alt={image.name}
                        width={200}
                        height={150}
                        className="w-full h-32 object-cover rounded-md"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-md" />
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage(image.id);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      {selectedImageId === image.id && (
                        <div className="absolute top-2 left-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 right-2">
                        <p className="text-xs text-white bg-black/50 rounded px-1 truncate">
                          {image.name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
              multiple
            />
          </div>

          {/* Error Messages */}
          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm">{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Selected Image Info */}
          {selectedImage && (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
              <FileImage className="h-8 w-8 text-primary" />
              <div className="flex-1">
                <p className="font-medium">{selectedImage.name}</p>
                <p className="text-sm text-muted-foreground">
                  {(selectedImage.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <Badge variant="secondary">
                Selected for recipe generation
              </Badge>
            </div>
          )}

          {/* Recipe Generation Parameters */}
          {selectedImage && modelType === 'retrieval' && (
            <div className="space-y-4 rounded-lg border border-border bg-card p-4">
              <h3 className="text-lg font-semibold">Recipe Generation Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Number of Recipes (k)</label>
                  <select
                    value={k}
                    onChange={(e) => setK(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">How many recipe suggestions to generate</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Image Weight (α)</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={alpha}
                    onChange={(e) => setAlpha(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>0</span>
                    <span>1</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Balance between image and text features</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="flex-1"
              disabled={isLoading}
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              Add More Images
            </Button>
            <Button
              onClick={handleGenerateClick}
              disabled={isLoading}
              className="flex-1"
              size="lg"
            >
              {isLoading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating Recipe...
                </>
              ) : (
                <>
                  <Crop className="mr-2 h-4 w-4" />
                  Generate Recipe
                </>
              )}
            </Button>
          </div>

          {/* Tips */}
          <div className="rounded-lg bg-muted/50 p-4">
            <h4 className="font-semibold mb-2">💡 Tips for better results:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Ensure good lighting and clear focus on the food</li>
              <li>• Include all visible ingredients in the frame</li>
              <li>• Avoid shadows and reflections when possible</li>
              <li>• Upload multiple angles for complex dishes</li>
              
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
