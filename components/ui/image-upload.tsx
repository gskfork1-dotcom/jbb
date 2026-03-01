"use client";

import * as React from "react";
import { SupabaseImageFixed as SupabaseImage } from "@/components/ui/supabase-image-fixed";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ImageUploadProps {
  value?: string | string[];
  onChange: (value: string | string[]) => void;
  route?: string;
  multiple?: boolean;
  maxFiles?: number;
  className?: string;
  disabled?: boolean;
}

export function ImageUpload({
  value,
  onChange,
  route = "/api/upload",
  multiple = false,
  maxFiles = 4,
  className,
  disabled = false,
}: ImageUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  // Normalize value to array
  const images = React.useMemo(() => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    return [value];
  }, [value]);

  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  const uploadFile = async (file: File): Promise<string> => {
    // Create FormData manually to ensure correct format
    const formData = new FormData();
    formData.append('files', file);
    
    try {
      const response = await fetch(route, {
        method: 'POST',
        body: formData, // Let browser set Content-Type automatically
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${response.status} ${errorText}`);
      }
      
      const responseText = await response.text();
      const data = JSON.parse(responseText);
      
      if (data.success && data.files && data.files.length > 0) {
        const uploadedFile = data.files[0];
        const publicUrl = uploadedFile.objectInfo?.publicUrl;
        
        if (publicUrl) {
          return publicUrl;
        } else {
          throw new Error("No public URL in response");
        }
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      const filesToUpload = multiple
        ? Array.from(files).slice(0, maxFiles - images.length)
        : [files[0]!];
      
      const uploadedUrls: string[] = [];
      
      for (let i = 0; i < filesToUpload.length; i++) {
        const file = filesToUpload[i];
        setUploadProgress((i / filesToUpload.length) * 100);
        
        try {
          const url = await uploadFile(file);
          uploadedUrls.push(url);
        } catch (error) {
          console.error(`Failed to upload ${file.name}:`, error);
          toast.error(`Gagal mengupload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
      
      setUploadProgress(100);
      
      if (uploadedUrls.length > 0) {
        if (multiple) {
          onChange([...images, ...uploadedUrls]);
          toast.success(`${uploadedUrls.length} gambar berhasil diupload`);
        } else {
          onChange(uploadedUrls[0]);
          toast.success("Gambar berhasil diupload");
        }
      }
    } catch (error) {
      toast.error(`Upload gagal: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      
      // Reset input
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled || isUploading) return;

    const files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    
    // Convert FileList to array and process
    const fileArray = Array.from(files);
    const inputEvent = {
      target: { files: fileArray as FileList }
    } as React.ChangeEvent<HTMLInputElement>;
    
    await handleFileChange(inputEvent);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeImage = (index: number) => {
    if (multiple) {
      const newImages = images.filter((_, i) => i !== index);
      onChange(newImages);
    } else {
      onChange("");
    }
  };

  const canAddMore = multiple ? images.length < maxFiles : images.length === 0;

  // Use uploadProgress state for overall progress
  const overallProgress = uploadProgress;

  return (
    <div className={cn("space-y-4", className)} data-testid="image-upload">
      {/* Image previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {images.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="group bg-muted relative aspect-square overflow-hidden rounded-lg border"
            >
              <SupabaseImage
                src={url}
                alt={`Upload ${index + 1}`}
                fill
                className="object-cover"
              />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 size-6 opacity-0 transition-opacity group-hover:opacity-100"
                onClick={() => removeImage(index)}
                disabled={disabled || isUploading}
              >
                <X className="size-3" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Upload area */}
      {canAddMore && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "relative rounded-lg border-2 border-dashed transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          <label
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center p-8",
              (disabled || isUploading) && "cursor-not-allowed"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple={multiple}
              onChange={handleFileChange}
              disabled={disabled || isUploading}
              className="sr-only"
            />

            {isUploading ? (
              <>
                <Loader2 className="text-muted-foreground mb-3 size-10 animate-spin" />
                <p className="text-sm font-medium">Uploading...</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {Math.round(overallProgress * 100)}% complete
                </p>
              </>
            ) : (
              <>
                <div className="bg-muted mb-3 flex size-12 items-center justify-center rounded-full">
                  {isDragging ? (
                    <ImageIcon className="text-primary size-6" />
                  ) : (
                    <Upload className="text-muted-foreground size-6" />
                  )}
                </div>
                <p className="text-sm font-medium">
                  {isDragging
                    ? "Drop images here"
                    : "Click or drag images to upload"}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {multiple
                    ? `Up to ${maxFiles} images • PNG, JPG, WebP`
                    : "PNG, JPG, WebP"}
                </p>
              </>
            )}
          </label>
        </div>
      )}

      {/* Progress bar */}
      {isUploading && overallProgress > 0 && (
        <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${overallProgress * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
