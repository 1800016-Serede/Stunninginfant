"use server";

import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export type EnquiryState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: Record<string, string>;
};

const SERVICES = [
  "Website design and development",
  "Software or platform build",
  "Digital strategy",
  "Brand and digital presence",
  "Something else",
];

const text = (value: FormDataEntryValue | null) => (typeof value === "string" ? value.trim() : "");

/**
 * Real submission handling. The enquiry is validated, then delivered to
 * CONTACT_ENDPOINT when it is configured (a form endpoint, a CRM webhook, a
 * serverless function) and otherwise appended to .data/enquiries.jsonl on the
 * server so nothing is ever dropped on the floor with a fake success message.
 */
export async function submitEnquiry(
  _previous: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  const name = text(formData.get("name"));
  const email = text(formData.get("email"));
  const organisation = text(formData.get("organisation"));
  const service = text(formData.get("service"));
  const details = text(formData.get("details"));
  const trap = text(formData.get("company_url"));

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please tell me your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "A valid email address is needed to reply.";
  if (!SERVICES.includes(service)) errors.service = "Choose the service that fits best.";
  if (details.length < 10) errors.details = "A sentence or two about the project helps me reply properly.";

  if (Object.keys(errors).length > 0) {
    return { status: "error", message: "Please check the highlighted fields.", errors };
  }

  // A filled honeypot is a bot: accept quietly without storing anything.
  if (trap !== "") return { status: "success", message: "Thank you, your enquiry has been received.", errors: {} };

  const record = {
    name,
    email,
    organisation: organisation || null,
    service,
    details,
    receivedAt: new Date().toISOString(),
    source: "stunninginfant.contact",
  };

  try {
    const endpoint = process.env.CONTACT_ENDPOINT;
    if (endpoint) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
      });
      if (!response.ok) throw new Error(`Endpoint responded ${response.status}`);
    } else {
      const directory = path.join(process.cwd(), ".data");
      await mkdir(directory, { recursive: true });
      await appendFile(path.join(directory, "enquiries.jsonl"), `${JSON.stringify(record)}\n`, "utf8");
    }
  } catch (error) {
    console.error("Enquiry delivery failed", error);
    return {
      status: "error",
      message: "That did not send. Please email me directly instead, or try again in a moment.",
      errors: {},
    };
  }

  return {
    status: "success",
    message: "Thank you, your enquiry has been received. I will reply within two working days.",
    errors: {},
  };
}
