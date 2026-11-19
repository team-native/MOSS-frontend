import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api/client";

const noiseLevels = [
  { value: "QUIET", label: "조용해요" },
  { value: "NORMAL", label: "보통이에요" },
  { value: "TALK", label: "대화가 가능한 분위기예요" },
];

export default function ReviewWritePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const placeId = searchParams.get("placeId");
  const [place, setPlace] = useState(null);
  const [rating, setRating] = useState("5");
  const [noiseLevel, setNoiseLevel] = useState("QUIET");
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!placeId) return undefined;

    apiRequest(`/places/${encodeURIComponent(placeId)}`)
      .then((response) => {
        if (!cancelled) setPlace(response);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "장소 정보를 불러오지 못했습니다.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placeId]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!placeId) {
      setErrorMessage("리뷰를 작성할 장소를 선택해 주세요.");
      return;
    }
    if (!content.trim()) {
      setErrorMessage("리뷰 내용을 입력해 주세요.");
      return;
    }

    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await apiRequest(`/review/places/${encodeURIComponent(placeId)}`, {
        method: "POST",
        body: {
          rating: Number(rating),
          noiseLevel,
          content: content.trim(),
          photoUrls: [],
        },
      });
      navigate(`/place/${encodeURIComponent(placeId)}`, { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "리뷰를 등록하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF9F5] px-5 py-10 text-[#18271F]">
      <section className="mx-auto max-w-2xl rounded-[24px] bg-white p-6 shadow-sm sm:p-9">
        <Link
          to={placeId ? `/place/${encodeURIComponent(placeId)}` : "/search"}
          className="text-sm font-bold text-[#4F705E] no-underline"
        >
          ← {place ? place.name : "장소로 돌아가기"}
        </Link>
        <h1 className="mt-6 text-3xl font-extrabold">리뷰 작성</h1>
        <p className="mt-2 text-sm text-[#65736B]">
          별점, 체감 소음, 리뷰 내용을 입력해 주세요.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
          <label className="flex flex-col gap-2 text-sm font-bold">
            별점
            <select
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className="h-12 rounded-xl border border-[#DCE5DD] bg-white px-4 font-normal"
            >
              {[5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5].map((value) => (
                <option key={value} value={value}>
                  {value.toFixed(1)}점
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold">
            소음 정도
            <select
              value={noiseLevel}
              onChange={(event) => setNoiseLevel(event.target.value)}
              className="h-12 rounded-xl border border-[#DCE5DD] bg-white px-4 font-normal"
            >
              {noiseLevels.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-bold">
            리뷰 내용
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              minLength={1}
              maxLength={500}
              required
              rows={7}
              placeholder="방문 경험을 500자 이내로 작성해 주세요."
              className="resize-y rounded-xl border border-[#DCE5DD] p-4 text-sm font-normal outline-none focus:border-[#29483B]"
            />
            <span className="text-right text-xs font-normal text-[#8E9B93]">
              {content.length} / 500자
            </span>
          </label>

          <p className="text-xs text-[#8E9B93]">
            사진 URL을 입력받는 API만 제공되어, 이 화면에서는 사진 첨부를 생략합니다.
          </p>

          {errorMessage && (
            <p role="alert" className="text-sm text-[#9B493F]">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !placeId}
            className="h-12 rounded-xl bg-[#29483B] font-bold text-white disabled:opacity-50"
          >
            {isSubmitting ? "등록 중..." : "리뷰 등록"}
          </button>
        </form>
      </section>
    </main>
  );
}
