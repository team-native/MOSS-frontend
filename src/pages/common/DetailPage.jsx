import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest, getAssetUrl } from "../../api/client";

// --- SVG 아이콘 ---
function StarIcon({ className = "w-4 h-4 text-amber-400" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}

function MapPinIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.2"
    >
      <path d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  );
}

function HeartIcon({ className = "w-4 h-4", filled = false }) {
  return (
    <svg
      className={className}
      fill={filled ? "currentColor" : "none"}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

function CloseIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9l-6 6M9 9l6 6" />
    </svg>
  );
}

function ModalStarIcon({
  className = "w-7 h-7",
  fill = "none",
  stroke = "currentColor",
}) {
  return (
    <svg
      className={className}
      fill={fill}
      viewBox="0 0 24 24"
      stroke={stroke}
      strokeWidth="1.8"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function CheckIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

// --- 모달 컴포넌트 ---
function InternalReviewWriteModal({ placeId, placeName, onClose, onSubmitted }) {
  const [rating, setRating] = useState(4);
  const [hoverRating, setHoverRating] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState("QUIET");
  const [reviewText, setReviewText] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const noiseOptions = [
    { id: "QUIET", label: "매우 조용해요 (집중 전용 스터디존 수준)" },
    { id: "NORMAL", label: "적당히 보통이에요 (백색소음 / 무소음 타이핑)" },
    {
      id: "TALK",
      label: "조금 소란스러워요 (카페 음악 / 일상적인 대화 가능)",
    },
  ];

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await apiRequest(`/review/places/${encodeURIComponent(placeId)}`, {
        method: "POST",
        body: {
          rating,
          noiseLevel,
          content: reviewText.trim(),
          photoUrls: [],
        },
      });
      await onSubmitted();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "리뷰를 등록하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans text-[#1A2920]">
      <div className="w-full max-w-[480px] bg-white rounded-[28px] shadow-xl border border-[#E2E8E4] overflow-hidden flex flex-col my-auto max-h-[90vh]">
        <header className="relative flex items-center justify-center px-6 py-5 border-b border-[#F0F4F1]">
          <button
            onClick={onClose}
            className="absolute left-6 text-[#5D6B63] hover:text-[#1A2920]"
          >
            <CloseIcon className="w-6 h-6" />
          </button>
          <h1 className="text-[18px] font-bold tracking-tight">리뷰 쓰기</h1>
        </header>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-7 overflow-y-auto"
        >
          <div>
            <h2 className="text-[22px] font-black tracking-tight">
              {placeName}
            </h2>
            <p className="mt-1 text-[13px] text-[#5D6B63]">
              공부하는 사람들을 위해 조용하고 진솔한 경험을 남겨주세요
            </p>
          </div>

          <div className="text-center pt-2 pb-1">
            <p className="text-[15px] font-bold text-[#1A2920] mb-3">
              공부 환경은 어떠셨나요?
            </p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1"
                  >
                    <ModalStarIcon
                      className={`w-8 h-8 ${isFilled ? "text-[#EAA850]" : "text-[#DCDFD9]"}`}
                      fill={isFilled ? "#EAA850" : "none"}
                      stroke={isFilled ? "#EAA850" : "#DCDFD9"}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[14px] font-bold text-[#EAA850]">
              {hoverRating || rating}점 / 5점
            </p>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-[#1A2920] mb-3">
              소음 정도가 어느 정도였나요?
            </h3>
            <div className="space-y-2.5">
              {noiseOptions.map((option) => (
                <label
                  key={option.id}
                  onClick={() => setNoiseLevel(option.id)}
                  className={`flex items-center justify-between p-4 rounded-[16px] border cursor-pointer ${noiseLevel === option.id ? "bg-[#EEF4F0] border-[#29483B] text-[#29483B]" : "bg-[#FAF9F5] border-transparent text-[#5D6B63]"}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full ${noiseLevel === option.id ? "bg-[#29483B]" : "bg-[#C4C9C5]"}`}
                    />
                    <span className="text-[13px] font-semibold">
                      {option.label}
                    </span>
                  </div>
                  {noiseLevel === option.id && (
                    <CheckIcon className="w-5 h-5 text-[#29483B]" />
                  )}
                </label>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-[15px] font-bold text-[#1A2920] mb-3">
              상세 후기 작성
            </h3>
            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="w-full p-4 rounded-[18px] border border-[#E2E8E4] bg-[#FAF9F5] text-[14px] focus:outline-none focus:bg-white resize-none"
            />
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-[#9B493F]">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-[18px] bg-[#3D3533] hover:bg-[#2A2423] text-white font-bold text-[16px] disabled:opacity-50"
          >
            {isSubmitting ? "등록 중..." : "리뷰 등록하기"}
          </button>
        </form>
      </div>
    </div>
  );
}

// --- 메인 상세 페이지 ---
export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState(null);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadReviews() {
    try {
      const response = await apiRequest(
        `/review/places/${encodeURIComponent(id)}?page=0&size=20`,
      );
      setReviewSummary(response);
      setReviews(
        response.reviews.map((review) => ({
          id: review.id,
          user: "이용자",
          rating: Number(review.rating).toFixed(1),
          date: new Date(review.createdAt).toLocaleDateString("ko-KR"),
          content: review.content,
          reply: review.businessReply?.content ?? "",
        })),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "리뷰를 새로고침하지 못했습니다.",
      );
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadDetail() {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const [placeResponse, reviewResponse, productResponse, photoResponse] =
          await Promise.all([
            apiRequest(`/places/${encodeURIComponent(id)}`),
            apiRequest(`/review/places/${encodeURIComponent(id)}?page=0&size=20`),
            apiRequest(`/places/${encodeURIComponent(id)}/products`),
            apiRequest(`/places/${encodeURIComponent(id)}/photos`),
          ]);

        if (cancelled) return;
        setPlace(placeResponse);
        setIsLiked(placeResponse.favorited);
        setReviewSummary(reviewResponse);
        setReviews(
          reviewResponse.reviews.map((review) => ({
            id: review.id,
            user: "이용자",
            rating: Number(review.rating).toFixed(1),
            date: new Date(review.createdAt).toLocaleDateString("ko-KR"),
            content: review.content,
            reply: review.businessReply?.content ?? "",
          })),
        );
        setProducts(productResponse);
        setPhotos([
          photoResponse.representativePhoto,
          ...photoResponse.photos,
        ].filter(Boolean));
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "장소 정보를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleLikeToggle() {
    const nextLiked = !isLiked;
    try {
      await apiRequest(`/favorites/${encodeURIComponent(id)}`, {
        method: nextLiked ? "POST" : "DELETE",
      });
      setIsLiked(nextLiked);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "찜 상태를 변경하지 못했습니다.",
      );
    }
  };

  const typeNames = {
    STUDY_CAFE: "스터디카페",
    CAFE: "카페",
    LIBRARY: "도서관",
    OTHER: "기타",
  };
  const noiseNames = { QUIET: "조용", NORMAL: "보통", TALK: "대화 가능" };
  const ageNames = {
    ALL_AGES: "연령 제한 없음",
    HIGH_SCHOOL_AND_ABOVE: "고등학생 이상",
    ADULT_ONLY: "성인 전용",
  };
  const callNames = {
    NOT_ALLOWED: "매장 내 통화 불가",
    ROOM_ONLY: "통화 공간에서 가능",
    ALLOWED: "통화 가능",
  };
  const facilityNames = {
    outlets: "콘센트",
    wifi: "와이파이",
    printer: "프린터",
    locker: "사물함",
    parking: "주차",
    beverages: "음료",
    studyRoom: "스터디룸",
    outsideFoodAllowed: "외부 음식",
    laptopAllowed: "노트북",
  };
  const infoList = place
    ? [
        { label: "주소", val: place.address },
        { label: "운영 시간", val: place.operatingHours || "정보 없음" },
        {
          label: "시간당 가격",
          val: products.length
            ? products
                .map(
                  (product) =>
                    `${product.name} ${product.price.toLocaleString()}원`,
                )
                .join(" · ")
            : `${place.minimumHourlyPrice.toLocaleString()}원 ~ ${place.maximumHourlyPrice.toLocaleString()}원`,
        },
        { label: "연령 제한", val: ageNames[place.ageRestriction] },
        { label: "소음 정도", val: noiseNames[place.noiseLevel] },
        {
          label: "시설",
          val:
            Object.entries(facilityNames)
              .filter(([key]) => place[key])
              .map(([, label]) => label)
              .join(" · ") || "등록된 시설이 없습니다.",
        },
        { label: "통화", val: callNames[place.callAvailability] },
        { label: "연락처", val: place.contactNumber || "정보 없음" },
      ]
    : [];
  const mentionTags = place
    ? [
        { label: "조용", count: place.noiseDistribution.quiet },
        { label: "보통", count: place.noiseDistribution.normal },
        { label: "대화 가능", count: place.noiseDistribution.talk },
      ]
    : [];
  const currentReviewSummary = reviewSummary || place;
  const reviewCount = currentReviewSummary?.reviewCount ?? 0;
  const averageRating = Number(currentReviewSummary?.averageRating ?? 0).toFixed(1);
  const noiseDistribution = currentReviewSummary?.noiseDistribution ?? {
    quiet: 0,
    normal: 0,
    talk: 0,
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#FAF9F5] px-6 py-20 text-center text-sm text-[#65736B]">
        장소 정보를 불러오는 중입니다.
      </main>
    );
  }

  if (!place) {
    return (
      <main className="min-h-screen bg-[#FAF9F5] px-6 py-20 text-center">
        <p role="alert" className="text-sm text-[#9B493F]">
          {errorMessage || "장소 정보를 찾을 수 없습니다."}
        </p>
        <button
          onClick={() => navigate("/search")}
          className="mt-5 rounded-full bg-[#29483B] px-5 py-2.5 text-sm font-bold text-white"
        >
          장소 검색으로 돌아가기
        </button>
      </main>
    );
  }

  return (
    <div className="w-full bg-[#FAF9F5] text-[#1E2521] py-8 pb-20 font-sans">
      <main className="max-w-[1200px] mx-auto px-6 sm:px-10">
        {errorMessage && (
          <p role="alert" className="mb-4 text-sm text-[#9B493F]">
            {errorMessage}
          </p>
        )}
        <nav className="text-xs text-[#8C9C93] mb-6 flex items-center gap-1.5">
          <span>카페 찾기</span>
          <span>›</span>
          <span>{place.address}</span>
          <span>›</span>
          <span className="text-[#29483B] font-semibold">
            {place.name}
          </span>
        </nav>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-8">
          <div className="md:col-span-2 bg-[#EAEFEA] h-[340px] sm:h-[420px] rounded-[24px] relative overflow-hidden">
            {photos[0] && (
              <img
                src={getAssetUrl(photos[0].url)}
                alt={`${place.name} 사진`}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="hidden md:flex flex-col gap-3 h-[340px] sm:h-[420px]">
            <div className="bg-[#EAEFEA] flex-1 rounded-[24px] overflow-hidden">
              {photos[1] && (
                <img
                  src={getAssetUrl(photos[1].url)}
                  alt={`${place.name} 사진`}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="bg-[#EAEFEA] flex-1 rounded-[24px] overflow-hidden">
              {photos[2] && (
                <img
                  src={getAssetUrl(photos[2].url)}
                  alt={`${place.name} 사진`}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-wrap items-start justify-between gap-4 mb-10 pb-8 border-b border-[#E2E8E4]">
          <div className="text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-[#EBF3F0] text-[#4F705E] text-[11px] font-bold px-2.5 py-0.5 rounded">
                {typeNames[place.type]}
              </span>
              <span className="text-xs text-[#8C9C93]">
                {place.operatingHours || "운영 시간 정보 없음"}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#18271F] tracking-tight mb-2">
              {place.name}
            </h1>
            <p className="text-sm text-[#65736B] mb-3">
              {place.description || place.address}
            </p>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-[#18271F] font-bold">
                <StarIcon className="w-4 h-4 text-amber-400" />{" "}
                {averageRating}
              </span>
              <span className="text-[#8C9C93]">리뷰 {reviewCount}개</span>
              {place.distanceMeters != null && (
                <span className="inline-flex items-center gap-1 text-[#4F705E] font-medium">
                  <MapPinIcon className="w-3.5 h-3.5" />{" "}
                  {Math.round(place.distanceMeters)}m
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLikeToggle}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition shadow-sm border ${isLiked ? "bg-[#29483B] text-white border-[#29483B]" : "bg-white text-[#29483B] border-[#E2E8E4] hover:bg-[#EDF2EE]"}`}
            >
              <HeartIcon className="w-4 h-4" filled={isLiked} />
              <span>{isLiked ? "찜 취소" : "찜하기"}</span>
            </button>
            <button
              onClick={() =>
                navigate(
                  `/reports?placeId=${encodeURIComponent(place.id)}&placeName=${encodeURIComponent(place.name)}`,
                )
              }
              className="px-4 py-2.5 rounded-full text-xs font-medium text-[#65736B] bg-white border border-[#E2E8E4] hover:bg-[#EDF2EE] transition"
            >
              정보 오류 제보
            </button>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-12">
          <div className="lg:col-span-2 text-left">
            <h2 className="text-xl font-bold text-[#18271F] mb-1">이용 정보</h2>
            <p className="text-xs text-[#8C9C93] mb-5">
              방문 전의 운영 정책과 시설 정보를 확인해 주세요.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {infoList.map((item, idx) => (
                <div
                  key={idx}
                  className={`bg-[#F4F6F4] p-4 rounded-[16px] border border-[#EAEFEA] ${item.label === "학교와의 거리" ? "sm:col-span-2" : ""}`}
                >
                  <span className="block text-[11px] font-medium text-[#8C9C93] mb-1">
                    {item.label}
                  </span>
                  <span className="block text-xs font-bold text-[#18271F]">
                    {item.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 text-left">
            <div className="bg-white border border-[#EAEFEA] p-6 rounded-[24px] shadow-sm">
              <h3 className="font-bold text-base text-[#18271F] mb-3">
                오늘 방문하기
              </h3>
              <p className="text-xs text-[#65736B] leading-relaxed mb-5">
                {place.address}
                <br />
                {place.operatingHours || "운영 시간 정보 없음"}
                {place.contactNumber && (
                  <>
                    <br />
                    {place.contactNumber}
                  </>
                )}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="block w-full rounded-full bg-[#29483B] py-3 text-center text-xs font-bold text-white transition hover:bg-[#1A2920]"
              >
                지도에서 길찾기
              </a>
            </div>

            <div className="bg-white border border-[#EAEFEA] p-6 rounded-[24px] shadow-sm">
              <h3 className="font-bold text-base text-[#18271F] mb-4">
                리뷰 소음 응답
              </h3>
              <div className="flex flex-wrap gap-2">
                {mentionTags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-[#FAF9F5] border border-[#E2E8E4] px-3 py-1.5 rounded-full text-xs text-[#5D6B63] font-medium"
                  >
                    {tag.label}{" "}
                    <span className="text-[#8C9C93] ml-0.5">{tag.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {place.events?.length > 0 && (
          <section className="mb-12 space-y-3 text-left">
            {place.events.map((event) => (
              <article
                key={event.id}
                className="rounded-[24px] border border-[#E2D8C3] bg-[#F3EDDF] p-6"
              >
                <h3 className="font-bold text-lg text-[#18271F]">{event.title}</h3>
                <p className="mt-2 text-sm text-[#65736B]">{event.content}</p>
                <p className="mt-2 text-[11px] text-[#8C9C93]">
                  {event.startDate} ~ {event.endDate}
                </p>
              </article>
            ))}
          </section>
        )}

        <section className="text-left">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-[#18271F]">
                방문자 리뷰 {reviewCount}
              </h2>
              <p className="text-xs text-[#8C9C93]">
                실제로 머문 사람들의 경험을 확인해 보세요.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="bg-[#29483B] text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-[#1A2920] transition"
              >
                리뷰 작성 ›
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="bg-[#4F705E] text-white p-8 rounded-[24px] text-left flex flex-col justify-between h-[280px]">
              <div>
                <span className="text-5xl font-black block mb-2">
                  {averageRating}
                </span>
                <div className="flex items-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <StarIcon key={i} className="w-5 h-5 text-amber-300" />
                  ))}
                </div>
                <p className="text-xs text-[#D7E2DB]">
                  {reviewCount}개의 솔직한 평가
                </p>
              </div>
              <div className="pt-4 border-t border-white/20 text-xs text-[#E3ECE7]">
                조용 {noiseDistribution.quiet} · 보통{" "}
                {noiseDistribution.normal} · 대화 가능{" "}
                {noiseDistribution.talk}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white border border-[#EAEFEA] p-6 rounded-[24px] shadow-sm"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#18271F]">
                        {rev.user}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                        ★ {rev.rating}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#8C9C93]">
                      {rev.date}
                    </span>
                  </div>
                  <p className="text-xs text-[#5D6B63] leading-relaxed mb-3">
                    {rev.content}
                  </p>
                  {rev.reply && (
                    <div className="bg-[#FAF9F5] border border-[#E2E8E4] p-3 rounded-[14px] text-[11px] text-[#65736B]">
                      {rev.reply}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 모달 팝업 */}
      {isReviewModalOpen && (
        <InternalReviewWriteModal
          placeId={place.id}
          placeName={place.name}
          onClose={() => setIsReviewModalOpen(false)}
          onSubmitted={loadReviews}
        />
      )}
    </div>
  );
}
