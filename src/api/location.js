import { isMockMapPreviewEnabled } from "./mock";

export function getCurrentCoordinates() {
  if (isMockMapPreviewEnabled) {
    return Promise.resolve({ latitude: 34.7962, longitude: 126.4341 });
  }

  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("이 브라우저에서는 위치 정보를 사용할 수 없습니다."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "주변 장소와 찜 목록을 보려면 위치 권한을 허용해 주세요."
            : "현재 위치를 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.";
        reject(new Error(message));
      },
      { maximumAge: 300_000, timeout: 10_000 },
    );
  });
}
