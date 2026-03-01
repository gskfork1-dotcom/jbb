import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type");
    
    // Handle different content-type formats
    if (!contentType || (!contentType.includes("multipart/form-data") && !contentType.includes("multipart/mixed"))) {
      return NextResponse.json(
        { error: "Invalid content type. Expected multipart/form-data" },
        { status: 400 }
      );
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      // Try alternative parsing method
      try {
        const arrayBuffer = await request.arrayBuffer();
        
        // If we can't parse as FormData, return a helpful error
        return NextResponse.json(
          {
            error: "Failed to parse form data. Please ensure you're sending multipart/form-data.",
            details: "The request body could not be parsed as FormData. Check your client-side upload implementation.",
            contentType: contentType,
            bodySize: arrayBuffer.byteLength
          },
          { status: 400 }
        );
      } catch {
        return NextResponse.json(
          {
            error: "Invalid request format",
            details: "The request could not be processed. Please check your upload implementation."
          },
          { status: 400 }
        );
      }
    }
    
    // Ensure formData is defined before proceeding
    if (!formData) {
      return NextResponse.json(
        { error: "FormData could not be parsed" },
        { status: 400 }
      );
    }
    
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "No files provided" },
        { status: 400 }
      );
    }
    
    const uploadResults = [];
    
    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: `Invalid file type: ${file.type}. Only images are allowed` },
          { status: 400 }
        );
      }
      
      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: `File too large: ${file.name}. Maximum size is 5MB` },
          { status: 400 }
        );
      }
      
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;
      
      // Upload to Supabase Storage
      const { error } = await supabase.storage
        .from(process.env.SUPABASE_STORAGE_BUCKET || "jbb1")
        .upload(filePath, file, {
          contentType: file.type,
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        return NextResponse.json(
          {
            error: `Upload failed for ${file.name}: ${error.message}`,
            details: {
              bucket: process.env.SUPABASE_STORAGE_BUCKET || "jbb1",
              filePath,
              fileType: file.type,
              fileSize: file.size,
              supabaseError: error
            }
          },
          { status: 500 }
        );
      }
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(process.env.SUPABASE_STORAGE_BUCKET || "jbb1")
        .getPublicUrl(filePath);
      
      uploadResults.push({
        name: file.name,
        path: filePath,
        publicUrl,
        size: file.size,
        type: file.type
      });
    }
    
    return NextResponse.json({
      success: true,
      files: uploadResults.map(result => ({
        objectInfo: {
          key: result.path,
          publicUrl: result.publicUrl
        },
        name: result.name,
        size: result.size,
        type: result.type
      }))
    });
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    return NextResponse.json(
      {
        error: "Upload failed",
        details: errorMessage,
        stack: process.env.NODE_ENV === "development" ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: "Upload API is working" });
}
