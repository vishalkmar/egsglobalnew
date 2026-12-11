"use client";

import { FormEvent, useState } from "react";
import useFormToast from "@/hooks/useFormToast";
import { goToLogin, postJson } from "@/lib/http";
import { FormAlert, SubmitButton, notifyApplicationsChanged } from "@/components/form-fields/FormBits";
import { CountCell, CountryCell, DateCell, Panel, Segmented, todayISO } from "@/components/form-fields/FieldPanel";

type TripType = "oneWay" | "roundTrip";
const MAX_TRAVELLERS = 10;

export default function DummyTicketForm() {
  const [tripType, setTripType] = useState<TripType>("roundTrip");
  const [destination, setDestination] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travellers, setTravellers] = useState(1);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  useFormToast({ error, success, successTitle: "Dummy ticket submitted" });

  const needsReturn = tripType === "roundTrip";
  const isValid =
    Boolean(destination && departureDate) &&
    (!needsReturn || (Boolean(returnDate) && returnDate >= departureDate)) &&
    travellers >= 1;

  const clear = () => {
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clear();
    if (!isValid) return setError("Please select destination and travel dates.");

    setSubmitting(true);
    try {
      await postJson("/dummy-ticket/create", {
          tripType,
          destination,
          departureDate,
          returnDate: needsReturn ? returnDate : "",
          travellers,
          submittedAt: new Date().toISOString(),
          tracking: { pageUrl: window.location.href, userAgent: navigator.userAgent },
        });

      setSuccess("Your dummy ticket request has been submitted successfully. Our team will contact you shortly.");
      setDestination("");
      setDepartureDate("");
      setReturnDate("");
      setTravellers(1);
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

      <Segmented<TripType>
        value={tripType}
        onChange={(v) => {
          clear();
          setTripType(v);
          if (v === "oneWay") setReturnDate("");
        }}
        options={[
          { value: "oneWay", label: "One Way" },
          { value: "roundTrip", label: "Round Trip" },
        ]}
      />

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
          label="Departure"
          required
          value={departureDate}
          min={todayISO()}
          onChange={(v) => {
            clear();
            setDepartureDate(v);
            if (returnDate && v > returnDate) setReturnDate("");
          }}
        />
        <DateCell
          label="Return"
          required={needsReturn}
          disabled={!needsReturn}
          disabledText="One way"
          value={returnDate}
          min={departureDate || todayISO()}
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
          }}
        />
      </Panel>

      <SubmitButton submitting={submitting} disabled={!isValid} label="Submit Request" />
    </form>
  );
}
