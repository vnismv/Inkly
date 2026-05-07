"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Edit, LogOut, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/lib/supabase";
import { Note } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string | null } | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const fetchNotes = async (currentUserId: string) => {
    const { data, error: notesError } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", currentUserId)
      .order("created_at", { ascending: false });

    if (notesError) {
      setError(notesError.message);
      toast.error(notesError.message);
      return;
    }

    setNotes((data as Note[]) ?? []);
  };

  useEffect(() => {
    const init = async () => {
      const { data, error: authError } = await supabase.auth.getUser();

      if (authError || !data.user) {
        router.replace("/login");
        return;
      }

      setUser({ id: data.user.id, email: data.user.email ?? null });
      await fetchNotes(data.user.id);
      setLoading(false);
    };

    init();
  }, [router]);

  const filteredNotes = useMemo(
    () => notes.filter((note) => note.title.toLowerCase().includes(search.toLowerCase())),
    [notes, search],
  );

  const openNewModal = () => {
    setActiveNote(null);
    setDraftTitle("");
    setDraftContent("");
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (note: Note) => {
    setActiveNote(note);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setError("");
    setIsModalOpen(true);
  };

  const autoResize = () => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setSaving(true);
    setError("");

    if (!draftTitle.trim() || !draftContent.trim()) {
      setError("Title and content are required.");
      setSaving(false);
      return;
    }

    if (activeNote) {
      const { error: updateError } = await supabase
        .from("notes")
        .update({ title: draftTitle, content: draftContent })
        .eq("id", activeNote.id)
        .eq("user_id", user.id);

      if (updateError) {
        setError(updateError.message);
        toast.error(updateError.message);
        setSaving(false);
        return;
      }

      toast.success("Note updated.");
    } else {
      const { error: insertError } = await supabase.from("notes").insert({
        user_id: user.id,
        title: draftTitle,
        content: draftContent,
        created_at: new Date().toISOString(),
      });

      if (insertError) {
        setError(insertError.message);
        toast.error(insertError.message);
        setSaving(false);
        return;
      }

      toast.success("Note created.");
    }

    await fetchNotes(user.id);
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleDelete = async (noteId: string) => {
    if (!user) return;
    setError("");

    const { error: deleteError } = await supabase
      .from("notes")
      .delete()
      .eq("id", noteId)
      .eq("user_id", user.id);

    if (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
      return;
    }

    toast.success("Note deleted.");
    await fetchNotes(user.id);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out.");
    router.replace("/login");
  };

  if (loading) {
    return (
      <main className="inkly-radial-bg min-h-screen p-4 md:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="h-16 animate-pulse rounded-2xl border border-zinc-800 bg-[#141414]/90" />
          <div className="h-20 animate-pulse rounded-2xl border border-zinc-800 bg-[#141414]/90" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-2xl border border-zinc-800 bg-[#141414]/90"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="inkly-radial-bg min-h-screen pb-8">
      <nav className="sticky top-0 z-20 border-b border-zinc-900 bg-[#0A0A0A]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#A855F7]" />
            <p className="text-xl font-semibold tracking-tight text-[#FAFAFA]">Inkly</p>
          </div>
          <div className="flex items-center gap-3">
            <p className="hidden max-w-[220px] truncate text-sm text-zinc-400 sm:block">
              {user?.email ?? "No email"}
            </p>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#141414]/80 px-3 py-2 text-sm text-zinc-100 transition-all duration-300 hover:border-[#A855F7] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="mx-auto mt-8 max-w-6xl space-y-6 px-4 md:px-8">
        <header className="rounded-2xl border border-zinc-800 bg-[#141414]/85 p-5 shadow-xl shadow-black/20">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">Your Notes</h1>
              <p className="text-sm text-zinc-400">{filteredNotes.length} notes in your workspace.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes by title..."
                className="w-full rounded-2xl border border-zinc-800 bg-[#0A0A0A]/90 py-2.5 pl-10 pr-3 text-sm text-[#FAFAFA] outline-none transition-all duration-300 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/40"
              />
            </label>
            <button
              onClick={openNewModal}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#A855F7] px-4 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C084FC] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            >
              <Plus className="h-4 w-4" />
              New Note
            </button>
          </div>

          {error ? <p className="mt-3 text-sm text-[#EF4444]">{error}</p> : null}
        </header>

        {filteredNotes.length === 0 ? (
          <section className="rounded-2xl border border-zinc-800 bg-[#141414]/85 p-12 text-center">
            <p className="text-lg font-medium text-[#FAFAFA]">No notes yet ✨</p>
            <p className="mt-2 text-sm text-zinc-400">Create your first note to start writing with Inkly.</p>
            <button
              onClick={openNewModal}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#A855F7] px-5 py-2.5 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C084FC] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            >
              <Plus className="h-4 w-4" />
              Create your first note
            </button>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredNotes.map((note) => (
              <article
                key={note.id}
                className="group rounded-2xl border border-zinc-800 bg-[#141414]/85 p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="truncate text-base font-semibold text-[#FAFAFA]">{note.title}</h2>
                  <div className="flex items-center gap-1 opacity-0 transition-all duration-300 group-hover:opacity-100">
                    <button
                      onClick={() => openEditModal(note)}
                      className="rounded-lg border border-zinc-800 bg-[#0A0A0A]/80 p-1.5 text-zinc-300 transition-all duration-300 hover:border-[#A855F7] hover:text-white"
                      aria-label="Edit note"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="rounded-lg border border-zinc-800 bg-[#0A0A0A]/80 p-1.5 text-zinc-300 transition-all duration-300 hover:border-[#EF4444] hover:text-white"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 max-h-24 overflow-hidden whitespace-pre-wrap text-sm text-zinc-400">
                  {note.content.slice(0, 100)}
                  {note.content.length > 100 ? "..." : ""}
                </p>
                <p className="mt-4 text-xs text-zinc-500">
                  {new Date(note.created_at).toLocaleDateString()}
                </p>
              </article>
            ))}
          </section>
        )}
      </div>

      {isModalOpen ? (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#141414]/95 p-6 shadow-2xl shadow-black/50 transition-all duration-300">
            <h2 className="text-xl font-semibold text-[#FAFAFA]">
              {activeNote ? "Edit Note" : "New Note"}
            </h2>
            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Title"
                className="w-full rounded-2xl border border-zinc-800 bg-[#0A0A0A]/90 px-4 py-3 text-lg font-semibold text-[#FAFAFA] outline-none transition-all duration-300 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/40"
              />
              <textarea
                ref={textareaRef}
                value={draftContent}
                onChange={(e) => {
                  setDraftContent(e.target.value);
                  autoResize();
                }}
                placeholder="Write your thoughts..."
                rows={6}
                className="max-h-[50vh] min-h-[180px] w-full resize-y rounded-2xl border border-zinc-800 bg-[#0A0A0A]/90 px-4 py-3 text-sm text-zinc-200 outline-none transition-all duration-300 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/40"
              />
              {error ? <p className="text-sm text-[#EF4444]">{error}</p> : null}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-zinc-800 bg-[#0A0A0A]/80 px-4 py-2 text-sm text-zinc-200 transition-all duration-300 hover:border-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#A855F7] px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-[#C084FC] hover:shadow-[0_0_20px_rgba(168,85,247,0.3)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
