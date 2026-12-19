import React, { useRef, useState } from "react";
import { personalInfo } from "../../data/socialLinks";
import { contactService } from "../../services/contactService";
import { getUserFriendlySupabaseError } from "../../services/supabaseClient";
import { Copy, Check, Send, Github, Facebook, Instagram, ArrowUpRight } from "lucide-react";

// The global stylesheet resets borders on every input/textarea with `border: 0 !important`,
// so these utilities use the important modifier (and focus variants of it) to win.
// Colors come from the portfolio theme variables so dark and light modes stay consistent.
const FIELD_CLASS = [
  "w-full px-3 py-2 rounded-sm bg-[#111114] text-xs text-[#F2F2F2] placeholder:text-[#65656D] transition-colors",
  "!border !border-solid !border-[color:var(--border,#29292F)]",
  "hover:!border-[color:var(--border-hover,#3D3D47)]",
  "focus:!border focus:!border-solid focus:!border-[color:var(--accent-indicator,#6580F7)]",
].join(" ");

export function Contact() {
  const submitLockRef = useRef(false);
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.socials.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLockRef.current) {
      return;
    }

    setErrorMessage("");
    setStatus("idle");

    try {
      submitLockRef.current = true;
      setIsSubmitting(true);
      await contactService.sendMessage(formState);
      setStatus("success");
      setFormState({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        getUserFriendlySupabaseError(
          error,
          "Could not send your message right now. Please try again or copy the email address."
        )
      );
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  return (
    <section id="contact" className="py-12 md:py-16 border-t border-[#29292F] relative bg-[#0B0B0D]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10">
        {/* Section Header */}
        <div className="mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F2F2F2]">
            {personalInfo.contact.heading}
          </h2>
          <p className="text-xs sm:text-sm text-[#92929A] mt-1.5 max-w-xl leading-relaxed">
            {personalInfo.contact.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Contact Details & Direct Connect */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#101013] border border-[#29292F] rounded-sm p-5 sm:p-6 shadow-bryl-card">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-1.5">
                Electronic Mail
              </span>
              <p className="text-xs text-[#92929A] leading-relaxed mb-3.5">
                Click below to copy my primary contact address directly to your clipboard.
              </p>

              {/* Copy Email Plaque */}
              <div className="p-3 rounded-sm bg-[#111114] border border-[#29292F] flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-[#F2F2F2] truncate">
                  {personalInfo.socials.email}
                </span>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#16161B] hover:bg-[#1C1C22] border border-[#29292F] text-xs font-mono text-[#92929A] hover:text-[#F2F2F2] transition-colors"
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-[10px] text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="text-[10px]">Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Availability Notice */}
              <div className="mt-5 pt-3.5 border-t border-[#29292F] font-mono text-[11px] text-[#92929A] flex items-center gap-2">
                <span className="accent-indicator w-2 h-2 rounded-full animate-pulse" />
                <span>{personalInfo.contact.availability}</span>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="bg-[#101013] border border-[#29292F] rounded-sm p-5 sm:p-6 shadow-bryl-card">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#92929A] block mb-3">
                Social Profiles &amp; Networks
              </span>
              <div className="space-y-2">
                <a
                  href={personalInfo.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="accent-interactive flex items-center justify-between p-2.5 rounded-sm bg-[#111114] border border-[#29292F] hover:border-[#3D3D47] text-xs font-mono text-[#F2F2F2] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Github className="w-4 h-4 text-[#92929A]" />
                    <span>GitHub Profile</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#65656D]" />
                </a>

                <a
                  href={personalInfo.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="accent-interactive flex items-center justify-between p-2.5 rounded-sm bg-[#111114] border border-[#29292F] hover:border-[#3D3D47] text-xs font-mono text-[#F2F2F2] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Facebook className="w-4 h-4 text-[#92929A]" />
                    <span>Facebook Profile</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#65656D]" />
                </a>

                <a
                  href={personalInfo.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="accent-interactive flex items-center justify-between p-2.5 rounded-sm bg-[#111114] border border-[#29292F] hover:border-[#3D3D47] text-xs font-mono text-[#F2F2F2] transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Instagram className="w-4 h-4 text-[#92929A]" />
                    <span>Instagram Profile</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#65656D]" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Dispatch Form */}
          <div className="lg:col-span-7 bg-[#101013] border border-[#29292F] rounded-sm p-5 sm:p-7 shadow-bryl-card">
            <h3 className="text-xl font-bold text-[#F2F2F2] mb-1">
              Send a Message
            </h3>
            <p className="text-xs text-[#92929A] mb-5">
              Have a project or question? Send me a message and I'll get back to you.
            </p>

            {status === "success" ? (
              <div className="p-5 rounded-sm bg-emerald-950/20 border border-emerald-500/40 text-center animate-fade-in space-y-3">
                <Check className="w-7 h-7 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-[#F2F2F2]">
                  Message Transmitted Successfully
                </h4>
                <p className="text-xs text-[#92929A] max-w-sm mx-auto">
                  Thank you for reaching out. I look forward to connecting and will reply as soon as possible.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-2.5 px-4 py-1.5 rounded-sm bg-[#16161B] border border-[#29292F] font-mono text-xs text-[#F2F2F2] uppercase tracking-wider hover:border-[#3D3D47]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {status === "error" && (
                  <p role="alert" className="text-xs text-rose-400 font-mono">
                    {errorMessage || "Please ensure all fields are filled out before submitting."}
                  </p>
                )}

                <div>
                  <label htmlFor="contact-name" className="block font-mono text-[11px] uppercase tracking-wider text-[#92929A] mb-1">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Enter your name"
                    className={FIELD_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block font-mono text-[11px] uppercase tracking-wider text-[#92929A] mb-1">
                    Your Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="name@example.com"
                    className={FIELD_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block font-mono text-[11px] uppercase tracking-wider text-[#92929A] mb-1">
                    Message / Collaboration Inquiry
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Describe your project, ideas, or questions..."
                    className={`${FIELD_CLASS} resize-none`}
                  />
                </div>

                <div className="pt-1.5">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="accent-control inline-flex items-center gap-2 px-5 py-2.5 rounded-sm font-mono text-xs uppercase tracking-widest font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? "Sending..." : "Submit Message"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}