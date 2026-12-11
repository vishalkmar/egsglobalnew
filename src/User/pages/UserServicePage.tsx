import { ReactNode, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { FileText, X } from "lucide-react";
import { useLocation } from "wouter";
import { serviceByKey } from "../userServices";
import { ServiceIllustration } from "../components/ServiceCards";
import { FormBusyContext } from "@/components/form-fields/FormBits";

type Props = {
  title: string;
  serviceType: string;
  form: ReactNode;
};

export default function UserServicePage({ title, serviceType, form }: Props) {
  const service = serviceByKey(serviceType);
  const [, navigate] = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [busy, setBusy] = useState(false);

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open && !busy) navigate("/user/dashboard", { replace: true }); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="service-dialog-overlay" />
        <Dialog.Content className="service-dialog" data-service={serviceType}
          onOpenAutoFocus={(event) => { event.preventDefault(); headingRef.current?.focus(); }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            requestAnimationFrame(() => document.getElementById(`service-card-${serviceType}`)?.focus());
          }}
          onPointerDownOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => { if (busy) event.preventDefault(); }}>
          <header className="service-dialog__header">
            {service ? <ServiceIllustration service={service} /> : <FileText />}
            <div className="min-w-0">
              <Dialog.Title ref={headingRef} tabIndex={-1} className="service-dialog__title">{title}</Dialog.Title>
              <Dialog.Description className="service-dialog__description">{service?.subtitle}</Dialog.Description>
            </div>
            <Dialog.Close className="service-dialog__close" disabled={busy} aria-label="Close application form"><X size={20} /></Dialog.Close>
          </header>
          <div className="service-dialog__body">
            <div className="service-form-intro">
              <h3>Application details</h3>
              <span><span className="text-rose-500">*</span> Required fields</span>
            </div>
            <FormBusyContext.Provider value={setBusy}>
              <fieldset disabled={busy} className="service-form" aria-busy={busy}
                onDropCapture={(event) => { if (busy) { event.preventDefault(); event.stopPropagation(); } }}>
                {form}
              </fieldset>
            </FormBusyContext.Provider>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
