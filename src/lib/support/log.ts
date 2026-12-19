/**
 * The only way the support chat writes a log line. An event carries metadata and nothing else: there is no field for a
 * message body, an answer, an email or a phone number, so none can be passed. As a second guard every string in an
 * event still goes through redactContactDeep, which swaps any email or phone for a placeholder.
 *
 * Tests replace the sink with setSupportLogSink to check what would be written.
 */
import { redactContactDeep } from "../foundingStages";

export interface SupportLogEvent {
  event: "message_posted" | "messages_read" | "agent_answered" | "agent_handoff" | "agent_error" | "handoff_alert";
  /** The Clients row id (a record id, not a name or contact detail). */
  clientId?: string;
  author?: "client" | "basem" | "assistant";
  /** Length only. Never the text. */
  chars?: number;
  count?: number;
  /** answered by: guard | disabled | no-agent | model | filter | error | unsure */
  source?: string;
  /** A short fixed reason code such as flag-off, no-key-or-model, price-topic. */
  reason?: string;
  /** The error class name only (never its message, which could echo the prompt). */
  errorName?: string;
  /** handoff_alert: whether the email to Basem went out. */
  sent?: boolean;
}

type Sink = (e: SupportLogEvent) => void;
const defaultSink: Sink = (e) => console.log(JSON.stringify({ scope: "support", ...(redactContactDeep(e) as object) }));
let sink: Sink = defaultSink;

/** Tests only: capture events instead of printing them (null restores the default). */
export function setSupportLogSink(fn: Sink | null): void {
  sink = fn ?? defaultSink;
}

export function supportLog(e: SupportLogEvent): void {
  try {
    sink(redactContactDeep(e) as SupportLogEvent);
  } catch {
    // Logging must never break a chat message.
  }
}
