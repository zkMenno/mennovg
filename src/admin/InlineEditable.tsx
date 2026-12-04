import { ReactNode, useEffect, useRef, useState } from 'react';
import { useContent } from '../data/contentStore';
import './admin.css';

interface InlineEditableProps {
  value: string;
  onSave: (next: string) => void | Promise<void>;
  multiline?: boolean;
  label?: string;
  children: ReactNode;
}

/**
 * Wraps any text node so that when Admin Edit Mode is ON, a subtle edit button appears
 * right beside it to edit the text in place and save directly to the server.
 * When not logged in or Edit Mode is OFF, renders children directly with zero overhead.
 */
export function InlineEditable({ value, onSave, multiline = false, label = 'Edit text', children }: InlineEditableProps) {
  const { isAdmin, editMode } = useContent();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  if (!isAdmin || !editMode) {
    return <>{children}</>;
  }

  const commit = async () => {
    const trimmed = draft.trim();
    setEditing(false);
    if (trimmed && trimmed !== value) {
      await onSave(trimmed);
    }
  };

  if (editing) {
    return (
      <span className="inline-edit-form" onClick={(e) => e.stopPropagation()}>
        {multiline ? (
          <textarea
            ref={(el) => {
              inputRef.current = el;
            }}
            className="inline-edit-input inline-edit-input--multi"
            value={draft}
            rows={3}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setEditing(false);
                setDraft(value);
              } else if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                void commit();
              }
            }}
          />
        ) : (
          <input
            ref={(el) => {
              inputRef.current = el;
            }}
            type="text"
            className="inline-edit-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setEditing(false);
                setDraft(value);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                void commit();
              }
            }}
          />
        )}
        <span className="inline-edit-actions">
          <button type="button" className="inline-edit-btn inline-edit-btn--save" onClick={() => void commit()}>
            Save
          </button>
          <button
            type="button"
            className="inline-edit-btn"
            onClick={() => {
              setEditing(false);
              setDraft(value);
            }}
          >
            Cancel
          </button>
        </span>
      </span>
    );
  }

  return (
    <span className="inline-edit-wrap">
      {children}
      <button
        type="button"
        className="inline-edit-trigger"
        title={label}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          setDraft(value);
          setEditing(true);
        }}
      >
        ✏️
      </button>
    </span>
  );
}
