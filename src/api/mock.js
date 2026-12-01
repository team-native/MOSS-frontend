export const isMockMapPreviewEnabled =
  import.meta.env.VITE_USE_MOCK_MAP_PREVIEW === "false";

const MOCK_TEST_ACCOUNT = {
  email: "s26050@gsm.hs.kr",
  password: "test1234",
};

const MOCK_USER = {
  id: 1,
  email: MOCK_TEST_ACCOUNT.email,
  name: "김민서",
  nickname: "모스탐험가",
  role: "USER",
  number: "010-1234-5678",
  grade: "UNIV",
  reviewCount: 4,
  reportCount: 2,
};

const MOCK_PLACES = [
  {
    id: 1,
    placeId: 1,
    name: "모스 로스터리 카페",
    category: "카페",
    address: "전남 목포시 평화로 42",
    roadAddress: "전남 목포시 평화로 42",
    latitude: 34.7969,
    longitude: 126.4343,
    distance: 180,
    hourlyPrice: 4200,
    noiseLevel: "조용",
    outletCount: "많음",
    stayTime: "제한 없음",
    rating: 4.8,
    reviewCount: 24,
    isFavorite: true,
    thumbnailUrl: "",
    description:
      "좌석마다 콘센트가 넉넉하고 잔잔한 재즈가 흐르는 작업하기 좋은 카페입니다.",
  },
  {
    id: 2,
    placeId: 2,
    name: "하당 스터디 라운지",
    category: "스터디카페",
    address: "전남 목포시 옥암로 112",
    roadAddress: "전남 목포시 옥암로 112",
    latitude: 34.7995,
    longitude: 126.4312,
    distance: 420,
    hourlyPrice: 3000,
    noiseLevel: "조용",
    outletCount: "모든 좌석",
    stayTime: "4시간 이상",
    rating: 4.9,
    reviewCount: 41,
    isFavorite: false,
    thumbnailUrl: "",
    description: "넓은 1인 데스크와 스탠드 조명이 구비된 집중 특화 공간입니다.",
  },
  {
    id: 3,
    placeId: 3,
    name: "갓바위 브루잉",
    category: "카페",
    address: "전남 목포시 남농로 95",
    roadAddress: "전남 목포시 남농로 95",
    latitude: 34.7932,
    longitude: 126.4388,
    distance: 650,
    hourlyPrice: 3800,
    noiseLevel: "보통",
    outletCount: "보통",
    stayTime: "3시간 권장",
    rating: 4.6,
    reviewCount: 15,
    isFavorite: true,
    thumbnailUrl: "",
    description:
      "창가 뷰가 트여 있어 노트북 작업과 가벼운 회의를 함께하기 좋습니다.",
  },
  {
    id: 4,
    placeId: 4,
    name: "평화광장 북앤커피",
    category: "북카페",
    address: "전남 목포시 미항로 88",
    roadAddress: "전남 목포시 미항로 88",
    latitude: 34.7951,
    longitude: 126.4295,
    distance: 890,
    hourlyPrice: 3200,
    noiseLevel: "대화 가능",
    outletCount: "일부 좌석",
    stayTime: "제한 없음",
    rating: 4.5,
    reviewCount: 19,
    isFavorite: true,
    thumbnailUrl: "",
    description:
      "팀 프로젝트 회의나 대화하면서 작업하기 좋은 여유로운 분위기의 공간입니다.",
  },
  {
    id: 5,
    placeId: 5,
    name: "목포 바다책방 카페",
    category: "카페",
    address: "전남 목포시 해안로 257",
    roadAddress: "전남 목포시 해안로 257",
    latitude: 34.7918,
    longitude: 126.436,
    distance: 760,
    hourlyPrice: 3500,
    noiseLevel: "조용",
    outletCount: "일부 좌석",
    stayTime: "제한 없음",
    rating: 4.7,
    reviewCount: 22,
    isFavorite: false,
    thumbnailUrl: "",
    description: "목포 바다를 바라보며 책과 커피를 즐길 수 있는 공간입니다.",
  },
];

