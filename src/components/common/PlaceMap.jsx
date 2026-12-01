import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { isMockMapPreviewEnabled } from "../../api/mock";

let kakaoMapsPromise;

function MockPlaceMap({ places, className }) {
  const placesWithCoordinates = places.filter(
    (place) =>
      place.latitude != null &&
      place.longitude != null &&
      Number.isFinite(Number(place.latitude)) &&
      Number.isFinite(Number(place.longitude)),
  );
  const latitudes = placesWithCoordinates.map((place) =>
    Number(place.latitude),
  );
  const longitudes = placesWithCoordinates.map((place) =>
    Number(place.longitude),
  );
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);

  return (
    <div
      className={`relative min-h-[360px] overflow-hidden rounded-[28px] border border-white bg-[#E8EEE8] ${className}`}
      aria-label="테스트 장소 지도 미리보기"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "linear-gradient(24deg, transparent 44%, #fff 45%, #fff 47%, transparent 48%), linear-gradient(112deg, transparent 31%, #fff 32%, #fff 34%, transparent 35%), linear-gradient(165deg, transparent 63%, #d3e4dc 64%, #d3e4dc 75%, transparent 76%), repeating-linear-gradient(0deg, #dce5dc 0px, #dce5dc 1px, transparent 1px, transparent 58px), repeating-linear-gradient(90deg, #dce5dc 0px, #dce5dc 1px, transparent 1px, transparent 72px)",
        }}
      />
      {placesWithCoordinates.map((place) => {
        const longitudeRange = maxLongitude - minLongitude;
        const latitudeRange = maxLatitude - minLatitude;
        const left = longitudeRange
          ? 14 + ((Number(place.longitude) - minLongitude) / longitudeRange) * 72
          : 50;
        const top = latitudeRange
          ? 76 -
            ((Number(place.latitude) - minLatitude) / latitudeRange) * 58
          : 50;

        return (
          <div
            key={place.id}
            className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <span className="mb-1 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#29483B] shadow-md">
              {place.name}
            </span>
            <MapPin
              aria-hidden="true"
              size={30}
              fill="#29483B"
              className="text-white drop-shadow-md"
            />
          </div>
        );
      })}
      <span className="absolute bottom-4 left-4 z-10 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-semibold text-[#4F705E] shadow-sm">
        테스트 지도 미리보기 · Mock 데이터
      </span>
    </div>
  );
}

function loadKakaoMaps(appKey) {
  if (window.kakao?.maps?.Map) {
    return Promise.resolve(window.kakao);
  }

  if (!kakaoMapsPromise) {
    kakaoMapsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(appKey)}&autoload=false`;
      script.onload = () => {
        const kakao = window.kakao;
        if (!kakao?.maps?.load) {
          reject(new Error("카카오맵 SDK를 초기화하지 못했습니다."));
          return;
        }

        kakao.maps.load(() => {
          if (kakao.maps.Map) {
            resolve(kakao);
          } else {
            reject(new Error("카카오맵 SDK를 초기화하지 못했습니다."));
          }
        });
      };
      script.onerror = () => reject(new Error("카카오맵 SDK를 불러오지 못했습니다."));
      document.head.appendChild(script);
    }).catch((error) => {
      kakaoMapsPromise = undefined;
      throw error;
    });
  }

  return kakaoMapsPromise;
}

export default function PlaceMap({ places = [], center, className = "" }) {
  const mapElement = useRef(null);
  const [sdkError, setSdkError] = useState("");
  const appKey = import.meta.env.VITE_KAKAO_MAP_APP_KEY?.trim();

  useEffect(() => {
    if (isMockMapPreviewEnabled || !appKey) {
      return undefined;
    }

    let cancelled = false;

    loadKakaoMaps(appKey)
      .then((kakao) => {
        if (cancelled || !mapElement.current) return;

        const validPlaces = places.filter(
          (place) =>
            place.latitude != null &&
            place.longitude != null &&
            Number.isFinite(Number(place.latitude)) &&
            Number.isFinite(Number(place.longitude)),
        );
        const mapCenter = center
          ? new kakao.maps.LatLng(center.latitude, center.longitude)
          : validPlaces.length
            ? new kakao.maps.LatLng(
                validPlaces[0].latitude,
                validPlaces[0].longitude,
              )
            : new kakao.maps.LatLng(37.5665, 126.978);
        const map = new kakao.maps.Map(mapElement.current, {
          center: mapCenter,
          level: 6,
        });

        validPlaces.forEach((place) => {
          new kakao.maps.Marker({
            map,
            position: new kakao.maps.LatLng(
              place.latitude,
              place.longitude,
            ),
            title: place.name,
          });
        });

        if (validPlaces.length) {
          const bounds = new kakao.maps.LatLngBounds();
          validPlaces.forEach((place) => {
            bounds.extend(
              new kakao.maps.LatLng(place.latitude, place.longitude),
            );
          });
          if (center) {
            bounds.extend(mapCenter);
          }
          map.setBounds(bounds);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setSdkError(
            error instanceof Error
              ? `${error.message} 앱 키와 등록 도메인을 확인해 주세요.`
              : "카카오맵을 연결하지 못했습니다.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [appKey, center, places]);

  if (isMockMapPreviewEnabled) {
    return <MockPlaceMap places={places} className={className} />;
  }

  const errorMessage = appKey
    ? sdkError
    : "VITE_KAKAO_MAP_APP_KEY를 설정하면 지도를 사용할 수 있습니다.";

  return (
    <div
      className={`relative min-h-[360px] overflow-hidden rounded-[28px] border border-white bg-[#EAEFF0] ${className}`}
      aria-label="장소 지도"
    >
      <div ref={mapElement} className="h-full min-h-[360px] w-full" />
      {errorMessage && (
        <p
          role="status"
          className="absolute left-4 right-4 top-4 rounded-xl bg-white/95 px-4 py-3 text-sm text-[#65736B] shadow-sm"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
