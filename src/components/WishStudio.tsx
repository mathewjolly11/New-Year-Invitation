"use client";

import { useState, useMemo, FormEvent } from "react";
import Link from "next/link";

interface WishStudioProps {
  initialCount: number;
  siteUrl: string;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export default function WishStudio({ initialCount, siteUrl }: WishStudioProps) {
  const [name, setName] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(initialCount);
  const [copied, setCopied] = useState(false);
  const [created, setCreated] = useState<{
    slug: string;
    senderName: string;
    url: string;
  } | null>(null);

  const slugPreview = useMemo(() => toSlug(name) || "your-name", [name]);
  const cleanHost = siteUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter your name first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: trimmedName,
          customMessage: customMessage.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not create your wish link.");
        return;
      }
      setCreated({
        slug: data.slug,
        senderName: data.senderName,
        url: data.url,
      });
      setCount((c) => c + 1);
      setCopied(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!created) return;
    const shareUrl =
      typeof window !== "undefined" &&
      window.location.hostname === "localhost"
        ? `${window.location.origin}/${created.slug}`
        : created.url;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  const shareUrl = created
    ? typeof window !== "undefined" && window.location.hostname === "localhost"
      ? `${window.location.origin}/${created.slug}`
      : created.url
    : "";

  const whatsappHref = created
    ? `https://wa.me/?text=${encodeURIComponent(
        `✨ Happy New Year 2027! I made a special musical New Year wish for you — tap to open:\n${shareUrl}`
      )}`
    : "#";

  return (
    <main className="studio-page">
      <div className="grain" aria-hidden="true" />
      <div className="studio-card">
        <div className="studio-badge">✦ New Year · 2027 ✦</div>
        <h1 className="studio-title">New Year Wish Studio</h1>
        <div className="studio-year">2027</div>
        <p className="studio-subtitle">
          Enter your name to create a magical, musical New Year 2027 wish card
          link ready for WhatsApp.
        </p>

        {!created ? (
          <form className="studio-form" onSubmit={handleSubmit} noValidate>
            <div>
              <label className="studio-label" htmlFor="sender-name">
                Your Name
              </label>
              <input
                id="sender-name"
                name="senderName"
                type="text"
                className="studio-input"
                placeholder="e.g. Gloro Solutions"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label className="studio-label" htmlFor="custom-message">
                Personal Note (Optional)
              </label>
              <textarea
                id="custom-message"
                name="customMessage"
                className="studio-textarea"
                placeholder="Leave blank for our classic 2027 New Year blessing..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                maxLength={280}
              />
            </div>

            <div className="studio-link-preview" aria-live="polite">
              <span>Your link:</span>
              <strong>
                <span className="studio-link-host">{cleanHost}/</span>
                <span className="studio-link-slug">{slugPreview}</span>
              </strong>
            </div>

            {error && (
              <div className="studio-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="studio-submit"
              disabled={loading}
            >
              {loading ? "Creating Your Card..." : "Create My Wish Link ✦"}
            </button>
          </form>
        ) : (
          <div className="studio-result">
            <p className="studio-subtitle" style={{ marginBottom: 0 }}>
              Your personalized New Year 2027 card from{" "}
              <strong>{created.senderName}</strong> is ready!
            </p>
            <div className="studio-result-url">{shareUrl}</div>

            <div className="studio-actions">
              <button
                type="button"
                className="studio-action-btn"
                onClick={handleCopy}
              >
                {copied ? "Copied ✓" : "Copy Link"}
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-action-btn whatsapp"
              >
                WhatsApp Share
              </a>
            </div>

            <Link
              href={`/${created.slug}`}
              className="studio-submit"
              style={{ textDecoration: "none", display: "block" }}
            >
              Open My Wish Card →
            </Link>

            <button
              type="button"
              className="studio-action-btn"
              onClick={() => {
                setCreated(null);
                setName("");
                setCustomMessage("");
              }}
            >
              Create Another Card
            </button>
          </div>
        )}

        <footer className="studio-footer">
          <span>
            {count.toLocaleString()} {count === 1 ? "wish" : "wishes"} created ·
            Free &amp; instant
          </span>
          <span>
            Made by{" "}
            <a
              href="https://glorosolutions.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Gloro Solutions
            </a>{" "}
            ·{" "}
            <a
              href="https://glorosolutions.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              glorosolutions.com
            </a>
          </span>
        </footer>
      </div>
    </main>
  );
}
