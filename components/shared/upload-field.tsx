"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { uploadToImgbb } from "@/lib/imgbb";
import { cn } from "@/lib/utils";

interface UploadFieldProps {
  label: string;
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  single?: boolean;
  hint?: string;
}

export function UploadField({ label, value, onChange, max = 5, single = false, hint }: UploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const limit = single ? 1 : max;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const room = limit - value.length;
    if (room <= 0) {
      toast.error(`You can add up to ${limit} image${limit > 1 ? "s" : ""}.`);
      return;
    }
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, room)) {
        const result = await uploadToImgbb(file);
        uploaded.push(result.url);
      }
      onChange(single ? uploaded.slice(0, 1) : [...value, ...uploaded]);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {value.map((url) => (
            <div key={url} className="group relative size-24 overflow-hidden rounded-xl border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded ImgBB thumbs */}
              <img src={url} alt="Uploaded listing" className="size-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                className="bg-ink/70 text-white absolute top-1 right-1 flex size-6 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                onClick={() => onChange(value.filter((v) => v !== url))}
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {value.length < limit ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "border-border bg-surface text-muted-foreground hover:border-primary hover:text-primary flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-sm transition-colors disabled:opacity-60",
          )}
        >
          {uploading ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <ImagePlus className="size-6" aria-hidden />}
          {uploading ? "Uploading…" : `Click to upload${single ? "" : ` (up to ${limit})`}`}
        </button>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={!single}
        className="sr-only"
        aria-label={label}
        onChange={(e) => void handleFiles(e.target.files)}
      />
      {hint ? <p className="text-muted-foreground text-xs">{hint}</p> : null}
    </div>
  );
}
