export function getBusinessPlaceId() {
  const placeId = import.meta.env.VITE_BUSINESS_PLACE_ID?.trim();
  if (!placeId) {
    throw new Error(
      "업주 매장 ID가 설정되지 않았습니다. .env.local의 VITE_BUSINESS_PLACE_ID를 설정해 주세요.",
    );
  }
  return placeId;
}

export function businessPlacePath(path = "") {
  return `/business/places/${encodeURIComponent(getBusinessPlaceId())}${path}`;
}
