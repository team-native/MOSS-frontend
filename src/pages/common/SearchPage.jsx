import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api/client";
import PlaceMap from "../../components/common/PlaceMap";

const MAX_SEARCH_QUERY_LENGTH = 100;
const SEARCH_QUERY_LENGTH_ERROR = "검색어는 100자 이내로 입력해 주세요.";

function SearchIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  );
}

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("query");
  const [searchQuery, setSearchQuery] = useState(
    queryFromUrl ?? "",
  );
  const [spots, setSpots] = useState([]);
  const [noiseLevel, setNoiseLevel] = useState("");
  const [sort, setSort] = useState("DISTANCE");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(
    Boolean(queryFromUrl) &&
      queryFromUrl.trim().length <= MAX_SEARCH_QUERY_LENGTH,
  );
  const isUrlQueryTooLong =
    queryFromUrl !== null &&
    queryFromUrl.trim().length > MAX_SEARCH_QUERY_LENGTH &&
    searchQuery === queryFromUrl;

  const searchPlaces = useCallback(async (query) => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setErrorMessage("검색어를 입력해 주세요.");
      return;
    }
    if (trimmedQuery.length > MAX_SEARCH_QUERY_LENGTH) {
      setErrorMessage(SEARCH_QUERY_LENGTH_ERROR);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    const params = new URLSearchParams({ query: trimmedQuery, sort });
    if (noiseLevel) params.set("noiseLevel", noiseLevel);

    try {
      const response = await apiRequest(`/search/places?${params}`);
      setSpots(response.places);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "장소 검색에 실패했습니다.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [noiseLevel, sort]);

  useEffect(() => {
    const query = searchParams.get("query");
    if (!query) return undefined;

    const trimmedQuery = query.trim();
    if (trimmedQuery.length > MAX_SEARCH_QUERY_LENGTH) return undefined;

    let cancelled = false;
    const params = new URLSearchParams({ query: trimmedQuery, sort });
    if (noiseLevel) params.set("noiseLevel", noiseLevel);

    apiRequest(`/search/places?${params}`)
      .then((response) => {
        if (!cancelled) setSpots(response.places);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "장소 검색에 실패했습니다.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [noiseLevel, searchParams, sort]);

  return (
    <div className="w-full bg-[#FAF9F5] text-[#1E2521] py-10 pb-16">
      <main className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12">
        <div className="text-left mb-8">
          <span className="text-[11px] font-bold text-[#4F705E] tracking-widest uppercase block mb-1">
            FIND YOUR SPOT
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#18271F] tracking-tight mb-2">
            검색 결과
          </h1>
          <p className="text-xs sm:text-sm text-[#65736B]">
            가격과 거리, 공간의 분위기까지 비교해 오늘의 자리를 골라보세요.
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            searchPlaces(searchQuery);
          }}
          className="relative flex items-center bg-white border border-[#E2E8E4] rounded-full shadow-sm px-5 py-3 mb-8 max-w-3xl"
        >
          <SearchIcon className="w-5 h-5 text-[#29483B] mr-3 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            maxLength={MAX_SEARCH_QUERY_LENGTH}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm focus:outline-none text-[#1E2521] font-medium"
          />
          <button className="bg-[#1C2D24] text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-[#29483B] transition shrink-0">
            {isLoading ? "검색 중..." : "검색 ›"}
          </button>
        </form>

        <div className="bg-white border border-[#EAEFEA] rounded-[24px] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10 text-left">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold text-[#18271F]">
              조건을 선택해 보세요
            </span>
            <label className="flex items-center gap-2 text-xs text-[#5D6B63]">
              정렬
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="rounded-lg border border-[#E2E8E4] bg-white px-2 py-1.5"
              >
                <option value="DISTANCE">거리순</option>
                <option value="PRICE_ASC">가격순</option>
                <option value="QUIET">조용한 순</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {[
              { label: "소음 무관", value: "" },
              { label: "조용", value: "QUIET" },
              { label: "보통", value: "NORMAL" },
              { label: "대화 가능", value: "TALK" },
            ].map((item) => (
              <button
                key={item.value || "all"}
                type="button"
                onClick={() => setNoiseLevel(item.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  noiseLevel === item.value
                    ? "bg-[#29483B] text-white border-[#29483B]"
                    : "bg-[#FAF9F5] text-[#5D6B63] border-[#E2E8E4] hover:border-[#29483B]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="text-left">
            <span className="text-xl font-bold text-[#18271F]">
              {spots.length}
            </span>
            <span className="text-sm font-semibold text-[#18271F] ml-1">
              개의 장소를 찾았어요
            </span>
          </div>

          <span className="text-xs text-[#8C9C93]">목록</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="w-full lg:w-[58%] grid grid-cols-1 sm:grid-cols-2 gap-5">
            {spots.map((spot) => (
              <Link
                key={spot.id}
                to={`/place/${spot.id}`}
                className="w-full block bg-white rounded-[24px] border border-[#EAEFEA] shadow-sm hover:shadow-md transition text-left overflow-hidden group"
              >
                <div className="relative bg-[#EAEFEA] h-44 w-full">
                  <span className="absolute top-3 left-3 bg-white/90 text-[#29483B] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {spot.noiseLevel}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-[11px] text-[#8C9C93] mb-1">
                    <span>{spot.address}</span>
                    <span>•</span>
                    <span>
                      {spot.distanceMeters == null
                        ? "거리 정보 없음"
                        : `${spot.distanceMeters}m`}
                    </span>
                    <span>•</span>
                    <span className="text-[#18271F] font-bold">
                      {spot.hourlyPrice.toLocaleString()}원/시간
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[#18271F] mb-1.5 group-hover:text-[#29483B] transition">
                    {spot.name}
                  </h3>
                  <p className="text-xs text-[#65736B] leading-snug line-clamp-2 mb-4">
                    {spot.address}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#F0F4F1] text-[11px] text-[#5D6B63]">
                    <span>★ {Number(spot.averageRating).toFixed(1)}</span>
                    <span>
                      콘센트 {spot.outlets ? "있음" : "없음"}
                    </span>
                    {spot.callAllowed && <span>통화 가능</span>}
                    {spot.laptopAllowed && <span>노트북 가능</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="w-full lg:w-[42%] sticky top-6">
            <PlaceMap places={spots} className="h-[680px] shadow-sm" />
          </div>
        </div>
        {(errorMessage || isUrlQueryTooLong) && (
          <p role="alert" className="mt-4 text-sm text-[#9b493f]">
            {errorMessage || SEARCH_QUERY_LENGTH_ERROR}
          </p>
        )}
        {!isLoading &&
          !errorMessage &&
          !isUrlQueryTooLong &&
          spots.length === 0 && (
          <p className="mt-4 text-sm text-[#65736B]">
            검색어를 입력하면 백엔드 장소 검색 결과가 표시됩니다.
          </p>
        )}
      </main>
    </div>
  );
}
