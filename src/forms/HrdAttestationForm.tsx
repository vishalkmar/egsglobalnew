"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import { CountCell, Panel, SearchCell } from "@/components/form-fields/FieldPanel";
import MultiFileUpload from "@/components/form-fields/MultiFileUpload";
import {
  Field,
  FormAlert,
  SubmitButton,
  notifyApplicationsChanged,
} from "@/components/form-fields/FormBits";
import { INDIAN_STATES } from "@/lib/indianStates";
import { uploadAll } from "@/lib/uploadToCloudinary";

const MAX_DOCS = 20;

/** HRD Attestation: State of Study + No. of documents + uploads only */
export default function HrdAttestationForm() {
  const [state, setState] = useState("");
  const [docCount, setDocCount] = useState(1);
  const [files, setFiles] = useState<File[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "HRD submitted" });

  const isValid = Boolean(state) && docCount >= 1 && files.length === docCount;

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleDocCount = (n: number) => {
    clearMessages();
    setDocCount(n);
    setFiles((prev) => prev.slice(0, n)); // drop extra files when the count is reduced
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!isValid) return setError(`Please select state and upload all ${docCount} document(s).`);

    setSubmitting(true);
    try {
      const documents = await uploadAll(files);

      await postJson("/hrd/hrd-attestation/enquiry", {
          paxes: [{ paxNo: 1, state, docCount, documents }],
          enquiryDate: new Date().toISOString().slice(0, 10),
          submittedAt: new Date().toISOString(),
          tracking: {
            pageUrl: window.location.href,
            userAgent: navigator.userAgent,
          },
        });

      setSuccess("Your HRD enquiry has been submitted successfully. Check your email for confirmation.");
      setState("");
      setDocCount(1);
      setFiles([]);
      notifyApplicationsChanged();
    } catch (err: any) {
      if (err?.status === 401) return goToLogin();
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <FormAlert error={error} success={success} />

      <Panel cols={2}>
        <SearchCell
          label="State of Study"
          value={state}
          onChange={(v) => {
            clearMessages();
            setState(v);
          }}
          options={INDIAN_STATES}
          placeholder="Select state"
          searchPlaceholder="Search state..."
          emptyText="No state found."
        />
        <CountCell
          label="Documents"
          value={docCount}
          max={MAX_DOCS}
          onChange={handleDocCount}
        />
      </Panel>

      <Field label="Documents" required>
        <MultiFileUpload
          files={files}
          onChange={(next) => {
            clearMessages();
            setFiles(next);
          }}
          maxFiles={docCount}
          onError={setError}
        />
      </Field>

      <SubmitButton submitting={submitting} disabled={!isValid} />
    </form>
  );
}
