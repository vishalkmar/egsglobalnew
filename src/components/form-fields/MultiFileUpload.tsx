import { useId, useRef, useState } from "react";
import { Check, FileText, Trash2, UploadCloud } from "lucide-react";

type Props = {
  files: File[];
  onChange: (files: File[]) => void;
  /** Required number of files (No. of documents) — no more than this can be selected */
  maxFiles: number;
  accept?: string;
  maxFileBytes?: number;
  onError?: (message: string) => void;
  disabled?: boolean;
  /** What is being uploaded, e.g. ["document", "documents"] or ["passport copy", "passport copies"] */
  noun?: [string, string];
  /** Optional upload: text says "up to N" instead of an exact number */
  optional?: boolean;
  showHint?: boolean;
};

const DEFAULT_MAX_BYTES = 5 * 1024 * 1024;

export function UploadHint({ maxFileBytes = DEFAULT_MAX_BYTES, id }: { maxFileBytes?: number; id?: string }) {
  return <p id={id} className="upload-guidance">PDF, JPG, PNG · Max {Number((maxFileBytes / (1024 * 1024)).toFixed(1))} MB per file</p>;
}

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/**
 * Single upload box: multiple files can be selected/dropped at once,
 * but never more than `maxFiles` (No. of documents) in total.
 */
export default function MultiFileUpload({
  files,
  onChange,
  maxFiles,
  accept = "application/pdf,image/jpeg,image/png,image/jpg",
  maxFileBytes = DEFAULT_MAX_BYTES,
  onError,
  disabled,
  noun = ["document", "documents"],
  optional = false,
  showHint = true,
}: Props) {
  const word = (n: number) => (n === 1 ? noun[0] : noun[1]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();

  const remaining = Math.max(0, maxFiles - files.length);
  const isFull = remaining === 0;

  const addFiles = (incoming: FileList | File[] | null) => {
    if (!incoming || disabled) return;
    const list = Array.from(incoming);
    const tooBig = list.filter((f) => f.size > maxFileBytes);
    const valid = list.filter((f) => f.size <= maxFileBytes);

    if (tooBig.length) {
      onError?.(`${tooBig.map((f) => f.name).join(", ")}: max ${formatSize(maxFileBytes)} per file allowed.`);
    }

    if (valid.length > remaining) {
      onError?.(
        `You can upload only ${maxFiles} ${word(maxFiles)}. ` +
          `${valid.length - remaining} extra file${valid.length - remaining > 1 ? "s were" : " was"} not added.`
      );
    }

    const accepted = valid.slice(0, remaining);
    if (accepted.length) onChange([...files, ...accepted]);
  };

  const removeAt = (idx: number) => onChange(files.filter((_, i) => i !== idx));

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        aria-disabled={disabled || isFull}
        aria-label={`${isFull ? "Selected" : "Upload"} ${optional ? "up to " : ""}${maxFiles} ${word(maxFiles)}${optional ? " (optional)" : ""}`}
        aria-describedby={showHint ? hintId : undefined}
        data-dragging={dragging}
        onClick={() => !disabled && !isFull && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled && !isFull) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !isFull) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!isFull) addFiles(e.dataTransfer.files);
        }}
        className={[
          "upload-zone flex items-center gap-2.5 rounded-xl border border-dashed px-3 py-2 text-left transition",
          isFull || disabled
            ? "cursor-default border-slate-200 bg-slate-50"
            : dragging
              ? "cursor-pointer border-[#294d6b] bg-[#294d6b]/[0.06]"
              : "cursor-pointer border-[#294d6b]/25 bg-[#294d6b]/[0.03] hover:border-[#294d6b]/50 hover:bg-[#294d6b]/[0.06]",
        ].join(" ")}
      >
        {isFull
          ? <Check className="upload-zone__icon h-5 w-5 flex-shrink-0 text-emerald-600" />
          : <UploadCloud className="upload-zone__icon h-5 w-5 flex-shrink-0 text-[#294d6b]" />}
        <div className="upload-zone__copy min-w-0 flex-1">
        <p className="break-words text-[13px] font-medium text-slate-800">
          {isFull ? "Selected" : files.length ? "Add files" : "Upload file"}
        </p>
        </div>
        <span className={`upload-zone__count ml-auto flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${isFull ? "bg-emerald-50 text-emerald-600" : "bg-[#294d6b]/10 text-[#294d6b]"}`}>
          {files.length} / {maxFiles}
        </span>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = ""; // allow picking the same file again
          }}
        />
      </div>

      {showHint && <UploadHint id={hintId} maxFileBytes={maxFileBytes} />}

      {files.length > 0 && (
        <ul className="upload-file-list grid grid-cols-1 gap-1.5">
          {files.map((file, idx) => (
            <li
              key={`${file.name}-${file.size}-${idx}`}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5"
            >
              <div className="grid h-6 w-6 flex-shrink-0 place-items-center rounded-md bg-[#294d6b]/10">
                <FileText className="h-3.5 w-3.5 text-[#294d6b]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-slate-800" title={file.name}>{file.name}</p>
                <p className="text-[10px] text-slate-500">{formatSize(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                aria-label={`Remove ${file.name}`}
                title="Remove"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
