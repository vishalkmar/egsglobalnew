"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import MultiFileUpload from "@/components/form-fields/MultiFileUpload";
import { Field, FormAlert, SubmitButton, notifyApplicationsChanged } from "@/components/form-fields/FormBits";
import { CountCell, CountryCell, DateCell, Panel, todayISO } from "@/components/form-fields/FieldPanel";
import { uploadAll } from "@/lib/uploadToCloudinary";

const MAX_TRAVELLERS = 10;

/** Travel insurance: country, start date, end date, travellers + one passport copy per traveller */
export default function InsuranceForm() {
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [passports, setPassports] = useState<File[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "Insurance submitted" });

  const isValid =
    Boolean(destination && travelDate && returnDate) &&
    returnDate >= travelDate &&
    passports.length === travellers;

  const clear = () => {
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clear();
    if (!isValid) {
      return setError(`Please select country, start and end date, and upload ${travellers} passport copy(ies).`);
    }

    setSubmitting(true);
    try {
      const passportCopies = await uploadAll(passports);
      await postJson("/insurance/insurance/enquiry", {
          destination,
          travelDate,
          returnDate,
          travellers,
          passports: passportCopies,
          submittedAt: new Date().toISOString(),
          tracking: { pageUrl: window.location.href, userAgent: navigator.userAgent },
        });

      setSuccess("Your insurance request has been submitted successfully. Our team will contact you shortly.");
      setDestination("");
      setTravelDate("");
      setReturnDate("");
      setTravellers(1);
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

      <Panel>
        <CountryCell
          label="Travelling To"
          value={destination}
          onChange={(v) => {
            clear();
            setDestination(v);
          }}
        />
        <DateCell
          label="Start Date"
          required
          value={travelDate}
          min={todayISO()}
          onChange={(v) => {
            clear();
            setTravelDate(v);
            if (returnDate && v > returnDate) setReturnDate("");
          }}
        />
        <DateCell
          label="End Date"
          required
          value={returnDate}
          min={travelDate || todayISO()}
          onChange={(v) => {
            clear();
            setReturnDate(v);
          }}
        />
        <CountCell
          label="Travellers"
          value={travellers}
          max={MAX_TRAVELLERS}
          onChange={(n) => {
            clear();
            setTravellers(n);
            setPassports((prev) => prev.slice(0, n));
          }}
        />
      </Panel>

      <Field label="Passports" required>
        <MultiFileUpload
          files={passports}
          onChange={(next) => {
            clear();
            setPassports(next);
          }}
          maxFiles={travellers}
          noun={["passport copy", "passport copies"]}
          onError={setError}
        />
      </Field>

      <SubmitButton submitting={submitting} disabled={!isValid} label="Submit Request" />
    </form>
  );
}