const MOCK_REVIEWS = [
  {
    id: 101,
    placeId: 1,
    placeName: "모스 로스터리 카페",
    rating: 5,
    noiseLevel: "조용",
    outletCount: "많음",
    content:
      "콘센트가 자리마다 있어서 충전 걱정 없이 오래 작업했습니다. 커피도 맛있어요!",
    createdAt: "2026-11-25",
  },
  {
    id: 102,
    placeId: 3,
    placeName: "갓바위 브루잉",
    rating: 4.5,
    noiseLevel: "보통",
    outletCount: "보통",
    content: "채광이 좋고 테이블이 넓어서 노트북 펴기 편했습니다.",
    createdAt: "2026-11-20",
  },
  {
    id: 103,
    placeId: 2,
    placeName: "하당 스터디 라운지",
    rating: 4,
    noiseLevel: "조용",
    outletCount: "모든 좌석",
    content: "좌석 간격이 넓고 조명이 편안해 오래 집중할 수 있었어요.",
    createdAt: "2026-11-16",
  },
  {
    id: 104,
    placeId: 4,
    placeName: "평화광장 북앤커피",
    rating: 4.5,
    noiseLevel: "대화 가능",
    outletCount: "일부 좌석",
    content: "친구와 이야기하면서 작업하기 좋은 분위기였습니다.",
    createdAt: "2026-11-12",
  },
];

const MOCK_REPORTS = [
  {
    id: 201,
    placeName: "모스 로스터리 카페",
    content: "창가 쪽 좌석에도 콘센트가 있습니다.",
    status: "RECEIVED",
  },
  {
    id: 202,
    placeName: "갓바위 브루잉",
    content: "평일 오전에는 비교적 한산합니다.",
    status: "ACCEPTED",
  },
];

const favoriteIds = new Set(
  MOCK_PLACES.filter((place) => place.isFavorite).map((place) => place.id),
);

const noiseValues = {
  조용: "QUIET",
  보통: "NORMAL",
  "대화 가능": "TALK",
};

const placeTypes = {
  카페: "CAFE",
  스터디카페: "STUDY_CAFE",
  북카페: "CAFE",
};

function toUiPlace(place) {
  const noiseLevel = noiseValues[place.noiseLevel] || place.noiseLevel;
  const hourlyPrice = place.hourlyPrice ?? 3500;

  return {
    ...place,
    type: place.type || placeTypes[place.category] || "OTHER",
    distanceMeters: place.distanceMeters ?? place.distance,
    hourlyPrice,
    noiseLevel,
    outlets: place.outlets ?? place.outletCount !== "없음",
    wifi: place.wifi ?? true,
    callAllowed: place.callAllowed ?? noiseLevel === "TALK",
    laptopAllowed: place.laptopAllowed ?? true,
    averageRating: place.averageRating ?? place.rating ?? 4.5,
    minimumHourlyPrice: place.minimumHourlyPrice ?? hourlyPrice,
    maximumHourlyPrice: place.maximumHourlyPrice ?? hourlyPrice,
    ageRestriction: place.ageRestriction || "ALL_AGES",
    callAvailability:
      place.callAvailability ||
      (noiseLevel === "TALK" ? "ALLOWED" : "NOT_ALLOWED"),
    noiseDistribution: place.noiseDistribution || {
      quiet: 0,
      normal: 0,
      talk: 0,
    },
  };
}

function getPlaces(url) {
  let places = MOCK_PLACES.map(toUiPlace);
  const query = url.searchParams.get("query")?.trim().toLowerCase();
  const noiseLevel = url.searchParams.get("noiseLevel");
  const sort = url.searchParams.get("sort");

  if (query) {
    places = places.filter((place) =>
      `${place.name} ${place.address} ${place.category}`
        .toLowerCase()
        .includes(query),
    );
  }
  if (noiseLevel) {
    places = places.filter(
      (place) =>
        place.noiseLevel === noiseLevel || place.category === noiseLevel,
    );
  }
  if (sort === "PRICE_ASC") {
    places.sort((first, second) => first.hourlyPrice - second.hourlyPrice);
  } else if (sort === "QUIET") {
    places.sort((first, second) =>
      first.noiseLevel.localeCompare(second.noiseLevel),
    );
  } else {
    places.sort(
      (first, second) => first.distanceMeters - second.distanceMeters,
    );
  }

  return places;
}

