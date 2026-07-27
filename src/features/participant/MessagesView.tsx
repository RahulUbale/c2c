"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Input";
import { fmtDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export function MessagesView() {
  const { store } = useStore();
  const messages = store.listMessages();
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-navy-900">
          Your navigator
        </h1>
        <p className="text-sm text-navy-500">
          A real person reads these — replies in this demo are synthetic.
        </p>
      </div>

      <div className="space-y-2" aria-live="polite">
        {messages.length === 0 && (
          <Card>
            <p className="text-sm text-navy-500">
              No messages yet. Say hello — questions of any size are welcome.
            </p>
          </Card>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
              m.from === "participant"
                ? "ml-auto bg-teal-600 text-white"
                : "bg-white border border-navy-100 text-navy-800"
            }`}
          >
            <p>{m.body}</p>
            <p
              className={`mt-1 text-[10px] ${
                m.from === "participant" ? "text-teal-100" : "text-navy-400"
              }`}
            >
              {m.from === "participant" ? "You" : "Navigator"} ·{" "}
              {fmtDateTime(m.sentAt)}
            </p>
          </div>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.trim()) return;
          store.sendMessage(draft.trim());
          setDraft("");
        }}
      >
        <label htmlFor="message-draft" className="sr-only">
          Message to your navigator
        </label>
        <Textarea
          id="message-draft"
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message…"
          className="flex-1"
        />
        <Button type="submit" disabled={!draft.trim()}>
          Send
        </Button>
      </form>
    </div>
  );
}
