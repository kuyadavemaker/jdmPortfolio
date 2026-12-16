/**
 * Contact Service
 *
 * Persists visitor contact inquiries to Supabase `contact_messages` table.
 */

import { isSupabaseConfigured, supabaseRequest } from "./supabaseClient";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactService = {
  async sendMessage({ name, email, message }) {
    const cleanName = (name || "").trim().slice(0, 80);
    const cleanEmail = (email || "").trim().slice(0, 120);
    const cleanMessage = (message || "").trim().slice(0, 2000);

    if (!cleanName || !cleanEmail || !cleanMessage) {
      throw new Error("Please fill out your name, email address, and message.");
    }

    if (!EMAIL_PATTERN.test(cleanEmail)) {
      throw new Error("Please enter a valid email address.");
    }

    if (!isSupabaseConfigured) {
      throw new Error(
        "Direct message delivery is currently unavailable. Please copy the email address to contact me directly."
      );
    }

    await supabaseRequest("contact_messages", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: {
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
      },
    });

    return true;
  },
};
