/**
 * Example Image Upload Component
 * Demonstrates how to use the file storage service in React components
 */

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

type UploadType = 'property' | 'meal-plan' | 'maintenance' | 'avatar' | 'chat';

export default function ImageUploadExample() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<UploadType>('property');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{
    url: string;
    publicId: string;
    size: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', uploadType);

      // For avatar uploads, you would include userId
      if (uploadType === 'avatar') {
        formData.append('userId', 'example-user-id');
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-4 p-6 border rounded-lg">
      <h2 className="text-2xl font-bold">Image Upload Example</h2>

      <div className="space-y-2">
        <Label htmlFor="upload-type">Upload Type</Label>
        <Select
          value={uploadType}
          onValueChange={(value) => setUploadType(value as UploadType)}
        >
          <SelectTrigger id="upload-type">
            <SelectValue placeholder="Select upload type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="property">Property Image (10MB max)</SelectItem>
            <SelectItem value="meal-plan">Meal Plan Image (5MB max)</SelectItem>
            <SelectItem value="maintenance">
              Maintenance Image (5MB max)
            </SelectItem>
            <SelectItem value="avatar">User Avatar (5MB max)</SelectItem>
            <SelectItem value="chat">Chat Image (5MB max)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="file-input">Select Image</Label>
        <Input
          id="file-input"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          disabled={uploading}
        />
        {file && (
          <p className="text-sm text-gray-600">
            Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <Button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="w-full"
      >
        {uploading ? 'Uploading...' : 'Upload Image'}
      </Button>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
        <Alert>
          <AlertDescription>
            <p className="font-semibold mb-2">Upload Successful!</p>
            <div className="space-y-1 text-sm">
              <p>
                <strong>URL:</strong>{' '}
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline break-all"
                >
                  {result.url}
                </a>
              </p>
              <p>
                <strong>Public ID:</strong> {result.publicId}
              </p>
              <p>
                <strong>Size:</strong> {(result.size / 1024 / 1024).toFixed(2)}{' '}
                MB
              </p>
            </div>
            {result.url && (
              <div className="mt-4">
                <img
                  src={result.url}
                  alt="Uploaded"
                  className="max-w-full h-auto rounded border"
                />
              </div>
            )}
          </AlertDescription>
        </Alert>
      )}

      <div className="text-xs text-gray-500 space-y-1">
        <p className="font-semibold">Allowed formats:</p>
        <p>JPEG, JPG, PNG, WebP, GIF</p>
        <p className="font-semibold mt-2">Size limits:</p>
        <ul className="list-disc list-inside">
          <li>Property images: 10MB max, 20 per property</li>
          <li>Meal plan images: 5MB max</li>
          <li>Maintenance images: 5MB max, 5 per request</li>
          <li>Chat images: 5MB max</li>
        </ul>
      </div>
    </div>
  );
}
