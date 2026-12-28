import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  FileText,
  Globe2,
  Menu,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

const suggestions = [
  {
    icon: Search,
    title: "Explore a topic",
    prompt: "What are the most promising breakthroughs in battery technology?",
    tint: "bg-[#e6f2ee] text-[#3d8275]",
  },
  {
    icon: Globe2,
    title: "Compare perspectives",
    prompt: "Compare the leading approaches to direct air capture.",
    tint: "bg-[#e9eef8] text-[#687fac]",
  },
  {
    icon: FileText,
    title: "Get a clear summary",
    prompt: "Summarize the latest research on sleep and memory.",
    tint: "bg-[#f5ecdf] text-[#b58a54]",
  },
];

function messageText(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part.text === "string") return part.text;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (content == null) return "The agent returned an empty response.";
  return JSON.stringify(content, null, 2);
}

function makeMessage(role, content, isError = false) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content,
    isError,
  };
}

function AssistantMark({ small = false }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl bg-[#e7f1ee] text-accent ${
        small ? "h-8 w-8 rounded-[10px]" : "h-11 w-11"
      }`}
    >
      <Sparkles size={small ? 16 : 20} strokeWidth={1.8} />
    </span>
  );
}

function App() {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messageEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const startNewChat = () => {
    if (isSending) return;
    setMessages([]);
    setQuery("");
    setSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const submitQuery = async (value = query) => {
    const trimmedQuery = value.trim();
    if (!trimmedQuery || isSending) return;

    setMessages((current) => [...current, makeMessage("user", trimmedQuery)]);
    setQuery("");
    setIsSending(true);

    try {
      const response = await fetch(`${apiUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmedQuery }),
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.error || `Request failed (${response.status})`);
      }

      setMessages((current) => [
        ...current,
        makeMessage("assistant", messageText(payload.response)),
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        makeMessage(
          "assistant",
          error.message ||
            "Could not reach the research service. Check that the backend is running.",
          true,
        ),
      ]);
    } finally {
      setIsSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuery();
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitQuery();
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f7f8fa] text-ink">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-[#e9ecef] bg-white px-5 pb-5 pt-6 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <a href="#" className="flex items-center gap-3" aria-label="Atlas home">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#1f6b60] text-white shadow-sm">
              <Compass size={21} strokeWidth={1.8} />
            </span>
            <span>
              <span className="block text-[15px] font-semibold tracking-[-0.03em]">
                atlas
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.17em] text-muted">
                research studio
              </span>
            </span>
          </a>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-muted hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={startNewChat}
          disabled={isSending}
          className="mt-9 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#1f6b60] px-4 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#19594f] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={17} />
          New research
          <span className="ml-auto rounded-md border border-white/20 px-1.5 py-0.5 text-[10px] font-medium text-white/75">
            ⌘ K
          </span>
        </button>

        <div className="mt-8 space-y-1">
          <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9aa2ab]">
            Workspace
          </p>
          <button className="flex w-full items-center gap-3 rounded-lg bg-[#f0f5f3] px-3 py-2.5 text-left text-[13px] font-medium text-[#246b60]">
            <Sparkles size={16} />
            Research assistant
          </button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#727d88] transition hover:bg-slate-50 hover:text-ink">
            <BookOpen size={16} />
            Saved research
          </button>
        </div>

        <div className="mt-8 flex-1">
          <div className="mb-3 flex items-center justify-between px-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9aa2ab]">
              Recent
            </p>
            <Clock3 size={14} className="text-[#a5adb5]" />
          </div>
          {messages.length > 0 ? (
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] text-[#66717b]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#61a293]" />
              <span className="truncate">
                {messages.find((message) => message.role === "user")?.content}
              </span>
            </div>
          ) : (
            <p className="px-3 py-2 text-[12px] leading-5 text-[#a0a8b0]">
              Your research threads will appear here.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#edf0f1] bg-[#fafbfb] p-3.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#e7f1ee] text-accent">
              <Sparkles size={13} />
            </span>
            Built for curiosity
          </div>
          <p className="mt-2 text-[11px] leading-[1.6] text-[#7d8791]">
            Search the web, follow sources, and make sense of complex topics.
          </p>
        </div>

        <button className="mt-4 flex items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-slate-50">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e7e9ef] text-[11px] font-semibold text-[#616d7d]">
            FR
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-semibold">Researcher</span>
            <span className="block text-[10px] text-muted">Personal workspace</span>
          </span>
          <ChevronDown size={15} className="text-muted" />
        </button>
      </aside>

      <main className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#e9ecef] bg-white/80 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#65717d] transition hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <p className="text-[13px] font-semibold tracking-[-0.01em]">
                Research assistant
              </p>
              <p className="mt-0.5 text-[10px] text-muted">A clearer way to explore</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#e7ece9] bg-white px-3 py-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6ca99a] opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#4b927f]" />
            </span>
            <span className="text-[10px] font-medium text-[#66756f]">Agent ready</span>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[920px] flex-1 flex-col px-4 sm:px-8">
          {messages.length === 0 ? (
            <section className="flex flex-1 flex-col justify-center pb-8 pt-10">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mx-auto w-full max-w-[690px]"
              >
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e6ebe8] bg-white px-3 py-1.5 text-[10px] font-medium text-[#65766f] shadow-[0_2px_8px_rgba(27,48,42,0.03)]">
                  <Sparkles size={13} className="text-[#438779]" />
                  Your thoughtful research companion
                </div>
                <h1 className="max-w-[620px] text-[36px] font-semibold leading-[1.12] tracking-[-0.055em] text-[#202b34] sm:text-[48px]">
                  Good questions lead
                  <br className="hidden sm:block" /> to{" "}
                  <span className="font-serif font-normal italic text-[#4c8679]">
                    better answers.
                  </span>
                </h1>
                <p className="mt-5 max-w-[520px] text-[14px] leading-7 text-[#7a858e] sm:text-[15px]">
                  Ask anything you’re curious about. Atlas searches the web and
                  brings the useful details together for you.
                </p>

                <div className="mt-10 grid gap-3 sm:grid-cols-3">
                  {suggestions.map(({ icon: Icon, title, prompt, tint }, index) => (
                    <motion.button
                      type="button"
                      key={title}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + index * 0.08, duration: 0.35 }}
                      onClick={() => submitQuery(prompt)}
                      className="group min-h-[137px] rounded-2xl border border-[#e9edef] bg-white p-4 text-left shadow-[0_3px_14px_rgba(30,46,54,0.025)] transition hover:-translate-y-0.5 hover:border-[#d7e3df] hover:shadow-soft"
                    >
                      <span className={`grid h-8 w-8 place-items-center rounded-[10px] ${tint}`}>
                        <Icon size={16} strokeWidth={1.8} />
                      </span>
                      <span className="mt-3 block text-[12px] font-semibold text-[#36424b]">
                        {title}
                      </span>
                      <span className="mt-1.5 block text-[11px] leading-[1.55] text-[#8a949c]">
                        {prompt}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </section>
          ) : (
            <section
              aria-label="Chat messages"
              className="flex-1 overflow-y-auto py-8"
            >
              <div className="mx-auto flex max-w-[690px] flex-col gap-7">
                <AnimatePresence initial={false}>
                  {messages.map((message, index) => (
                    <motion.article
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`flex gap-3.5 ${
                        message.role === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      {message.role === "assistant" && <AssistantMark small />}
                      <div
                        className={`max-w-[min(88%,620px)] ${
                          message.role === "user"
                            ? "rounded-2xl rounded-br-md bg-[#eaf0ef] px-4 py-3 text-[#293941]"
                            : "pt-1"
                        }`}
                      >
                        {message.role === "assistant" && (
                          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#75867f]">
                            Atlas
                          </p>
                        )}
                        <p
                          className={`whitespace-pre-wrap break-words text-[13px] leading-[1.8] sm:text-[14px] ${
                            message.isError
                              ? "rounded-xl border border-[#f1d8d1] bg-[#fff7f5] px-3.5 py-3 text-[#a34c3b]"
                              : message.role === "user"
                                ? ""
                                : "text-[#44515b]"
                          }`}
                        >
                          {messageText(message.content)}
                        </p>
                        {message.role === "assistant" && !message.isError && index > 0 && (
                          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#97a19f]">
                            <Check size={12} />
                            Research response
                          </div>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>

                {isSending && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3.5"
                    role="status"
                    aria-label="Researching"
                  >
                    <AssistantMark small />
                    <div className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-3 shadow-[0_2px_10px_rgba(30,46,54,0.04)]">
                      {[0, 1, 2].map((dot) => (
                        <motion.span
                          key={dot}
                          className="h-1.5 w-1.5 rounded-full bg-[#6b9b8e]"
                          animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: dot * 0.15,
                          }}
                        />
                      ))}
                      <span className="ml-1.5 text-[11px] text-[#83908d]">
                        Looking into that…
                      </span>
                    </div>
                  </motion.div>
                )}
                <div ref={messageEndRef} />
              </div>
            </section>
          )}

          <div className="sticky bottom-0 bg-[#f7f8fa] pb-5 pt-3 sm:pb-7">
            <form
              onSubmit={handleSubmit}
              className="mx-auto max-w-[690px] rounded-2xl border border-[#e2e7e8] bg-white p-2 shadow-[0_8px_28px_rgba(34,52,60,0.06)] transition focus-within:border-[#adc9c1] focus-within:shadow-[0_8px_30px_rgba(34,91,77,0.09)]"
            >
              <label className="sr-only" htmlFor="research-query">
                Ask your research question
              </label>
              <textarea
                ref={textareaRef}
                id="research-query"
                rows={2}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Ask a question or explore an idea..."
                disabled={isSending}
                className="max-h-36 min-h-[52px] w-full resize-y bg-transparent px-3 py-2.5 text-[13px] leading-6 text-[#34414a] outline-none placeholder:text-[#a0a9af] disabled:opacity-60 sm:text-[14px]"
              />
              <div className="flex items-center justify-between px-1 pb-0.5">
                <p className="pl-2 text-[10px] text-[#a0a8ad]">
                  <span className="hidden sm:inline">Search the web for a sourced answer</span>
                  <span className="sm:hidden">Web research</span>
                  <span className="mx-1.5">·</span>
                  <kbd className="font-sans">Enter</kbd> to send
                </p>
                <button
                  type="submit"
                  disabled={!query.trim() || isSending}
                  aria-label="Send research question"
                  className="grid h-9 w-9 place-items-center rounded-xl bg-[#1f6b60] text-white transition hover:bg-[#19594f] disabled:cursor-not-allowed disabled:bg-[#dfe8e5] disabled:text-[#91a49e]"
                >
                  {isSending ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : (
                    <ArrowUp size={18} strokeWidth={2.2} />
                  )}
                </button>
              </div>
            </form>
            <p className="mt-3 text-center text-[10px] text-[#a2aab0]">
              Atlas can make mistakes. Verify important information with its sources.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
