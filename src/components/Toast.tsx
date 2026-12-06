/**
 * StoryLoom: messages.
 *
 * One short message at a time at the bottom of the screen: a hint, a confirmation, or what happened
 * in the story. It stays longer the longer it is, then disappears, and it is announced to screen
 * readers. While a conversation is open the message waits, so it never covers the dialogue.
 */

import { Sparkles, X } from "lucide-react";
import { useEffect } from "react";
import { useStudio } from "../app/StudioProvider";

/** Long enough to read: at least 5.5 seconds, plus about 60 ms per character past the first 90. */
const visibleFor = (text: string) => 5500 + Math.max(0, text.length - 90) * 60;

export function Toast() {
  const { workspace, session, dismissMessage } = useStudio();
  const message = workspace.toast || session.message;
  const hidden = !message || !!session.active;

  useEffect(() => {
    if (hidden) return;
    const timer = setTimeout(dismissMessage, visibleFor(message));
    return () => clearTimeout(timer);
  }, [message, hidden, dismissMessage]);

  return (
    <div className="toast-region" role="status">
      {!hidden && (
        <div className="toast">
          <Sparkles size={15} aria-hidden="true" />
          <span>{message}</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Dismiss message"
            onClick={dismissMessage}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
