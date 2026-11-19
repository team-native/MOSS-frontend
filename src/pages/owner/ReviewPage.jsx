import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../api/client";
import { getBusinessPlaceId } from "../../api/business";

const filters = [
  ["ALL", "전체"],
  ["UNANSWERED", "답글 필요"],
  ["ANSWERED", "답글 완료"],
];

export default function ReviewPage() {
  const [placeId, setPlaceId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [reply, setReply] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function loadReviews(id, activeFilter = filter) {
    const params = new URLSearchParams({
      placeId: id,
      filter: activeFilter,
      page: "0",
      size: "100",
    });
    const response = await apiRequest(`/business/reviews?${params}`);
    setReviews(response.reviews);
    const nextSelected =
      response.reviews.find((review) => review.id === selectedId) ||
      response.reviews[0];
    setSelectedId(nextSelected?.id || "");
    setReply(nextSelected?.reply?.content || "");
  }

  useEffect(() => {
    let cancelled = false;
    async function initialize() {
      try {
        const id = getBusinessPlaceId();
        if (!cancelled) setPlaceId(id);
        const params = new URLSearchParams({
          placeId: id,
          filter,
          page: "0",
          size: "100",
        });
        const response = await apiRequest(`/business/reviews?${params}`);
        if (cancelled) return;
        setReviews(response.reviews);
        setSelectedId(response.reviews[0]?.id || "");
        setReply(response.reviews[0]?.reply?.content || "");
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "리뷰를 불러오지 못했습니다.",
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
  }, [filter]);

  const visibleReviews = useMemo(
    () =>
      [...reviews].sort((a, b) =>
        sort === "newest"
          ? new Date(b.createdAt) - new Date(a.createdAt)
          : new Date(a.createdAt) - new Date(b.createdAt),
      ),
    [reviews, sort],
  );
  const selectedReview = reviews.find((review) => review.id === selectedId);
  const unansweredCount = reviews.filter((review) => !review.reply).length;

  async function submitReply(event) {
    event.preventDefault();
    if (!selectedReview || !reply.trim()) {
      setErrorMessage("답글 내용을 입력해 주세요.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await apiRequest(
        `/business/reviews/${encodeURIComponent(selectedReview.id)}/reply`,
        {
          method: selectedReview.reply ? "PUT" : "POST",
          body: { content: reply.trim() },
        },
      );
      setMessage(selectedReview.reply ? "답글을 수정했습니다." : "답글을 등록했습니다.");
      try {
        await loadReviews(placeId);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? `답글은 저장했지만 목록을 새로고침하지 못했습니다: ${error.message}`
            : "답글은 저장했지만 목록을 새로고침하지 못했습니다.",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "답글을 저장하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteReply() {
    if (!selectedReview?.reply) return;
    if (!window.confirm("답글을 삭제하시겠습니까?")) return;
    try {
      await apiRequest(
        `/business/reviews/${encodeURIComponent(selectedReview.id)}/reply`,
        { method: "DELETE" },
      );
      setReply("");
      setMessage("답글을 삭제했습니다.");
      try {
        await loadReviews(placeId);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? `답글은 삭제했지만 목록을 새로고침하지 못했습니다: ${error.message}`
            : "답글은 삭제했지만 목록을 새로고침하지 못했습니다.",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "답글을 삭제하지 못했습니다.",
      );
    }

  }

  function selectReview(review) {
    setSelectedId(review.id);
    setReply(review.reply?.content || "");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] bg-[#F7F5EE] px-5 pb-16 pt-[52px] sm:px-8 lg:px-[72px]">
      <div className="mb-6">
        <p className="text-[10px] font-semibold text-[#527565]">REVIEW MANAGEMENT</p>
        <h1 className="text-[32px] font-extrabold text-[#1F3028]">리뷰 관리</h1>
        <p className="mt-2 text-xs text-[#829087]">
          방문자 리뷰를 확인하고 답글을 관리할 수 있습니다.
        </p>
      </div>

      {message && (
        <p role="status" className="mb-4 text-sm text-[#29483B]">
          {message}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mb-4 text-sm text-[#9B493F]">
          {errorMessage}
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[
          ["리뷰", reviews.length],
          ["답글 필요", unansweredCount],
          ["평균 별점", reviews.length
            ? (
                reviews.reduce((sum, review) => sum + Number(review.rating), 0) /
                reviews.length
              ).toFixed(1)
            : "0.0"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[18px] border border-[#E5E9E3] bg-white p-4"
          >
            <p className="text-xl font-bold text-[#263B32]">{value}</p>
            <p className="text-[10px] text-[#829087]">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[0.95fr_1.8fr]">
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-[#263B32]">매장 리뷰</h2>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-full border border-[#E1E7E0] bg-white px-3 py-1.5 text-[10px]"
            >
              <option value="newest">최신순</option>
              <option value="oldest">오래된순</option>
            </select>
          </div>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {filters.map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className={`rounded-full border px-3 py-1.5 text-[10px] ${
                  filter === value
                    ? "border-[#29483B] bg-[#29483B] text-white"
                    : "border-[#E1E7E0] bg-white text-[#68766D]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {isLoading ? (
            <p className="py-6 text-sm text-[#829087]">리뷰를 불러오는 중입니다.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {visibleReviews.map((review) => (
                <button
                  key={review.id}
                  onClick={() => selectReview(review)}
                  className={`rounded-xl border p-3 text-left transition ${
                    selectedId === review.id
                      ? "border-[#29483B] bg-[#EEF2EC]"
                      : "border-[#E1E7E0] bg-white hover:bg-[#F5F7F3]"
                  }`}
                >
                  <div className="mb-2 flex justify-between gap-2">
                    <span className="text-xs font-bold text-[#263B32]">
                      이용자
                    </span>
                    <span className="text-[10px] font-semibold text-[#E99A3C]">
                      ★ {Number(review.rating).toFixed(1)}
                    </span>
                  </div>
                  <p className="mb-3 line-clamp-2 text-[10px] text-[#718078]">
                    {review.content}
                  </p>
                  <div className="flex justify-between text-[9px] text-[#829087]">
                    <time>
                      {new Date(review.createdAt).toLocaleDateString("ko-KR")}
                    </time>
                    <span>{review.reply ? "답글 완료" : "답글 필요"}</span>
                  </div>
                </button>
              ))}
              {visibleReviews.length === 0 && !isLoading && (
                <p className="rounded-xl bg-white p-6 text-center text-xs text-[#829087]">
                  해당하는 리뷰가 없습니다.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="rounded-[22px] border border-[#E1E7E0] bg-white p-5 sm:p-7">
          {selectedReview ? (
            <>
              <h2 className="mb-4 text-xl font-bold text-[#263B32]">리뷰 상세</h2>
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#DDE5DD] pb-5">
                <div>
                  <p className="text-sm font-bold text-[#263B32]">
                    {selectedReview.placeName}
                  </p>
                  <p className="mt-1 text-xs text-[#829087]">
                    {new Date(selectedReview.createdAt).toLocaleDateString("ko-KR")}
                    {" · "}소음: {selectedReview.noiseLevel}
                  </p>
                </div>
                <span className="text-lg font-bold text-[#E99A3C]">
                  ★ {Number(selectedReview.rating).toFixed(1)}
                </span>
              </div>
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#65766C]">
                {selectedReview.content}
              </p>
              {selectedReview.photoUrls?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedReview.photoUrls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#29483B] underline"
                    >
                      리뷰 사진
                    </a>
                  ))}
                </div>
              )}
              <form onSubmit={submitReply} className="mt-7 border-t border-[#DDE5DD] pt-5">
                <label
                  htmlFor="ownerReply"
                  className="mb-2 block text-xs font-bold text-[#405047]"
                >
                  업주 답글
                </label>
                <textarea
                  id="ownerReply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value.slice(0, 500))}
                  maxLength={500}
                  rows={4}
                  className="w-full resize-none rounded-xl border border-[#E0E6DF] p-3 text-xs leading-relaxed outline-none focus:border-[#29483B]"
                  placeholder="리뷰에 대한 답글을 작성해 주세요."
                />
                <p className="mt-2 text-[10px] text-[#91A096]">{reply.length} / 500자</p>
                <div className="mt-4 flex justify-end gap-2">
                  {selectedReview.reply && (
                    <button
                      type="button"
                      onClick={deleteReply}
                      className="rounded-xl border border-[#D6A39B] px-4 py-2.5 text-xs font-bold text-[#B36D62]"
                    >
                      답글 삭제
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-[#29483B] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "저장 중..."
                      : selectedReview.reply
                        ? "답글 수정"
                        : "답글 등록"}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-[#829087]">
              답글을 관리할 리뷰를 선택해 주세요.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
