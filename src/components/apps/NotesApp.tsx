import React, { useState } from 'react';
import { ArrowLeft, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { MaterialPalette, NoteItem } from '../../types/os';

interface NotesAppProps {
  isDark: boolean;
  palette: MaterialPalette;
  notes: NoteItem[];
  onSaveNote: (note: NoteItem) => void;
  onDeleteNote: (id: string) => void;
  onTogglePin: (id: string) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({
  isDark,
  palette,
  notes,
  onSaveNote,
  onDeleteNote,
  onTogglePin,
}) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [search, setSearch] = useState('');
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);

  const filtered = notes
    .filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const getTintBg = (tint: NoteItem['tint']) => {
    if (tint === 'sage') return isDark ? '#1D2E24' : '#DCECE1';
    if (tint === 'amber') return isDark ? '#322914' : '#F8ECC9';
    if (tint === 'sky') return isDark ? '#19293A' : '#DCEAF8';
    return tokens.surfaceContainer;
  };

  if (editingNote) {
    return (
      <div
        className="h-full flex flex-col px-4 pt-2 pb-6"
        style={{ color: tokens.onSurface }}
      >
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => {
              if (editingNote.title.trim() || editingNote.content.trim()) {
                onSaveNote({
                  ...editingNote,
                  title: editingNote.title.trim() || 'Untitled Note',
                  updatedAt: 'Just now',
                });
              }
              setEditingNote(null);
            }}
            className="flex items-center gap-1.5 text-sm font-medium px-2 py-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
            Save &amp; Back
          </button>

          <div className="flex items-center gap-1.5">
            {(['default', 'sage', 'amber', 'sky'] as NoteItem['tint'][]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEditingNote({ ...editingNote, tint: t })}
                className={`w-5 h-5 rounded-full border ${
                  editingNote.tint === t ? 'ring-2 ring-offset-1 ring-current' : ''
                }`}
                style={{ backgroundColor: getTintBg(t), borderColor: tokens.outline }}
                aria-label={`Color ${t}`}
              />
            ))}
          </div>
        </div>

        <input
          type="text"
          value={editingNote.title}
          onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
          placeholder="Note title"
          className="text-xl font-display font-bold bg-transparent focus:outline-none mb-3"
        />

        <textarea
          value={editingNote.content}
          onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
          placeholder="Start writing..."
          className="flex-1 w-full bg-transparent text-sm leading-relaxed resize-none focus:outline-none"
        />
      </div>
    );
  }

  return (
    <div
      className="h-full relative flex flex-col px-4 pt-2 pb-6"
      style={{ color: tokens.onSurface }}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Keep Notes</h1>
          <p className="text-xs" style={{ color: tokens.onSurfaceVariant }}>
            {notes.length} notes saved locally
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditingNote({
              id: `note-${Date.now()}`,
              title: '',
              content: '',
              updatedAt: 'Just now',
              pinned: false,
              tint: 'default',
            })
          }
          className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm transition-transform active:scale-90"
          style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
          aria-label="New note"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search Bar */}
      <div
        className="flex items-center gap-2 px-3.5 py-2.5 rounded-full border mb-3"
        style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
      >
        <Search className="w-4 h-4 shrink-0" style={{ color: tokens.onSurfaceVariant }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your notes..."
          className="flex-1 bg-transparent text-xs focus:outline-none"
        />
      </div>

      {/* Notes Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-2.5 pb-6">
        {filtered.map((note) => (
          <div
            key={note.id}
            onClick={() => setEditingNote(note)}
            className="rounded-[22px] p-4 border cursor-pointer transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: getTintBg(note.tint),
              borderColor: tokens.outline,
            }}
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold leading-snug">{note.title}</h3>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePin(note.id);
                  }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                    note.pinned ? 'bg-black/10 dark:bg-white/15' : 'opacity-50 hover:opacity-100'
                  }`}
                  aria-label="Pin note"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteNote(note.id);
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center opacity-50 hover:opacity-100 hover:text-rose-500"
                  aria-label="Delete note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p
              className="text-xs leading-relaxed line-clamp-3"
              style={{ color: tokens.onSurfaceVariant }}
            >
              {note.content}
            </p>
            <p className="text-[10px] mt-2 opacity-60">{note.updatedAt}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
