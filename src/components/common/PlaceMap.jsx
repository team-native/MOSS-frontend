import { useEffect, useRef, useState } from "react";

let kakaoMapsPromise;

function loadKakaoMaps(appKey) {
  if (window.kakao?.maps?.Map) {
    return Promise.resolve(window.kakao);
  }

  if (!kakaoMapsPromise) {
    kakaoMapsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(appKey)}`;
      script.onload = () => {
        if (window.kakao?.maps?.Map) {
          resolve(window.kakao);
        } else {
          reject(new Error("카카오맵 SDK를 초기화하지 못했습니다."));
        }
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
    if (!appKey) {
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
