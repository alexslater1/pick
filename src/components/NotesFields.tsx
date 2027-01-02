import { useState } from "react";
import type { Tuning } from "../lib/songs.ts";
import { joinNotes, splitNotes, stringNames, type Tab } from "../lib/tab.ts";
import { TabEditor } from "./TabEditor.tsx";

interface NotesFieldsProps {
  /** What the song has already. */
  notes: string | null;
  /** The tuning chosen in the form, which names the strings. */
  tuning?: Tuning;
}

/** The part of the song form for typed notes and tab, saved as one text. */
export function NotesFields({ notes, tuning }: NotesFieldsProps) {
  const strings = stringNames(tuning);
  const [saved] = useState(() => splitNotes(notes ?? "", strings));
  const [text, setText] = useState(saved.text);
  const [tabs, setTabs] = useState(() =>
    saved.tabs.map((tab, key) => ({ ...tab, key })),
  );

  function addTab() {
    const key = Math.max(-1, ...tabs.map(({ key }) => key)) + 1;
    setTabs([...tabs, { name: "", steps: [], key }]);
  }

  function changeTab(key: number, changed: Tab) {
    setTabs(tabs.map((tab) => (tab.key === key ? { ...changed, key } : tab)));
  }

  function removeTab(key: number) {
    const tab = tabs.find((tab) => tab.key === key);
    if (tab?.steps.length && !window.confirm("Remove this tab?")) return;
    setTabs(tabs.filter((tab) => tab.key !== key));
  }

  return (
    <>
      <input
        type="hidden"
        name="notes"
        value={joinNotes({ text, tabs }, strings)}
      />
      <label>
        Notes
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Fingering, strumming pattern"
        />
      </label>
      {tabs.map(({ key, ...tab }) => (
        <TabEditor
          key={key}
          tab={tab}
          strings={strings}
          onChange={(changed) => changeTab(key, changed)}
          onRemove={() => removeTab(key)}
        />
      ))}
      <button type="button" className="quiet" onClick={addTab}>
        {tabs.length > 0 ? "Add another tab" : "Add tab"}
      </button>
    </>
  );
}
