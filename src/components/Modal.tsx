/**
 * StoryLoom: modal dialog.
 *
 * A native <dialog> opened with showModal(), so the browser traps focus inside it, closes it with
 * Escape, and returns focus to where it was. Clicking the backdrop closes it too.
 */

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

interface Props {
  open: boolean;
  /** The id of the heading that names the dialog. */
  labelledBy: string;
  onClose(): void;
  children: ReactNode;
}

export function Modal({ open, labelledBy, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);

  return (
    // The backdrop click only adds a way for the mouse: keyboard users close the dialog with
    // Escape, which the browser handles, so the element needs no key listener of its own
    // eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-noninteractive-element-interactions
    <dialog
      ref={dialog}
      className="modal"
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => {
        // A click on the dialog element itself, not its content, is a click on the backdrop
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {open && (
        <div className="modal-body">
          <div className="modal-heading">
            <p className="overline">StoryLoom</p>
            <button
              type="button"
              className="icon-button"
              aria-label="Close"
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
