import type { CSSProperties } from "react";
import { Send } from "lucide-react";

/** Public handle of the CareerOS Assistant bot on Telegram. */
export const ASSISTANT_BOT = "CareerOSPABot";

interface ChatLine {
  from: "student" | "bot";
  text: string;
}

/** Real replies from the bot: a catalog command, then a question for the Career Agent. */
const CHAT: ChatLine[] = [
  { from: "student", text: "/hackathons college" },
  {
    from: "bot",
    text: "Hackathons and competitions for college students:\n1. Smart India Hackathon\n2. Major League Hacking\n3. Kaggle Competitions\nEach with its official link.",
  },
  { from: "student", text: "Which hackathons should a first-year B.Tech CSE student try?" },
  {
    from: "bot",
    text: "Start with beginner-friendly ones: MLH weekend hackathons and Unstop's college competitions. Type /hackathons for more.",
  },
];

/** A phone with a short Telegram conversation; messages arrive as it scrolls into view. */
export function TelegramTeaser() {
  return (
    <figure className="mx-auto w-full max-w-[19rem]">
      <div className="chat-phone rounded-[2.5rem] bg-ink-50 p-2.5 shadow-[0_30px_60px_-25px_rgba(20,15,5,0.6)]">
        <div className="overflow-hidden rounded-[2rem] bg-[#d5e2cb]">
          <div className="flex items-center gap-3 bg-surface px-4 pt-6 pb-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-ink-950">
              <Send className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink-50">CareerOS Assistant</span>
              <span className="block text-xs text-ink-400">bot</span>
            </span>
          </div>
          <ol className="flex flex-col gap-2 px-3 py-4" aria-label="Example conversation">
            {CHAT.map((line, i) => (
              <li
                key={line.text}
                style={{ "--i": i } as CSSProperties}
                className={`chat-message max-w-[85%] rounded-2xl px-3 py-2 text-[13px] leading-snug whitespace-pre-line shadow-sm ${
                  line.from === "student"
                    ? "self-end rounded-br-md bg-[#eefbe0] text-ink-50"
                    : "self-start rounded-bl-md bg-surface text-ink-50"
                }`}
              >
                <span className="sr-only">{line.from === "student" ? "Student: " : "Bot: "}</span>
                {line.text}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-sm text-ink-300">
        Ask from your phone, too.{" "}
        <a
          href={`https://t.me/${ASSISTANT_BOT}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-300 underline decoration-marigold-400 decoration-2 underline-offset-4 hover:text-brand-200"
        >
          Chat with @{ASSISTANT_BOT}
          <span className="sr-only"> on Telegram (opens in new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
