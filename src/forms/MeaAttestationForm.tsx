"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import { CountCell, CountryCell, OtherSelectCell, Panel } from "@/components/form-fields/FieldPanel";
import MultiFileUpload, { UploadHint } from "@/components/form-fields/MultiFileUpload";
import {
  Field,
  FormAlert,
  SubmitButton,
  notifyApplicationsChanged,
} from "@/components/form-fields/FormBits";
import { uploadAll } from "@/lib/uploadToCloudinary";

const DOC_TYPES: Record<string, string[]> = {
  "Educational Documents": [
    "Degree certificate",
    "Diploma certificate",
    "Mark sheets",
    "Transfer Certificate",
    "Nursing Certificate",
  ],
  "Personal Documents": [
    "Birth certificate",
    "Marriage certificate",
    "Death certificate",
    "Divorce certificate",
    "PCC Certificate",
  ],
  "Commercial Documents": [
    "Power of Attorney",
    "Company Invoices",
    "Export Documentation",
    "Certificates of Incorporation",
    "Memorandum of Association",
  ],
};

const MAX_DOCS = 20;

export default function MeaAttestationForm() {
  const [country, setCountry] = useState("");
  const [docCategory, setDocCategory] = useState(""); // preset value or text typed under "Other"
  const [docType, setDocType] = useState("");
  const [docCount, setDocCount] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [passports, setPassports] = useState<File[]>([]);
  const [formKey, setFormKey] = useState(0); // remounts the fields to reset "Other" inputs after submit

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "MEA submitted" });

  const docTypeOptions = DOC_TYPES[docCategory] || [];
  const isValid =
    Boolean(country && docCategory.trim() && docType.trim()) && docCount >= 1 &&
    files.length === docCount &&
    passports.length === docCount;

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!isValid) return setError(
        `Please fill all required fields and upload ${docCount} document(s) and ${docCount} passport copy(ies).`
      );

    setSubmitting(true);
    try {
      const [documents, passportCopies] = await Promise.all([uploadAll(files), uploadAll(passports)]);

      await postJson("/mea/mea-attestation/enquiry", {
          paxes: [
            {
              paxNo: 1,
              country,
              docCategory: docCategory.trim(),
              docType: docType.trim(),
              noOfDocuments: docCount,
              documents,
              passports: passportCopies,
            },
          ],
          submittedAt: new Date().toISOString(),
          tracking: { pageUrl: window.location.href, userAgent: navigator.userAgent },
        });

      setSuccess("Your enquiry has been submitted successfully. Our team will contact you shortly.");
      setCountry("");
      setDocCategory("");
      setDocType("");
      setDocCount(1);
      setFiles([]);
      setPassports([]);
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
          <CountryCell
            value={country}
            onChange={(v) => {
              clearMessages();
              setCountry(v);
            }}
          />
          <OtherSelectCell
            label="Category"
            value={docCategory}
            onChange={(v) => {
              clearMessages();
              setDocCategory(v);
              setDocType("");
            }}
            options={Object.keys(DOC_TYPES)}
            placeholder="Select category"
            otherPlaceholder="Enter category"
          />
          <OtherSelectCell
            key={docTypeOptions.length ? docCategory : "custom"}
            label="Document Type"
            value={docType}
            onChange={(v) => {
              clearMessages();
              setDocType(v);
            }}
            options={docTypeOptions}
            placeholder={docCategory ? "Select type" : "Select category first"}
            otherPlaceholder="Enter document type"
            disabled={!docCategory}
          />
          <CountCell
            label="Documents"
            value={docCount}
            max={MAX_DOCS}
            onChange={(n) => {
              clearMessages();
              setDocCount(n);
              setFiles((prev) => prev.slice(0, n));
              setPassports((prev) => prev.slice(0, n));
            }}
          />
        </Panel>
      </div>

      <div className="service-upload-grid grid grid-cols-2 gap-2">
        <Field label="Documents" required>
          <MultiFileUpload
            showHint={false}
            files={files}
            onChange={(next) => {
              clearMessages();
              setFiles(next);
            }}
            maxFiles={docCount}
            onError={setError}
          />
        </Field>

        <Field label="Passport" required>
          <MultiFileUpload
            showHint={false}
            files={passports}
            onChange={(next) => {
              clearMessages();
              setPassports(next);
            }}
            maxFiles={docCount}
            noun={["passport copy", "passport copies"]}
            onError={setError}
          />
        </Field>
        <UploadHint />
      </div>

      <SubmitButton submitting={submitting} disabled={!isValid} />
    </form>
  );
}
