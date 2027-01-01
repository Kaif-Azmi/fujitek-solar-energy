"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, CheckCircle2, MessageSquarePlus, Plus, RotateCcw, Sun, X } from "lucide-react";
import { ConversationStage as Stage } from "@/lib/advisor";
import { trackInteraction } from "@/lib/analytics";
import type { SolarProjectionResult } from "@/lib/solar-calculator";
import { useTranslation } from "./i18n-provider";
import {
  CallbackForm, ExpertLinks, Projection, StatePicker, Topics, Welcome, type Contact, type Topic,
} from "./AdvisorCards";
import "./advisor.css";

type Reply = {
  stage: Stage;
  type: "ai_response" | "scheme_info" | "lead_captured";
  data?: string;
} | { stage: Stage; type: "calculation"; data: SolarProjectionResult };

type RequestData = { message: string; label?: string; contact?: Contact; state?: string };
type Turn = { label?: string; reply: Reply };
type View = "chat" | "topics" | "subsidy" | "expert" | "callback";

const questions = {
  [Stage.BILL_CAPTURE]: "bill",
  [Stage.STATE_CAPTURE]: "state",
  [Stage.SEGMENT_CAPTURE]: "segment",
  [Stage.OWNERSHIP_CAPTURE]: "ownership",
  [Stage.TIMELINE_CAPTURE]: "timeline",
} as const;

const answers = {
  [Stage.SEGMENT_CAPTURE]: [["residential", "residential"], ["commercial", "commercial"]],
  [Stage.OWNERSHIP_CAPTURE]: [["owned", "owned"], ["rented", "rented"]],
  [Stage.TIMELINE_CAPTURE]: [["immediate", "immediate"], ["months", "within 3 months"], ["exploring", "exploring"]],
} as const;

function ResponseContent({ reply }: { reply: Reply }) {
  const { t } = useTranslation();
  if (reply.type === "calculation") return <Projection data={reply.data} />;
  if (reply.stage === Stage.COMPLETED || reply.type === "lead_captured") {
    return (
      <div className="advisor-card advisor-done">
        <CheckCircle2 size={28} aria-hidden />
        <h3>{t("advisor.done")}</h3>
        <p>{t("advisor.thanks")}</p>
      </div>
    );
  }
  if (reply.stage === Stage.CONTACT_CONFIRMATION) return null;
  if (reply.stage === Stage.CONTACT_NAME_CAPTURE || reply.stage === Stage.CONTACT_PHONE_CAPTURE) return null;
  const question = questions[reply.stage as keyof typeof questions];
  return <div className="advisor-bubble">{question ? t(`advisor.${question}`) : reply.data}</div>;
}

