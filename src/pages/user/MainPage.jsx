import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import { getCurrentCoordinates } from "../../api/location";
import { isAuthenticated } from "../../auth/session";
import PlaceMap from "../../components/common/PlaceMap";

function SearchIcon({ className = "w-5 h-5" }) {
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

function MapPinIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s-6-5.686-6-10a6 6 0 1112 0c0 4.314-6 10-6 10z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  );
}

function HeartIcon({ className = "w-5 h-5", filled = false }) {
  return (
    <svg
      className={className}
      fill={filled ? "currentColor" : "none"}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );
}

export default function MainPage() {
  const [spots, setSpots] = useState([]);
  const [coordinates, setCoordinates] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadNearbyPlaces() {
      try {
        const coordinates = await getCurrentCoordinates();
        if (!cancelled) setCoordinates(coordinates);
        const params = new URLSearchParams({
          ...coordinates,
          radiusMeters: "1000",
        });
        const [response, favoriteResponse] = await Promise.all([
          apiRequest(`/main/places?${params}`),
          isAuthenticated()
            ? apiRequest(`/favorites?${new URLSearchParams(coordinates)}`)
            : Promise.resolve({ places: [] }),
        ]);
        if (cancelled) return;
        const favoriteIds = new Set(
          favoriteResponse.places.map((place) => place.id),
        );

        setSpots(
          response.places.map((place) => ({
            id: place.id,
            title: place.name,
            tag: place.type,
            distance: `${place.distanceMeters}m`,
            desc: place.address,
            latitude: place.latitude,
            longitude: place.longitude,
            tags: [
              `${place.hourlyPrice.toLocaleString()}원/시간`,
              place.noiseLevel,
              `★ ${Number(place.averageRating).toFixed(1)}`,
              place.outlets ? "콘센트 있음" : "콘센트 없음",
            ],
            isLiked: favoriteIds.has(place.id),
          })),
        );
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "주변 장소를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadNearbyPlaces();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleLike = async (e, id) => {
    e.preventDefault();
    const spot = spots.find((item) => item.id === id);
    if (!spot) return;

    try {
      await apiRequest(`/favorites/${id}`, {
        method: spot.isLiked ? "DELETE" : "POST",
      });
      setSpots((prevSpots) =>
        prevSpots.map((item) =>
          item.id === id ? { ...item, isLiked: !item.isLiked } : item,
        ),
      );
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "찜 상태를 변경하지 못했습니다.",
      );
    }
  };

  return (
    <div className="w-full bg-[#FAF9F5] text-[#1E2521] selection:bg-[#2D4A3E] selection:text-white">
      {/* 1. 상단 메인 히어로 섹션 */}
      <section className="w-full px-10 sm:px-16 lg:px-24 pt-16 pb-24 flex flex-col lg:flex-row items-center justify-between gap-16">
        <div className="w-full lg:w-[48%] flex flex-col items-start text-left">
          <div className="flex items-center gap-1.5 py-2 text-[#4F705E] text-xs font-semibold mb-7 tracking-wide">
            <MapPinIcon className="w-4 h-4 text-[#4F705E]" />
            <span>내 주변 장소</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.15] tracking-tight mb-6 text-[#18271F]">
            오늘 오래 머물고 싶은
            <br />
            동네의 한 자리
          </h1>
          <p className="text-[#5D6B63] text-base sm:text-lg leading-relaxed mb-10">
            소음, 콘센트, 머무는 시간까지, MoSS가 가까운 곳에서
            <br />
            나에게 꼭 맞는 카페와 스터디 스팟을 찾아드려요.
          </p>

          <div className="relative flex items-center gap-4 bg-white border border-[#E2E8E4] rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.04)] px-6 py-4 mb-6 w-full max-w-[600px] transition-all focus-within:border-[#2D4A3E]">
            <SearchIcon className="w-5 h-5 text-[#29483B] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="지역이나 카페 이름을 검색해 보세요"
              className="w-full bg-transparent text-base focus:outline-none placeholder-gray-400 text-[#1E2521]"
            />
            <Link
              to={`/search?query=${encodeURIComponent(searchQuery)}`}
              className="bg-[#29483B] text-white w-10 h-10 rounded-full flex items-center justify-center shrink-0 hover:bg-[#233A31] transition-all shadow-md"
            >
              →
            </Link>
          </div>

        </div>

        <div className="w-full lg:w-[48%]">
          <PlaceMap
            places={spots}
            center={coordinates}
            className="h-[400px] sm:h-[500px] rounded-[36px] shadow-[0_12px_40px_rgba(0,0,0,0.06)]"
          />
        </div>
      </section>

      {/* 2. 내 주변 스팟 섹션 */}
      <section className="w-full px-10 sm:px-16 lg:px-24 py-20 border-t border-[#EAEFEA]">
        <div className="w-full flex items-end justify-between mb-12">
          <div className="text-left">
            <span className="text-xs font-bold text-[#4F705E] tracking-widest uppercase block mb-2">
              NEARBY SPOTS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#18271f]">
              지금 내 주변, 머물기 좋은 곳
            </h2>
            <p className="text-[#5D6B63] text-sm sm:text-base mt-2">
              직접 다녀온 이들의 정보로 오늘의 자리를 골라보세요.
            </p>
          </div>

          <Link
            to="/search"
            className="text-sm sm:text-base font-semibold text-[#29483B] hover:underline flex items-center gap-1.5 group shrink-0"
          >
            {spots.length}곳 모두 보기{" "}
            <span className="group-hover:translate-x-1.5 transition-transform">
              →
            </span>
          </Link>
        </div>

        {errorMessage && (
          <p role="alert" className="mb-5 text-sm text-[#9b493f]">
            {errorMessage}
          </p>
        )}
        {isLoading ? (
          <p className="text-sm text-[#65736B]">
            주변 장소를 불러오는 중입니다.
          </p>
        ) : spots.length === 0 ? (
          <p className="text-sm text-[#65736B]">
            주변에 등록된 장소가 없습니다.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {spots.map((spot) => (
            <Link
              key={spot.id}
              to={`/cafe/${spot.id}`}
              className="w-full block bg-white rounded-[32px] border border-[#EAEFEA] shadow-[0_6px_24px_rgba(0,0,0,0.03)] overflow-hidden hover:scale-[1.02] transition-all duration-300 group text-left"
            >
              <div className="relative bg-[#EAEFEA] h-60 w-full flex items-center justify-center">
                <button
                  onClick={(e) => toggleLike(e, spot.id)}
                  aria-label={spot.isLiked ? "찜 해제" : "찜하기"}
                  className="absolute top-5 right-5 w-10 h-10 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center shadow-md transition-all text-[#65736B]"
                >
                  <HeartIcon className="w-5 h-5" filled={spot.isLiked} />
                </button>
              </div>

              <div className="p-8 text-left">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="text-xs text-[#4F705E] bg-[#EBF3F0] px-3 py-1 rounded-md font-semibold">
                    {spot.tag}
                  </span>
                  <span className="text-xs text-[#5D6B63] font-medium">
                    {spot.distance}
                  </span>
                </div>
                <h3 className="font-bold text-xl text-[#111816] mb-2 group-hover:text-[#2D4A3E] transition-colors">
                  {spot.title}
                </h3>
                <p className="text-[#5D6B63] text-sm leading-relaxed line-clamp-1 mb-6">
                  {spot.desc}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-5 border-t border-[#F0F4F1] text-xs text-[#65736B]">
                  {spot.tags.map((t, i) => (
                    <span
                      key={i}
                      className="bg-[#EEF2EC] px-3 py-1.5 rounded-lg text-[#29483B]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
