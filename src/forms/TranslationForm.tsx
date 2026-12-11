"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import { CountCell, OtherSelectCell, Panel, SearchCell } from "@/components/form-fields/FieldPanel";
import MultiFileUpload from "@/components/form-fields/MultiFileUpload";
import {
  Field,
  FormAlert,
  SubmitButton,
  notifyApplicationsChanged,
} from "@/components/form-fields/FormBits";
import { uploadAll } from "@/lib/uploadToCloudinary";
import { ALL_LANGUAGES } from "@/lib/languages";



// ✅ All document types in ONE list (merged)
const DOCUMENT_TYPES = [
  // Certificate / Personal
  "Marriage Certificate",
  "Birth Certificate",
  "Death Certificate",
  "Leaving Certificate",
  "Police Clearance Certificate (PCC)",

  // Certificate / Commercial
  "Certificate of Origin",
  "Certificate of Incorporation",
  "Commercial Invoices",

  // Certificate / Educational
  "School Leaving Certificate",
  "College Leaving Certificate",
  "Degree Certificate",
  "Academic Mark Sheets",
  "Bonafide Certificate",
  "Post-Graduate Degree Certificate",

  // Immigration (all)
  "Visa Application Forms",
  "Permanent Residency Documents",
  "Invitation Letters",
  "Employment Contracts",
  "Passport & National ID",
  "Residence Permit",
  "Civil Status Certificates",
  "Bank Statements",
  "Salary Slips",
  "Sponsorship Letters",
  "Affidavits & Declarations",
].filter((v, i, a) => a.indexOf(v) === i);

const MAX_DOCS = 20;

export default function TranslationEnquiryForm() {
  const [sourceLanguage, setSourceLanguage] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("");
  const [docType, setDocType] = useState("");
  const [docCount, setDocCount] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [formKey, setFormKey] = useState(0); // remounts the fields to reset the "Other" input after submit

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "Translation submitted" });

  const isValid =
    Boolean(sourceLanguage && targetLanguage && docType.trim()) && docCount >= 1 && files.length === docCount;

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!isValid) return setError(`Please fill all required fields and upload all ${docCount} document(s).`);

    setSubmitting(true);
    try {
      const uploaded = await uploadAll(files);
      const documents = uploaded.map((d) => ({ ...d, requestIndex: 1, fileIndex: d.index }));

      await postJson("/translation/translation/enquiry", {
          sourceLanguage,
          targetLanguage,
          selectedDocType: docType.trim(),
          noOfDocuments: documents.length,
          documents,
          requests: [
            { requestIndex: 1, sourceLanguage, targetLanguage, docType: docType.trim(), noOfDocuments: docCount },
          ],
          enquiryDate: new Date().toISOString().slice(0, 10),
          submittedAt: new Date().toISOString(),
          tracking: { pageUrl: window.location.href, userAgent: navigator.userAgent },
        });

      setSuccess("Your translation enquiry has been submitted successfully. We will contact you shortly.");
      setSourceLanguage("");
      setTargetLanguage("");
      setDocType("");
      setDocCount(1);
      setFiles([]);
      setFormKey((k) => k + 1);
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

      <div key={formKey}>
        <Panel>
          <SearchCell
            label="From Language"
            value={sourceLanguage}
            onChange={(v) => {
              clearMessages();
              setSourceLanguage(v);
            }}
            options={ALL_LANGUAGES}
            placeholder="Select language"
            searchPlaceholder="Search language..."
            emptyText="No language found."
          />
          <SearchCell
            label="To Language"
            value={targetLanguage}
            onChange={(v) => {
              clearMessages();
              setTargetLanguage(v);
            }}
            options={ALL_LANGUAGES}
            placeholder="Select language"
            searchPlaceholder="Search language..."
            emptyText="No language found."
          />
          <OtherSelectCell
            label="Document Type"
            value={docType}
            onChange={(v) => {
              clearMessages();
              setDocType(v);
            }}
            options={DOCUMENT_TYPES}
            placeholder="Select type"
            otherPlaceholder="Enter document type"
          />
          <CountCell
            label="Documents"
            value={docCount}
            max={MAX_DOCS}
            onChange={(n) => {
              clearMessages();
              setDocCount(n);
              setFiles((prev) => prev.slice(0, n));
            }}
          />
        </Panel>
      </div>

      <Field label="Documents" required>
        <MultiFileUpload
          files={files}
          onChange={(next) => {
            clearMessages();
            setFiles(next);
          }}
          maxFiles={docCount}
          accept="image/*,application/pdf"
          onError={setError}
        />
      </Field>

      <SubmitButton submitting={submitting} disabled={!isValid} />
    </form>
  );
}
