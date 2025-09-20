import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CloudUpload, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DataUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch("/api/data/upload", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Upload failed");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/water-usage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/overview"] });
      
      toast({
        title: "Upload Successful",
        description: `${data.recordsCreated} records were imported successfully.`,
      });
      
      setFile(null);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload CSV file",
        variant: "destructive",
      });
      setUploadProgress(0);
    },
    onMutate: () => {
      setUploadProgress(50);
    }
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
      toast({
        title: "Invalid File Type",
        description: "Please select a CSV file.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File Too Large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("csvFile", file);

    uploadMutation.mutate(formData);
  };

  const handleBrowseFiles = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="bg-card rounded-xl shadow-sm border border-border">
      <CardHeader className="p-6 border-b border-border">
        <CardTitle className="text-lg font-semibold text-foreground">
          Historical Data
        </CardTitle>
        <p className="text-muted-foreground text-sm mt-1">
          Upload CSV for AI training
        </p>
      </CardHeader>
      <CardContent className="p-6">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          data-testid="dropzone-csv-upload"
        >
          {uploadMutation.isPending ? (
            <div className="space-y-4">
              <div className="animate-spin mx-auto">
                <CloudUpload className="text-3xl text-primary w-8 h-8" />
              </div>
              <p className="text-sm text-muted-foreground">Uploading...</p>
              <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
            </div>
          ) : file ? (
            <div className="space-y-4">
              <FileText className="text-3xl text-green-600 mx-auto w-8 h-8" />
              <div>
                <p className="text-sm font-medium text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <div className="flex space-x-2 justify-center">
                <Button
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload-csv"
                >
                  Upload File
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  data-testid="button-cancel-upload"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <CloudUpload className="text-3xl text-muted-foreground mx-auto w-8 h-8" />
              <p className="text-sm text-muted-foreground mb-2">
                Drag & drop your CSV file here
              </p>
              <Button
                onClick={handleBrowseFiles}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                data-testid="button-browse-files"
              >
                Browse Files
              </Button>
              <p className="text-xs text-muted-foreground mt-3">
                Supports: .csv files up to 10MB
              </p>
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileInputChange}
          className="hidden"
          data-testid="input-file-csv"
        />

        <div className="mt-4 text-sm text-muted-foreground">
          <p className="font-medium">Expected CSV format:</p>
          <div className="text-xs mt-1 font-mono bg-muted p-2 rounded">
            date, tank_level, ph_value, water_used, water_saved
          </div>
          <div className="text-xs mt-2 space-y-1">
            <p><strong>date:</strong> YYYY-MM-DD format</p>
            <p><strong>tank_level:</strong> 0-80 (liters)</p>
            <p><strong>ph_value:</strong> 0-14 (pH scale)</p>
            <p><strong>water_used:</strong> Positive number (liters)</p>
            <p><strong>water_saved:</strong> Positive number (liters)</p>
          </div>
        </div>

        {uploadMutation.isError && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {uploadMutation.error?.message || "Failed to upload file"}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
