import { useEffect, useState } from "react";
import { apiRequest } from "../../api/client";
import { businessPlacePath } from "../../api/business";

const emptyForm = {
  title: "",
  startDate: "",
  endDate: "",
  targetTimeSlots: [],
  content: "",
};

const timeSlots = [
  ["MORNING", "오전"],
  ["AFTERNOON", "오후"],
  ["EVENING", "저녁"],
  ["LATE_NIGHT", "심야"],
];

function getEventStatus(event) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(`${event.startDate}T00:00:00`);
  const end = new Date(`${event.endDate}T00:00:00`);
  if (today < start) return "예약";
  if (today > end) return "종료";
  return "진행 중";
}

function formatDate(date) {
  return date ? new Date(`${date}T00:00:00`).toLocaleDateString("ko-KR") : "";
}

export default function EventPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("전체");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadEvents() {
    const response = await apiRequest(businessPlacePath("/events"));
    setEvents(response);
  }

  useEffect(() => {
    let cancelled = false;
    async function initialize() {
      try {
        const response = await apiRequest(businessPlacePath("/events"));
        if (!cancelled) setEvents(response);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "이벤트를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    initialize();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredEvents =
    selectedFilter === "전체"
      ? events
      : events.filter((event) => getEventStatus(event) === selectedFilter);

  function startEditing(event) {
    setEditingEvent(event);
    setForm({
      title: event.title,
      startDate: event.startDate,
      endDate: event.endDate,
      targetTimeSlots: event.targetTimeSlots,
      content: event.content,
    });
  }

  function startNewEvent() {
    setEditingEvent(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await apiRequest(
        editingEvent
          ? businessPlacePath(`/events/${encodeURIComponent(editingEvent.id)}`)
          : businessPlacePath("/events"),
        {
          method: editingEvent ? "PUT" : "POST",
          body: form,
        },
      );
      await loadEvents();
      startNewEvent();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "이벤트를 저장하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteEvent(eventId) {
    if (!window.confirm("이 이벤트를 삭제하시겠습니까?")) return;
    try {
      await apiRequest(
        businessPlacePath(`/events/${encodeURIComponent(eventId)}`),
        { method: "DELETE" },
      );
      setEvents((previous) => previous.filter((event) => event.id !== eventId));
      if (editingEvent?.id === eventId) startNewEvent();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "이벤트를 삭제하지 못했습니다.",
      );
    }
  }

  function toggleTimeSlot(slot) {
    setForm((current) => ({
      ...current,
      targetTimeSlots: current.targetTimeSlots.includes(slot)
        ? current.targetTimeSlots.filter((item) => item !== slot)
        : [...current.targetTimeSlots, slot],
    }));
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] px-5 pb-16 pt-[52px] sm:px-8 lg:px-[72px]">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[10px] font-semibold text-[#527565]">
            EVENT MANAGEMENT
          </p>
          <h1 className="text-[32px] font-extrabold leading-tight text-[#1F3028]">
            이벤트 관리
          </h1>
          <p className="mt-2 text-xs text-[#829087]">
            매장 이벤트를 등록하고 관리하세요.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewEvent}
          className="rounded-xl bg-[#29483B] px-4 py-2.5 text-xs font-bold text-white"
        >
          새 이벤트 등록
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="mb-4 text-sm text-[#9B493F]">
          {errorMessage}
        </p>
      )}

      <div className="grid grid-cols-1 items-start gap-[26px] lg:grid-cols-[2fr_1fr]">
        <section className="rounded-[20px] border border-[#E1E7E0] bg-white p-4 sm:p-[18px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[17px] font-bold text-[#263B32]">등록 이벤트</h2>
            <div className="flex gap-1.5">
              {["전체", "진행 중", "예약", "종료"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  className={`rounded-full border px-3 py-1.5 text-[10px] ${
                    selectedFilter === filter
                      ? "border-[#29483B] bg-[#29483B] text-white"
                      : "border-[#E1E7E0] bg-white text-[#68766D]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
          {isLoading ? (
            <p className="py-8 text-center text-xs text-[#829087]">
              이벤트를 불러오는 중입니다.
            </p>
          ) : filteredEvents.length ? (
            <div className="flex flex-col gap-2">
              {filteredEvents.map((item) => (
                <article
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#EEF2EC] px-3 py-3 sm:px-4"
                >
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="break-keep text-[13px] font-bold text-[#263B32]">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-white px-2 py-1 text-[10px]">
                        {getEventStatus(item)}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#829087]">
                      {formatDate(item.startDate)} ~ {formatDate(item.endDate)}
                      {" · "}
                      {item.targetTimeSlots
                        .map(
                          (slot) =>
                            timeSlots.find(([value]) => value === slot)?.[1] ||
                            slot,
                        )
                        .join(", ")}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#5D6B63]">
                      {item.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      className="rounded-xl border border-[#DFE6DF] bg-white px-3 py-2 text-xs font-semibold text-[#40584B]"
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteEvent(item.id)}
                      className="rounded-xl border border-[#D6A39B] bg-white px-3 py-2 text-xs font-semibold text-[#B36D62]"
                    >
                      삭제
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-xl bg-[#EEF2EC] py-10 text-center text-xs text-[#829087]">
              등록된 이벤트가 없습니다.
            </p>
          )}
        </section>

        <section className="rounded-[20px] bg-[#EEF2EC] p-5 sm:p-6">
          <h2 className="mb-3 text-[17px] font-bold text-[#263B32]">
            {editingEvent ? "이벤트 수정" : "새 이벤트 등록"}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="text-[11px] font-bold text-[#405047]">
              이벤트 제목
              <input
                required
                minLength={2}
                maxLength={40}
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
                className="mt-2 h-[42px] w-full rounded-xl border border-[#E0E6DF] bg-white px-3 text-xs font-normal"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] font-bold text-[#405047]">
                시작일
                <input
                  required
                  type="date"
                  value={form.startDate}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, startDate: event.target.value }))
                  }
                  className="mt-2 h-[42px] w-full rounded-xl border border-[#E0E6DF] bg-white px-2 text-xs font-normal"
                />
              </label>
              <label className="text-[11px] font-bold text-[#405047]">
                종료일
                <input
                  required
                  type="date"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, endDate: event.target.value }))
                  }
                  className="mt-2 h-[42px] w-full rounded-xl border border-[#E0E6DF] bg-white px-2 text-xs font-normal"
                />
              </label>
            </div>
            <fieldset>
              <legend className="mb-2 text-[11px] font-bold text-[#405047]">
                대상 시간대
              </legend>
              <div className="flex flex-wrap gap-2">
                {timeSlots.map(([value, label]) => (
                  <label
                    key={value}
                    className="flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs"
                  >
                    <input
                      type="checkbox"
                      checked={form.targetTimeSlots.includes(value)}
                      onChange={() => toggleTimeSlot(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="text-[11px] font-bold text-[#405047]">
              이벤트 내용
              <textarea
                required
                maxLength={500}
                rows={4}
                value={form.content}
                onChange={(event) =>
                  setForm((current) => ({ ...current, content: event.target.value }))
                }
                className="mt-2 w-full resize-none rounded-xl border border-[#E0E6DF] bg-white p-3 text-xs font-normal"
              />
            </label>
            <div className="flex gap-2">
              {editingEvent && (
                <button
                  type="button"
                  onClick={startNewEvent}
                  className="h-[42px] flex-1 rounded-xl border border-[#D7E0D7] bg-white text-xs font-bold text-[#40584B]"
                >
                  취소
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting || form.targetTimeSlots.length === 0}
                className="h-[42px] flex-1 rounded-xl bg-[#29483B] text-xs font-bold text-white disabled:opacity-50"
              >
                {isSubmitting ? "저장 중..." : editingEvent ? "수정 완료" : "이벤트 등록"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