export default function AIAssistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale, t } = useTranslation();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [view, setView] = useState<View>("chat");
  const [resetting, setResetting] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<RequestData | null>(null);
  const [failure, setFailure] = useState<{ text: string; retry?: RequestData } | null>(null);
  const [contact, setContact] = useState<Contact>({ name: "", phone: "" });
  const dialog = useRef<HTMLDivElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const stage = turns.at(-1)?.reply.stage ?? Stage.INTENT_GATE;
  const options = answers[stage as keyof typeof answers];
  const welcome = !turns.length && !pending && !failure;
  const reviewing = stage === Stage.CONTACT_CONFIRMATION;
  const finished = stage === Stage.COMPLETED;
  const showComposer = !resetting && view === "chat" && !reviewing && !finished &&
    stage !== Stage.RESULT_PRESENTATION;

  useEffect(() => {
    if (!open) return;
    const panel = dialog.current;
    if (!panel) return;
    panel.focus({ preventScroll: true });
    // Mobile browsers shrink the visual viewport while the keyboard is open.
    const viewport = window.visualViewport;
    if (!viewport) return;
    const resize = () => {
      panel.style.setProperty("--visible-height", viewport.height + "px");
      panel.style.setProperty("--visible-top", viewport.offsetTop + "px");
    };
    resize();
    viewport.addEventListener("resize", resize);
    viewport.addEventListener("scroll", resize);
    return () => {
      viewport.removeEventListener("resize", resize);
      viewport.removeEventListener("scroll", resize);
    };
  }, [open]);

  // Keep keyboard navigation inside the panel when a selected control disappears.
  useEffect(() => {
    if (open && document.activeElement === document.body) dialog.current?.focus({ preventScroll: true });
  }, [open, view, pending, resetting]);

  useEffect(() => {
    const box = history.current;
    if (!box || !open) return;
    const latest = box.querySelector<HTMLElement>(".advisor-turn:last-child .advisor-bubble");
    if (resetting || welcome) box.scrollTop = 0;
    else if (latest && !pending && view === "chat" && !failure && stage === Stage.INTENT_GATE) {
      // Start long FAQ replies at their first line.
      box.scrollTop = latest.offsetTop - 12;
    } else box.scrollTop = box.scrollHeight;
  }, [turns, pending, open, view, failure, resetting, welcome, stage]);

  function reset() {
    setTurns([]);
    setFailure(null);
    setContact({ name: "", phone: "" });
    setView("chat");
    setInput("");
    setResetting(false);
    dialog.current?.focus();
  }

  async function send(request: RequestData) {
    if (pending) return;
    setFailure(null);
    setPending(request);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: request.message, contact: request.contact, locale, fresh: !turns.length,
        }),
      });
      if (!response.ok) {
        if (response.status === 409) setFailure({ text: t("advisor.expired") });
        else if (response.status === 400) setFailure({ text: t("advisor.invalid") });
        else setFailure({ text: t(response.status === 429 ? "advisor.limit" : "advisor.failed"), retry: request });
        return;
      }
      const reply: Reply = await response.json();
      if (!reply.type || !reply.stage) throw new Error("Invalid reply");
      if (reply.type === "lead_captured") trackInteraction({ name: "generate_lead", source: "advisor" });
      setTurns(previous => [...previous, { label: request.label, reply }]);
      if (reply.stage === Stage.COMPLETED) setContact({ name: "", phone: "" });
      setView(reply.stage === Stage.CONTACT_NAME_CAPTURE || reply.stage === Stage.CONTACT_PHONE_CAPTURE
        ? "callback" : "chat");
      setInput("");
    } catch {
      setFailure({ text: t("advisor.failed"), retry: request });
    } finally {
      window.clearTimeout(timeout);
      setPending(null);
    }
  }

  function choose(topic: Topic) {
    setFailure(null);
    if (topic === "estimate") void send({ message: "Calculate my solar savings", label: t("advisor.estimate") });
    else setView(topic);
  }

  function back() {
    setFailure(null);
    setView("chat");
  }

  function submit() {
    const text = input.trim();
    if (!text || pending) return;
    const message = text.replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x966));
    void send({ label: text, message });
  }

  function controls() {
    if (pending) return null;
    if (view === "callback") {
      return <CallbackForm initial={contact} onBack={back} onReview={details => {
        setContact(details);
        void send({ message: "Review callback details", contact: details });
      }} />;
    }
    if (view !== "chat") {
      return (
        <div className="advisor-tools">
          {view === "topics" && <Topics choose={choose} />}
          {view === "expert" && <ExpertLinks onClose={onClose} />}
          {view === "subsidy" && <>
            <div className="advisor-bubble">{t("advisor.stateHint")}</div>
            <StatePicker selected={failure?.retry?.state} onPick={(state, label) => void send({
              state,
              message: `What solar subsidies are available in ${state}?`,
              label: t("advisor.subsidyQuestion", { state: label }),
            })} />
          </>}
          <button type="button" className="advisor-back" onClick={back}>{t("advisor.back")}</button>
        </div>
      );
    }
    if (welcome) return <Topics choose={choose} />;
    if (stage === Stage.STATE_CAPTURE) return <StatePicker selected={failure?.retry?.state} onPick={(message, label) => void send({ message, label, state: message })} />;
    if (options) return (
      <div className="advisor-buttons">
        {options.map(([key, message]) => <button key={key} type="button"
          onClick={() => void send({ message, label: t(`advisor.${key}`) })}>{t(`advisor.${key}`)}</button>)}
      </div>
    );
    if (stage === Stage.RESULT_PRESENTATION || stage === Stage.CONTACT_NAME_CAPTURE || stage === Stage.CONTACT_PHONE_CAPTURE) {
      return (
        <div className="advisor-buttons">
          <button type="button" className="advisor-primary" onClick={() => setView("callback")}>{t("advisor.request")}</button>
          <button type="button" onClick={() => setView("expert")}>{t("advisor.contact")}</button>
        </div>
      );
    }
    if (reviewing) return (
      <div className="advisor-card advisor-review">
        <h3>{t("advisor.confirmTitle")}</h3>
        <p>{contact.name}<br />+91 {contact.phone}</p>
        <div className="advisor-buttons">
          <button type="button" onClick={() => void send({ message: "EDIT" })}>{t("advisor.edit")}</button>
          <button type="button" className="advisor-primary" onClick={() => void send({ message: "YES" })}>{t("advisor.confirm")}</button>
        </div>
      </div>
    );
    if (finished) return <button type="button" className="advisor-back" onClick={reset}>{t("advisor.newChat")}</button>;
  }

  return (
    <div className="advisor" data-chat-entry role="dialog" aria-labelledby="advisor-title"
      ref={dialog} hidden={!open} tabIndex={-1} onKeyDown={event => {
        if (event.key !== "Escape") return;
        if (resetting) setResetting(false);
        else onClose();
      }}>
      <div className="advisor-heading">
        <span><Sun size={23} aria-hidden /></span>
        <div>
          <h2 id="advisor-title">{t("advisor.title")} <small>AI</small></h2>
          <p>{t("advisor.identity")}</p>
        </div>
        {(!welcome || input || failure || view !== "chat") && !resetting && (
          <button type="button" disabled={!!pending} title={t("advisor.newChat")} aria-label={t("advisor.newChat")}
            onClick={() => setResetting(true)}><MessageSquarePlus size={19} aria-hidden /></button>
        )}
        <button type="button" onClick={onClose} aria-label={t("common.header.closeAdvisor")}><X size={21} aria-hidden /></button>
      </div>

      <div className="advisor-history" ref={history}>
        {resetting ? (
          <div className="advisor-card">
            <h3>{t("advisor.reset")}</h3>
            <p>{t("advisor.resetNote")}</p>
            <div className="advisor-buttons">
              <button type="button" onClick={() => setResetting(false)}>{t("advisor.cancel")}</button>
              <button type="button" className="advisor-primary" onClick={reset}>{t("advisor.clear")}</button>
            </div>
          </div>
        ) : <>
          <div role="log" aria-live="polite" aria-label={t("advisor.title")}>
            {turns.map(({ label, reply }, i) => (
              <article key={i} className="advisor-turn" data-chat-entry>
                {label && <div className="advisor-user"><span className="sr-only">{t("advisor.you")}</span>{label}</div>}
                <ResponseContent reply={reply} />
              </article>
            ))}
            {pending && <>
              {pending.label && <div className="advisor-user">{pending.label}</div>}
              <div className="advisor-wait" role="status"><span className="sr-only">{t("advisor.typing")}</span><i /><i /><i /></div>
            </>}
          </div>
          {welcome ? <Welcome>{controls()}</Welcome> : controls()}
          {failure && <div role="alert" className="advisor-failure">
            {failure.text}
            {failure.retry && <button type="button" onClick={() => failure.retry && void send(failure.retry)}>
              <RotateCcw size={15} aria-hidden />{t("advisor.retry")}
            </button>}
          </div>}
        </>}
      </div>

      {showComposer && (
        <form className="advisor-compose" onSubmit={event => { event.preventDefault(); submit(); }}>
          <div>
            {!welcome && stage === Stage.INTENT_GATE && <button type="button" disabled={!!pending}
              aria-label={t("advisor.actions")} onClick={() => setView("topics")}><Plus size={20} aria-hidden /></button>}
            <textarea rows={1} maxLength={1500} value={pending ? "" : input} readOnly={!!pending}
              inputMode={stage === Stage.BILL_CAPTURE ? "numeric" : "text"} enterKeyHint="send"
              aria-label={t("advisor.answer")} placeholder={t(stage === Stage.BILL_CAPTURE ? "advisor.amount"
                : stage === Stage.INTENT_GATE ? "advisor.placeholder" : "advisor.answer")}
              onChange={event => setInput(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  submit();
                }
              }} />
            <button type="submit" disabled={!input.trim() || !!pending} aria-label={t("advisor.send")}>
              <ArrowUp size={21} aria-hidden />
            </button>
          </div>
        </form>
      )}
      <p className="advisor-note">{t("advisor.note")}</p>
    </div>
  );
}
