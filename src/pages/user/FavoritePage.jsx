import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import { getCurrentCoordinates } from "../../api/location";

// 필터 옵션
const filters = [
  { label: "전체", value: "ALL" },
  { label: "스터디카페", value: "STUDY_CAFE" },
  { label: "카페", value: "CAFE" },
  { label: "공공 공간", value: "LIBRARY" },
];

const typeNames = {
  STUDY_CAFE: "스터디카페",
  CAFE: "카페",
  LIBRARY: "도서관",
  OTHER: "기타",
};

const noiseNames = { QUIET: "조용", NORMAL: "보통", TALK: "대화 가능" };

export default function FavoritePage() {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [places, setPlaces] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      try {
        const coordinates = await getCurrentCoordinates();
        const params = new URLSearchParams(coordinates);
        const response = await apiRequest(`/favorites?${params}`);
        if (!cancelled) setPlaces(response.places);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "찜 목록을 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadFavorites();
    return () => {
      cancelled = true;
    };
  }, []);

  const visiblePlaces = useMemo(
    () =>
      activeFilter === "ALL"
        ? places
        : places.filter((place) => place.type === activeFilter),
    [activeFilter, places],
  );

  async function removeFavorite(placeId) {
    try {
      await apiRequest(`/favorites/${placeId}`, { method: "DELETE" });
      setPlaces((previous) =>
        previous.filter((place) => place.id !== placeId),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "찜을 해제하지 못했습니다.",
      );
    }
  };

  return (
    <div className="bg-[#FAF9F5] font-sans text-[#1A2920]">
      {/* 메인 컨텐츠 영역 */}
      <main className="px-6 py-10 sm:px-10 lg:px-16">
        {/* 타이틀 헤더 */}
        <div className="mb-8">
          <span className="text-[11px] font-bold tracking-widest text-[#4F705E]">
            SAVED PLACES
          </span>
          <h1 className="mb-2 mt-1 text-[32px] font-black tracking-tight sm:text-[38px]">
            다시 가고 싶은 공간
          </h1>
          <p className="text-[14px] text-[#5D6B63]">
            저장한 장소를 목적과 거리별로 정리해 보세요. 현재 {places.length}곳을
            찜했어요.
          </p>
        </div>

        {/* 필터 및 정렬 옵션 */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8E4] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((f) => (
              <button
                key={f.value}
                onClick={() => setActiveFilter(f.value)}
                className={`rounded-full px-4 py-2 text-[12px] font-bold transition ${
                  activeFilter === f.value
                    ? "bg-[#29483B] text-white"
                    : "border border-[#E2E8E4] bg-white text-[#5D6B63] hover:bg-[#EDF2EE]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="mb-5 text-sm text-[#9b493f]">
            {errorMessage}
          </p>
        )}

        {isLoading && (
          <p className="mb-5 text-sm text-[#65736B]">
            찜 목록을 불러오는 중입니다.
          </p>
        )}

        {/* 찜한 장소 그리드 */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePlaces.map((place) => (
            <article
              key={place.id}
              className="overflow-hidden rounded-[22px] border border-[#E2E8E4] bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              {/* 이미지 썸네일 영역 */}
              <div className="relative m-2.5">
                <div className="aspect-[1.7/1] w-full rounded-[16px] bg-[#E3ECE7]" />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#4F705E]">
                  {noiseNames[place.noiseLevel] || place.noiseLevel}
                </span>
                <button
                  aria-label="찜 해제"
                  onClick={() => removeFavorite(place.id)}
                  className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-[20px] text-[#4F705E] shadow-sm transition"
                >
                  ♥
                </button>
              </div>

              {/* 정보 영역 */}
              <div className="p-5 pt-1">
                <span className="text-[11px] font-semibold text-[#8E9B93]">
                  {typeNames[place.type] || place.type} ·{" "}
                  {Math.round(place.distanceMeters)}m
                </span>
                <Link
                  to={`/place/${place.id}`}
                  className="mt-1 block text-[17px] font-extrabold text-[#1A2920]"
                >
                  {place.name}
                </Link>
                <p className="mt-1 text-[12px] text-[#5D6B63]">
                  {place.address}
                </p>
                <div className="mt-3 border-t border-[#F0F4F1] pt-3 text-[11px] font-medium text-[#8E9B93]">
                  {place.hourlyPrice.toLocaleString()}원/시간
                </div>
              </div>
            </article>
          ))}
          {!isLoading && !errorMessage && visiblePlaces.length === 0 && (
            <p className="text-sm text-[#65736B]">
              {places.length ? "이 필터에 해당하는 장소가 없습니다." : "저장한 장소가 없습니다."}
            </p>
          )}
        </div>

      </main>
    </div>
  );
}