export async function mockApiRequest(path, { body, method = "GET" } = {}) {
  await new Promise((resolve) => setTimeout(resolve, 200));

  const url = new URL(path, "http://moss.local");
  const cleanPath = url.pathname;
  const requestMethod = method.toUpperCase();

  if (cleanPath === "/auth/login" && requestMethod === "POST") {
    if (
      body?.email !== MOCK_TEST_ACCOUNT.email ||
      body?.password !== MOCK_TEST_ACCOUNT.password
    ) {
      throw new Error("이메일 또는 비밀번호를 확인해 주세요.");
    }

    return {
      accessToken: "mock-access-token-12345",
      refreshToken: "mock-refresh-token-67890",
      user: MOCK_USER,
    };
  }

  if (cleanPath.startsWith("/auth/signup") && requestMethod === "POST") {
    return {
      message: "회원가입이 완료되었습니다.",
      user: MOCK_USER,
    };
  }

  if (
    (cleanPath === "/auth/profile" || cleanPath === "/users/me") &&
    requestMethod === "GET"
  ) {
    return {
      ...MOCK_USER,
      favoriteCount: favoriteIds.size,
    };
  }

  if (cleanPath === "/auth/logout" && requestMethod === "POST") {
    return null;
  }

  if (
    ["/main/places", "/places/search", "/search/places", "/places"].includes(
      cleanPath,
    ) &&
    requestMethod === "GET"
  ) {
    const places = getPlaces(url);
    return {
      places,
      content: places,
      totalCount: places.length,
    };
  }

  if (cleanPath === "/favorites" && requestMethod === "GET") {
    const places = MOCK_PLACES.filter((place) => favoriteIds.has(place.id)).map(
      toUiPlace,
    );
    return { places, favorites: places, content: places };
  }

  const favoriteMatch = cleanPath.match(/^\/favorites\/([^/]+)$/);
  if (favoriteMatch && ["POST", "DELETE"].includes(requestMethod)) {
    const placeId = Number(decodeURIComponent(favoriteMatch[1]));
    if (!MOCK_PLACES.some((place) => place.id === placeId)) {
      throw new Error("[Mock API] 찜할 장소를 찾을 수 없습니다.");
    }

    if (requestMethod === "POST") {
      favoriteIds.add(placeId);
    } else {
      favoriteIds.delete(placeId);
    }
    return null;
  }

  if (
    ["/reviews/me", "/review/my", "/users/me/reviews"].includes(cleanPath) &&
    requestMethod === "GET"
  ) {
    return MOCK_REVIEWS;
  }

  if (cleanPath === "/reports/my" && requestMethod === "GET") {
    return MOCK_REPORTS;
  }

  const placeDetailMatch = cleanPath.match(/^\/places\/(\d+)$/);
  if (placeDetailMatch && requestMethod === "GET") {
    const id = Number(placeDetailMatch[1]);
    const place = MOCK_PLACES.find((item) => item.id === id);
    if (!place) {
      throw new Error("[Mock API] 장소를 찾을 수 없습니다.");
    }
    return {
      ...toUiPlace(place),
      reviews: MOCK_REVIEWS.filter((review) => review.placeId === place.id),
    };
  }

  if (cleanPath === "/reviews" && requestMethod === "POST") {
    return {
      id: Date.now(),
      ...body,
      createdAt: new Date().toISOString(),
    };
  }

  throw new Error(
    `[Mock API] 지원하지 않는 요청입니다: ${requestMethod} ${cleanPath}`,
  );
}
