"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import { CountCell, CountryCell, Panel } from "@/components/form-fields/FieldPanel";
import MultiFileUpload, { UploadHint } from "@/components/form-fields/MultiFileUpload";
import {
  Field,
  FormAlert,
  SubmitButton,
  notifyApplicationsChanged,
} from "@/components/form-fields/FormBits";
import { uploadAll } from "@/lib/uploadToCloudinary";

const MAX_DOCS = 20;

export default function PccLegalizationForm() {
  const [country, setCountry] = useState("");
  const [docCount, setDocCount] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [passports, setPassports] = useState<File[]>([]); // optional

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "PCC submitted" });

  const isValid = Boolean(country) && docCount >= 1 && files.length === docCount;

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (!isValid) return setError(`Please select country and upload all ${docCount} document(s).`);

    setSubmitting(true);
    try {
      const [documents, passportCopies] = await Promise.all([uploadAll(files), uploadAll(passports)]);

      await postJson("/pcc/pcc-legalization/enquiry", {
          paxes: [{ paxNo: 1, country, noOfDocuments: docCount, documents, passports: passportCopies }],
          submittedAt: new Date().toISOString(),
          tracking: { pageUrl: window.location.href, userAgent: navigator.userAgent },
        });

      setSuccess("Your enquiry has been submitted successfully. We will contact you shortly.");
      setCountry("");
      setDocCount(1);
      setFiles([]);
      setPassports([]);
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
        <CountryCell
          value={country}
          onChange={(v) => {
            clearMessages();
            setCountry(v);
          }}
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

        <Field label="Passport" optional>
          <MultiFileUpload
            showHint={false}
            files={passports}
            onChange={(next) => {
              clearMessages();
              setPassports(next);
            }}
            maxFiles={docCount}
            noun={["passport copy", "passport copies"]}
            optional
            onError={setError}
          />
        </Field>
        <UploadHint />
      </div>

      <SubmitButton submitting={submitting} disabled={!isValid} />
    </form>
  );
}
