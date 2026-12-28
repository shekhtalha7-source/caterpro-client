
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/app/context/AuthContext";
import { apiRequest } from "@/lib/api";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

interface RecommendedPackage {
  id: string;
  name: string;
  pricePerPerson: number;
  estimatedTotal: number | null;
  currency: "BDT";
}

interface AIChatResponse {
  reply: string;
  recommendedPackages: RecommendedPackage[];
}

interface AIChatRequest {
  message: string;
  eventType?: string;
  guestCount?: number;
  budget?: number;
  foodPreferences?: string[];
  history: ChatMessage[];
}

export default function AIAssistantPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Chat states
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Hello! Welcome to CaterPro AI Assistant. 🎉\n\nTell me about your event, guest count, budget and food preferences. I'll help you explore suitable catering packages!",
    },
  ]);

  const [message, setMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState("");

  // Event information
  const [eventType, setEventType] = useState("Birthday");
  const [guestCount, setGuestCount] = useState("80");
  const [budget, setBudget] = useState("40000");
  const [foodPreferences, setFoodPreferences] = useState<string[]>([
    "Chicken",
    "Biryani",
    "Dessert",
  ]);

  // Verified recommendations returned by backend
  const [recommendedPackages, setRecommendedPackages] = useState<
    RecommendedPackage[]
  >([]);

  // Authentication
  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role === "admin") {
      router.replace("/admin/dashboard");
    } else if (user.role === "cateringManager") {
      router.replace("/manager/dashboard");
    }
  }, [loading, user, router]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, chatLoading]);

  const preferenceOptions = [
    "Chicken",
    "Beef",
    "Mutton",
    "Biryani",
    "Rice",
    "Fish",
    "Vegetarian",
    "Dessert",
    "Drinks",
  ];

  const togglePreference = (preference: string) => {
    setFoodPreferences((previous) =>
      previous.includes(preference)
        ? previous.filter((item) => item !== preference)
        : [...previous, preference]
    );
  };

  const formatAmount = (amount: number) => {
    return `৳${amount.toLocaleString("en-BD")}`;
  };

  const handleSendMessage = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmedMessage = message.trim();

    if (!trimmedMessage || chatLoading) return;

    const parsedGuestCount = guestCount
      ? Number(guestCount)
      : undefined;

    const parsedBudget = budget
      ? Number(budget)
      : undefined;

    if (
      parsedGuestCount !== undefined &&
      (!Number.isInteger(parsedGuestCount) ||
        parsedGuestCount < 1 ||
        parsedGuestCount > 5000)
    ) {
      setError("Guest count must be between 1 and 5000.");
      return;
    }

    if (
      parsedBudget !== undefined &&
      (!Number.isFinite(parsedBudget) ||
        parsedBudget < 0 ||
        parsedBudget > 100000000)
    ) {
      setError("Please enter a valid budget.");
      return;
    }

    setError("");
    setChatLoading(true);

    const previousHistory = messages.slice(1);

    const userMessage: ChatMessage = {
      role: "user",
      text: trimmedMessage,
    };

    setMessages((previous) => [...previous, userMessage]);
    setMessage("");

    const requestBody: AIChatRequest = {
      message: trimmedMessage,
      eventType: eventType || undefined,
      guestCount: parsedGuestCount,
      budget: parsedBudget,
      foodPreferences,
      history: previousHistory,
    };

    try {
      const result = await apiRequest<AIChatResponse>(
        "/ai/chat",
        {
          method: "POST",
          body: requestBody,
        }
      );

      const assistantMessage: ChatMessage = {
        role: "model",
        text: result.reply,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

      setRecommendedPackages(
        Array.isArray(result.recommendedPackages)
          ? result.recommendedPackages
          : []
      );
    } catch (err) {
      // Remove the optimistic user message if the request fails.
      setMessages((previous) => previous.slice(0, -1));

      setMessage(trimmedMessage);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to contact the AI assistant. Please try again."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleNewChat = () => {
    if (chatLoading) return;

    setMessages([
      {
        role: "model",
        text: "Hello! Welcome to CaterPro AI Assistant. 🎉\n\nTell me about your event and I'll help you find suitable catering packages.",
      },
    ]);

    setRecommendedPackages([]);
    setError("");
    setMessage("");
  };

  // Loading and redirect screen
  if (loading || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#071C16] text-white">
        Loading AI Assistant...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#071C16] text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-[#0D2920] px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link
            href="/customer/dashboard"
            className="text-2xl font-bold text-[#D9B76E]"
          >
            CaterPro.
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/customer/dashboard"
              className="text-sm text-gray-300 transition hover:text-[#D9B76E]"
            >
              Dashboard
            </Link>

            <Link
              href="/customer/bookings"
              className="hidden text-sm text-gray-300 transition hover:text-[#D9B76E] sm:block"
            >
              My Bookings
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Page heading */}
        <section className="mb-8">
          <p className="text-sm font-semibold tracking-[0.2em] text-[#D9B76E]">
            CATERPRO INTELLIGENCE
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">
                AI Catering Assistant
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">
                Plan your event, explore suitable packages and
                get catering suggestions using our AI assistant.
              </p>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              disabled={chatLoading}
              className="rounded-lg border border-[#D9B76E]/50 px-5 py-3 text-sm font-semibold text-[#D9B76E] transition hover:bg-[#D9B76E]/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              + New Chat
            </button>
          </div>
        </section>

        <div className="grid items-start gap-7 lg:grid-cols-[340px_1fr]">
          {/* Event details sidebar */}
          <aside className="rounded-2xl border border-white/10 bg-[#0D2920] p-6">
            <h2 className="text-xl font-bold">
              Event Details
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Tell us about your upcoming event.
            </p>

            <div className="mt-6 space-y-5">
              {/* Event type */}
              <div>
                <label
                  htmlFor="eventType"
                  className="mb-2 block text-sm font-semibold"
                >
                  Event Type
                </label>

                <select
                  id="eventType"
                  value={eventType}
                  onChange={(event) =>
                    setEventType(event.target.value)
                  }
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76E]"
                >
                  <option value="Birthday">Birthday</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Corporate Event">
                    Corporate Event
                  </option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Family Gathering">
                    Family Gathering
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Guest count */}
              <div>
                <label
                  htmlFor="guestCount"
                  className="mb-2 block text-sm font-semibold"
                >
                  Estimated Guests
                </label>

                <input
                  id="guestCount"
                  type="number"
                  min="1"
                  max="5000"
                  value={guestCount}
                  onChange={(event) =>
                    setGuestCount(event.target.value)
                  }
                  placeholder="e.g. 80"
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76E]"
                />
              </div>

              {/* Budget */}
              <div>
                <label
                  htmlFor="budget"
                  className="mb-2 block text-sm font-semibold"
                >
                  Total Budget (BDT)
                </label>

                <input
                  id="budget"
                  type="number"
                  min="0"
                  value={budget}
                  onChange={(event) =>
                    setBudget(event.target.value)
                  }
                  placeholder="e.g. 40000"
                  className="w-full rounded-lg border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none focus:border-[#D9B76E]"
                />
              </div>

              {/* Food preferences */}
              <div>
                <p className="mb-3 text-sm font-semibold">
                  Food Preferences
                </p>

                <div className="flex flex-wrap gap-2">
                  {preferenceOptions.map((preference) => {
                    const selected =
                      foodPreferences.includes(preference);

                    return (
                      <button
                        key={preference}
                        type="button"
                        onClick={() =>
                          togglePreference(preference)
                        }
                        className={`rounded-full border px-3 py-2 text-xs font-medium transition ${
                          selected
                            ? "border-[#D9B76E] bg-[#D9B76E]/15 text-[#D9B76E]"
                            : "border-white/10 bg-[#071C16] text-gray-400 hover:border-[#D9B76E]/50"
                        }`}
                      >
                        {selected ? "✓ " : ""}
                        {preference}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-[#D9B76E]/20 bg-[#071C16] p-4">
                <p className="text-xs leading-5 text-gray-400">
                  Your event details are sent to the backend
                  to help the AI find suitable packages.
                  Package prices are verified using CaterPro
                  database information.
                </p>
              </div>
            </div>
          </aside>

          {/* Chat section */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0D2920]">
            {/* Chat header */}
            <div className="flex items-center gap-4 border-b border-white/10 px-5 py-5 sm:px-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D9B76E]/15 text-2xl">
                ✨
              </div>

              <div>
                <h2 className="font-bold">
                  CaterPro AI
                </h2>

                <p className="mt-1 text-xs text-green-400">
                  Catering Assistant
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="h-[480px] space-y-5 overflow-y-auto p-5 sm:p-7">
              {messages.map((chatMessage, index) => {
                const isUser =
                  chatMessage.role === "user";

                return (
                  <div
                    key={`${index}-${chatMessage.role}`}
                    className={`flex ${
                      isUser
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                        isUser
                          ? "rounded-br-sm bg-[#D9B76E] text-[#071C16]"
                          : "rounded-bl-sm border border-white/10 bg-[#071C16] text-gray-200"
                      }`}
                    >
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider opacity-60">
                        {isUser ? "You" : "CaterPro AI"}
                      </p>

                      <p className="whitespace-pre-wrap text-sm leading-7">
                        {chatMessage.text}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Loading indicator */}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-[#071C16] px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#D9B76E]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#D9B76E] [animation-delay:150ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#D9B76E] [animation-delay:300ms]" />
                      <span className="ml-2 text-xs text-gray-400">
                        AI is thinking...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Error message */}
            {error && (
              <div className="mx-5 mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Message form */}
            <form
              onSubmit={handleSendMessage}
              className="border-t border-white/10 p-5 sm:p-6"
            >
              <div className="flex items-end gap-3">
                <textarea
                  value={message}
                  onChange={(event) =>
                    setMessage(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  rows={2}
                  maxLength={2000}
                  placeholder="Ask about catering packages, menus or your event..."
                  disabled={chatLoading}
                  className="min-h-[55px] flex-1 resize-none rounded-xl border border-white/10 bg-[#071C16] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#D9B76E] disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={chatLoading || !message.trim()}
                  className="rounded-xl bg-[#D9B76E] px-5 py-4 font-bold text-[#071C16] transition hover:bg-[#E8C985] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Send
                </button>
              </div>

              <p className="mt-3 text-center text-xs text-gray-500">
                AI responses may need confirmation from the
                CaterPro team.
              </p>
            </form>
          </section>
        </div>

        {/* Recommended packages */}
        <section className="mt-10">
          <div className="mb-6">
            <p className="text-sm font-semibold tracking-widest text-[#D9B76E]">
              DATABASE VERIFIED
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Matching Packages
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Packages selected by AI and verified against
             <h2>CaterPro&apos;s available package data</h2>
            </p>
          </div>

          {recommendedPackages.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0D2920] p-7 text-center">
              <div className="text-3xl">🍽️</div>

              <h3 className="mt-3 font-semibold">
                No matching packages yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Tell the AI about your event to explore
                suitable packages.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-2xl border border-[#D9B76E]/20 bg-[#0D2920] p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                      Available
                    </span>

                    <span className="text-xl">🍽️</span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {pkg.name}
                  </h3>

                  <div className="mt-5 space-y-3">
                    <div>
                      <p className="text-xs text-gray-400">
                        Price per person
                      </p>

                      <p className="mt-1 font-semibold text-[#D9B76E]">
                        {formatAmount(pkg.pricePerPerson)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-400">
                        Estimated base package total
                      </p>

                      <p className="mt-1 text-xl font-bold text-[#D9B76E]">
                        {pkg.estimatedTotal !== null
                          ? formatAmount(pkg.estimatedTotal)
                          : "Guest count required"}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-gray-500">
                    Estimate only. Final booking price and
                    additional charges must be confirmed.
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Footer note */}
        <div className="mt-10 text-center">
          <Link
            href="/customer/dashboard"
            className="text-sm text-[#D9B76E] hover:underline"
          >
            ← Back to Customer Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
