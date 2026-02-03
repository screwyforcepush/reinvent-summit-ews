import React, { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader, FilePlus, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";

interface EWSampleSubmitFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusUpdate?: (status: string) => void;
  onSubmitSuccess: (submissionId: string) => void;
}

interface FilePreview {
  file: File;
  id: string;
}

// Helper function to read file as Base64 data URL (:FileReaderAPI)
const readFileAsBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Resolve with the full data URL (including prefix) as per backend expectation
      resolve(reader.result as string);
    };
    reader.onerror = (error) => reject(error); // Basic :ErrorHandling
    reader.readAsDataURL(file); // :AsynchronousOperation
  });
};

const EWSampleSubmitForm: React.FC<EWSampleSubmitFormProps> = ({
  open,
  onOpenChange,
  onStatusUpdate,
  onSubmitSuccess
}) => {
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reflection, setReflection] = useState("");
  const [files, setFiles] = useState<FilePreview[]>([]);
  const [fileDragActive, setFileDragActive] = useState(false);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files;
    if (!selected || !selected.length) return;
    const newFiles: FilePreview[] = [];
    Array.from(selected).forEach((file) => {
      // Prevent duplicates by name+size+lastModified
      const duplicate = files.find(
        (f) =>
          f.file.name === file.name &&
          f.file.size === file.size &&
          f.file.lastModified === file.lastModified
      );
      if (!duplicate) {
        newFiles.push({
          file,
          id: `${file.name}-${file.size}-${file.lastModified}`,
        });
      }
    });
    setFiles((prev) => [...prev, ...newFiles]);
    setErrors((e) => ({ ...e, files: "" }));
  }

  function handleFileDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setFileDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect({ target: { files: e.dataTransfer.files } } as any);
    }
  }

  function handleDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setFileDragActive(true);
  }

  function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setFileDragActive(false);
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function validate() {
    const errs: { [k: string]: string } = {};
    if (!email.trim()) errs.email = "Email is required.";
    if (!name.trim()) errs.name = "Name is required.";
    return errs;
  }

  async function uploadFileToSupabase(file: File, jobId: string) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${uuidv4()}.${fileExt}`;
      const filePath = `${jobId}/${fileName}`;
      
      console.log(`Uploading ${file.name} to ${filePath}`);
      
      // Upload the file to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('submission-files')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (uploadError) {
        console.error('File upload error:', uploadError);
        throw uploadError;
      }
      
      // Get a public URL for the file 
      const { data: urlData } = supabase.storage
        .from('submission-files')
        .getPublicUrl(filePath);
      
      console.log('File uploaded successfully:', urlData?.publicUrl);
      
      return true;
    } catch (err) {
      console.error('File upload failed:', err);
      return false;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setUploadProgress(0);
    
    try {
      onStatusUpdate?.("Starting submission process...");
      
      // Generate a unique jobId for this submission
      const jobId = uuidv4();
      console.log(`Generated jobId: ${jobId}`);
      onStatusUpdate?.(`Job ID: ${jobId}`);

      // --- Upload files and collect their URLs ---
      const fileUrls: string[] = [];
      const fileMimeTypes: Record<string, string> = {};
      
      // Only include very small files (<250KB) as base64 to avoid payload size issues
      const smallImagesBase64: Array<{ base64Data: string; mimeType: string }> = [];
      // Reduce the size threshold dramatically to prevent 413 errors 
      const MAX_DIRECT_SIZE = 250 * 1024; // 250KB max

      if (files.length > 0) {
        onStatusUpdate?.("Beginning file upload process...");
        let successCount = 0;
        
        for (let i = 0; i < files.length; i++) {
          try {
            const file = files[i].file;
            
            // Check if this file is small enough for direct base64 approach
            const isSmall = file.size < MAX_DIRECT_SIZE;
            
            if (isSmall) {
              // For small files, we'll also include the base64 as a backup
              const base64Data = await readFileAsBase64(file);
              smallImagesBase64.push({
                base64Data,
                mimeType: file.type
              });
              console.log(`File ${file.name} is small (${file.size} bytes), including as base64 backup`);
            } else {
              console.log(`File ${file.name} is too large (${file.size} bytes) for base64 encoding, using URL only`);
            }
            
            // Always upload to Supabase for persistence regardless of size
            const fileExt = file.name.split('.').pop();
            const fileName = `${uuidv4()}.${fileExt}`;
            const filePath = `${jobId}/${fileName}`;
            
            console.log(`Uploading ${file.name} to ${filePath}`);
            
            // Upload the file to Supabase Storage
            const { data, error: uploadError } = await supabase.storage
              .from('submission-files')
              .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
              });
            
            if (uploadError) {
              console.error('File upload error:', uploadError);
              throw uploadError;
            }
            
            // Create a signed URL that will be accessible to external services
            const { data: signedUrlData, error: signedUrlError } = await supabase.storage
              .from('submission-files')
              .createSignedUrl(filePath, 60 * 60); // 1 hour expiry
            
            if (signedUrlError) {
              console.error('Signed URL generation error:', signedUrlError);
              throw signedUrlError;
            }
            
            if (signedUrlData?.signedUrl) {
              fileUrls.push(signedUrlData.signedUrl);
              fileMimeTypes[signedUrlData.signedUrl] = file.type;
              successCount++;
              setUploadProgress(Math.round((successCount / files.length) * 100));
              onStatusUpdate?.(`Uploaded file ${successCount} of ${files.length}`);
            } else {
              throw new Error('Failed to generate signed URL');
            }
          } catch (err) {
            console.error('File upload failed:', err);
          }
        }

        console.log(`Uploaded ${successCount} of ${files.length} files`);
        onStatusUpdate?.("All files uploaded successfully!");
      }

      // --- Prepare data for processing ---
      if (fileUrls.length === 0 && smallImagesBase64.length === 0) {
        // Mitigate :MissingInput by ensuring a file exists
        onStatusUpdate?.("Error: No worksheet images were successfully uploaded."); // Update status
        throw new Error("No worksheet images were successfully uploaded to process.");
      }

      // Log data being sent
      console.log(`Sending ${fileUrls.length} image URLs and ${smallImagesBase64.length} base64 images to /api/process:`, {
        jobId,
        imageUrlCount: fileUrls.length,
        base64Count: smallImagesBase64.length
      });
      
      // Initiate backend processing via :APIEndpoint
      onStatusUpdate?.("Initiating backend processing...");

      // Prioritize the URL approach - only use base64 if there are no URLs
      const processResponse = await fetch('/api/process', { // :FetchAPI call
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobId: jobId,
          imageUrls: fileUrls,
          imageMimeTypes: fileMimeTypes,
          // Only include base64 images if there are no URLs or if they're very small
          images: fileUrls.length === 0 ? smallImagesBase64 : undefined
        }),
      });

      // Handle potential :NetworkError or :ApplicationError
      const processData = await processResponse.json();

      if (!processResponse.ok) { // Check response.ok for non-2xx status codes
        const errorMessage = processData.error || "Backend processing initiation failed";
        console.error("Backend processing initiation failed:", errorMessage);
        // Throw error to be caught by existing :ErrorHandling pattern
        throw new Error(errorMessage);
      }

      // Log success and update status for this :AsynchronousOperation
      console.log("Backend processing initiated:", processData.message);
      onStatusUpdate?.("Backend processing initiated successfully.");

      // Call the success callback to trigger the pipeline in the parent
      onSubmitSuccess(jobId);
      
      setTimeout(() => {
        setShowConfirmation(false);
        onOpenChange(false);
        setName("");
        setEmail("");
        setReflection("");
        setFiles([]);
        setErrors({});
        setUploadProgress(0);
      }, 2500);
    } catch (error: any) {
      console.error("Submission error:", error);
      setSubmitting(false);
      setErrors({ 
        form: `Failed to save submission: ${error.message || "Please try again"}` 
      });
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: `There was a problem saving your data: ${error.message || "Unknown error"}`,
      });
    }
  }

  function renderDropZone() {
    return (
      <div
        onDragOver={handleDragOver}
        onDrop={handleFileDrop}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200
          ${fileDragActive ? "border-[#9b87f5] bg-[#f5f3ff]" : "border-gray-300 bg-[#f7f7f9]"}
          py-7 w-full min-h-[120px] relative group animate-fade-in hover:scale-105`}
        tabIndex={0}
        aria-label="File Upload"
        role="button"
        style={{ minHeight: 120 }}
      >
        <FilePlus className={`mb-2 ${fileDragActive ? "text-[#9b87f5]" : "text-gray-400"} transition-colors`} size={36} />
        <span className="text-base text-gray-700">
          Drag &amp; drop files here, or <span className="underline text-[#9b87f5] hover:text-[#7E69AB]">browse</span>
        </span>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          style={{ display: "none" }}
          onChange={handleFileSelect}
          aria-label="Select files"
        />
      </div>
    );
  }

  function renderFilesList() {
    if (!files.length) return null;
    return (
      <div className="flex flex-col gap-1 mt-3">
        {files.map(({ file, id }) => (
          <div key={id} className="flex items-center gap-2 bg-[#f3f5f8] rounded-md px-3 py-1 text-sm font-medium text-gray-700">
            <span className="truncate max-w-[200px]">{file.name}</span>
            <button
              onClick={() => removeFile(id)}
              className="ml-2 p-1 hover:bg-[#efefef] rounded transition"
              type="button"
              aria-label={`Remove ${file.name}`}
              tabIndex={0}
            >
              <X size={17} className="text-gray-400" />
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setShowConfirmation(false);
        onOpenChange(val);
      }}
    >
      <DialogContent
        className={`
          w-full max-w-[97vw] 
          sm:max-w-lg md:max-w-xl xl:max-w-2xl
          p-0 overflow-visible shadow-2xl rounded-2xl bg-white
          animate-fade-in
          transition duration-300
          border-none
          ${
            typeof window !== "undefined" && window.innerWidth < 768
              ? "rounded-none max-w-full max-h-[95vh] overflow-y-auto p-0 m-0"
              : ""
          }
        `}
        style={{
          margin: "0 auto",
          padding: 0,
          minWidth: 0,
        }}
      >
        <form onSubmit={handleSubmit} className="h-full flex flex-col">
          <div className={`flex-grow ${
            typeof window !== "undefined" && window.innerWidth < 768
              ? "py-4 px-2 pb-2 overflow-y-auto"
              : "py-7 px-4 xs:px-2 sm:px-8 pb-3"
          }`}>
            <DialogHeader>
              <DialogTitle className={`${
                typeof window !== "undefined" && window.innerWidth < 768
                  ? "text-lg font-semibold mb-1"
                  : "text-2xl font-bold mb-2"
              } text-[#1A1F2C]`}>
                Enter Your Workshop Data
              </DialogTitle>
              <DialogDescription className={`${
                typeof window !== "undefined" && window.innerWidth < 768
                  ? "mb-4 text-sm"
                  : "mb-8 text-base"
              } text-[#8E9196] leading-normal font-normal`}>
                Please fill out this brief form. The Early Warning System will produce a comprehensive report based on your exercises.
              </DialogDescription>
            </DialogHeader>
            <div className={`space-y-4 ${typeof window !== "undefined" && window.innerWidth < 768 ? "pb-0" : "space-y-6"}`}>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700 after:content-['*'] after:text-[#ea384c] after:ml-1">
                  Name
                </label>
                <Input
                  placeholder="Your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  autoComplete="name"
                  disabled={submitting || showConfirmation}
                  required
                  className="text-base h-10 px-3 py-1"
                />
                {errors.name && <div className="text-[#ea384c] text-xs mt-1">{errors.name}</div>}
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700 after:content-['*'] after:text-[#ea384c] after:ml-1">
                  Email
                </label>
                <Input
                  placeholder="you@email.com"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  disabled={submitting || showConfirmation}
                  className="text-base h-10 px-3 py-1"
                />
                {errors.email && <div className="text-[#ea384c] text-xs mt-1">{errors.email}</div>}
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium text-gray-700">
                  File Upload
                </label>
                {renderDropZone()}
                <div className="min-h-[12px]">
                  {errors.files && <div className="text-[#ea384c] text-xs mt-1 mb-0">{errors.files}</div>}
                </div>
                {renderFilesList()}
              </div>
              <div>
                <label className="block mb-1 font-medium text-gray-700">
                  Reflect on what you learned over the course of today's activities. What is something that could help your organization?
                </label>
                <Textarea
                  placeholder="Share your reflection..."
                  value={reflection}
                  onChange={e => setReflection(e.target.value)}
                  disabled={submitting || showConfirmation}
                  className="resize-none text-base"
                  rows={typeof window !== "undefined" && window.innerWidth < 768 ? 3 : 4}
                />
              </div>
              {errors.form && <div className="text-[#ea384c] text-xs mt-3 mb-0">{errors.form}</div>}
            </div>
          </div>
          {!showConfirmation && (
            <div className={`flex justify-center px-2 sm:px-8 pb-4 pt-2 ${typeof window !== "undefined" && window.innerWidth < 768 ? "sticky bottom-0 bg-white" : "pb-8"}`}>
              <Button
                type="submit"
                className={`w-full max-w-sm mt-2 bg-[#9b87f5] hover:bg-[#7E69AB] text-white font-bold text-base sm:text-lg py-3 px-2 rounded-xl flex items-center justify-center gap-2 shadow-md relative`}
                disabled={submitting}
                style={{ letterSpacing: ".01em", minHeight: 44 }}
              >
                {submitting ? (
                  <>
                    <Loader className="animate-spin mr-2" size={20} />
                    {files.length > 0 && uploadProgress > 0 ? 
                      `Uploading files... ${uploadProgress}%` : 
                      "Submitting..."}
                  </>
                ) : (
                  <>Generate Report</>
                )}
              </Button>
            </div>
          )}
          {showConfirmation && (
            <div
              className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center animate-fade-in text-center transition-opacity rounded-lg"
              style={{ minHeight: 200 }}
            >
              <div className="text-lg font-bold mb-1 text-[#1A1F2C]">Thanks!</div>
              <div className="text-base text-[#10acdc] font-semibold mb-3">Your submission has been received.</div>
              <div className="text-base text-[#1A1F2C] mb-4 max-w-xs">
                You will receive a custom form to your email when the report is complete.
              </div>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EWSampleSubmitForm;
