import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../../api/client";
import { getCurrentCoordinates } from "../../api/location";
import { endSession } from "../../auth/session";

const buttonStyle =
  "rounded-full border border-[#E2E8E4] bg-white px-4 py-2.5 text-[13px] font-bold text-[#29483B] transition hover:bg-[#EDF2EE]";

const gradeNames = {
  MIDDLE: "중학생",
  HIGH: "고등학생",
  UNIV: "대학생",
};

const reportStatusNames = {
  RECEIVED: "접수",
  UNDER_REVIEW: "검토 중",
  ACCEPTED: "승인",
  COMPLETED: "처리 완료",
  REJECTED: "반려",
};

export default function MyPage() {
  const navigate = useNavigate();
  const toastTimer = useRef(null);
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadProfileData() {
      try {
        const [profileResponse, reviewResponse, reportResponse] =
          await Promise.all([
            apiRequest("/auth/profile"),
            apiRequest("/review/my"),
            apiRequest("/reports/my"),
          ]);
        if (cancelled) return;
        setProfile(profileResponse);
        setReviews(reviewResponse);
        setReports(reportResponse);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "내 정보를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }

      try {
        const coordinates = await getCurrentCoordinates();
        const params = new URLSearchParams(coordinates);
        const favoriteResponse = await apiRequest(`/favorites?${params}`);
        if (!cancelled) setFavorites(favoriteResponse.places);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage((current) =>
            current
              ? `${current} ${error instanceof Error ? error.message : "찜 목록을 불러오지 못했습니다."}`
              : error instanceof Error
                ? error.message
                : "찜 목록을 불러오지 못했습니다.",
          );
        }
      }
    }

    loadProfileData();
    return () => {
      cancelled = true;
      window.clearTimeout(toastTimer.current);
    };
  }, []);

  function notify(text) {
    setMessage(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setMessage(""), 2500);
  }

  async function editProfile() {
    if (!profile) return;
    const name = window.prompt("이름", profile.name);
    if (name === null) return;
    const number = window.prompt("전화번호", profile.number);
    if (number === null) return;
    const grade = window.prompt(
      "학년 코드 (MIDDLE, HIGH, UNIV)",
      profile.grade,
    );
    if (grade === null) return;

    try {
      const updatedProfile = await apiRequest("/auth/profile", {
        method: "PATCH",
        body: { name: name.trim(), number: number.trim(), grade: grade.trim() },
      });
      setProfile((current) => ({ ...current, ...updatedProfile }));
      notify("회원 정보가 수정되었습니다.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "회원 정보를 수정하지 못했습니다.",
      );
    }
  }

  async function requestAccountDeletion() {
    if (
      !window.confirm(
        "회원 탈퇴를 요청할까요? 탈퇴 요청 후 30일의 유예 기간이 적용됩니다.",
      )
    ) {
      return;
    }

    try {
      await apiRequest("/auth/delete-account", { method: "POST" });
      endSession();
      navigate("/login", { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "탈퇴 요청을 처리하지 못했습니다.",
      );
    }
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "로그아웃하지 못했습니다.",
      );
      return;
    }
    endSession();
    navigate("/login", { replace: true });
  }

  async function removeFavorite(placeId) {
    try {
      await apiRequest(`/favorites/${encodeURIComponent(placeId)}`, {
        method: "DELETE",
      });
      setFavorites((previous) =>
        previous.filter((place) => place.id !== placeId),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "찜을 해제하지 못했습니다.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F5] font-sans text-[#1A2920]">
      {message && (
        <div
          role="status"
          className="fixed left-1/2 top-5 z-50 -translate-x-1/2 rounded-xl bg-[#29483B] px-5 py-3 text-[13px] text-white shadow-lg"
        >
          {message}
        </div>
      )}

      <section className="flex flex-col justify-between gap-5 px-6 pb-8 pt-10 sm:px-10 lg:flex-row lg:items-end lg:px-16">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-[#4F705E]">
            MY MOSS
          </span>
          <h1 className="mb-3 mt-2 text-[32px] font-black tracking-tight sm:text-[38px]">
            나의 공간 기록
          </h1>
          <p className="text-[14px] leading-relaxed text-[#5D6B63]">
            찜한 장소와 내가 남긴 이야기를 한눈에 모아보세요.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button className={buttonStyle} onClick={() => navigate("/reports")}>
            새 스팟 제보
          </button>
          <button
            className="rounded-full bg-[#29483B] px-5 py-3 text-[13px] font-bold text-white transition hover:bg-[#1A2920]"
            onClick={editProfile}
          >
            회원 정보 수정
          </button>
        </div>
      </section>

      <main className="grid grid-cols-1 items-start gap-6 px-6 pb-16 sm:px-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-16">
        {profile && (
          <aside>
            <section className="rounded-[24px] bg-[#4F705E] p-5 text-white sm:p-6">
              <h2 className="text-[16px] font-extrabold">{profile.name}</h2>
              <p className="mt-1.5 break-all text-[12px] text-[#E3ECE7]">
                {profile.email}
              </p>
              <p className="mt-1 text-[12px] text-[#E3ECE7]">
                {gradeNames[profile.grade] || profile.grade}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/20 pt-4 text-center">
                <div>
                  <strong className="text-xl">{profile.reviewCount}</strong>
                  <p className="text-[11px] text-[#E3ECE7]">작성 리뷰</p>
                </div>
                <div>
                  <strong className="text-xl">{profile.reportCount}</strong>
                  <p className="text-[11px] text-[#E3ECE7]">내 제보</p>
                </div>
              </div>
            </section>
            <section className="mt-4 rounded-[22px] border border-[#E2E8E4] bg-white p-4">
              <p className="mb-3 px-2 text-[11px] font-bold text-[#8E9B93]">
                MY MENU
              </p>
              <button
                onClick={() => navigate("/my-reviews")}
                className="block w-full rounded-xl px-3 py-3 text-left text-[13px] text-[#5D6B63] hover:bg-[#EDF2EE]"
              >
                내가 쓴 리뷰 <span className="float-right">{profile.reviewCount}</span>
              </button>
              <button
                onClick={() => navigate("/reports")}
                className="block w-full rounded-xl px-3 py-3 text-left text-[13px] text-[#5D6B63] hover:bg-[#EDF2EE]"
              >
                내 제보 <span className="float-right">{profile.reportCount}</span>
              </button>
              <button
                onClick={() => navigate("/favorite")}
                className="block w-full rounded-xl px-3 py-3 text-left text-[13px] text-[#5D6B63] hover:bg-[#EDF2EE]"
              >
                찜 목록 <span className="float-right">{favorites.length}</span>
              </button>
              <div className="my-2 border-t border-[#E2E8E4]" />
              <button
                onClick={logout}
                className="block w-full rounded-xl px-3 py-3 text-left text-[13px] text-[#5D6B63] hover:bg-[#EDF2EE]"
              >
                로그아웃
              </button>
              <button
                onClick={requestAccountDeletion}
                className="block w-full rounded-xl px-3 py-3 text-left text-[13px] text-[#C95B4A] hover:bg-[#FDF2F0]"
              >
                회원 탈퇴
              </button>
            </section>
          </aside>
        )}

        <div className="min-w-0">
          {errorMessage && (
            <p role="alert" className="mb-4 text-sm text-[#9B493F]">
              {errorMessage}
            </p>
          )}
          {isLoading ? (
            <p className="py-8 text-sm text-[#65736B]">
              내 정보를 불러오는 중입니다.
            </p>
          ) : (
            <>
              <section>
                <h2 className="text-[24px] font-black tracking-tight">활동 요약</h2>
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    ["작성한 리뷰", profile?.reviewCount ?? reviews.length, "/my-reviews"],
                    ["내 제보", profile?.reportCount ?? reports.length, "/reports"],
                    ["찜한 장소", favorites.length, "/favorite"],
                  ].map(([label, count, path]) => (
                    <button
                      key={label}
                      onClick={() => navigate(path)}
                      className="rounded-[22px] border border-[#E2E8E4] bg-white p-5 text-left transition hover:border-[#29483B]"
                    >
                      <strong className="text-[26px] font-black">{count}</strong>
                      <span className="ml-2 text-[13px] font-bold">{label}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="mt-10">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-[24px] font-black tracking-tight">
                      최근 찜한 장소
                    </h2>
                    <p className="mt-2 text-[14px] text-[#5D6B63]">
                      저장한 장소를 다시 확인해 보세요.
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("/favorite")}
                    className="text-[13px] font-bold text-[#29483B]"
                  >
                    전체 보기 →
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {favorites.slice(0, 3).map((place) => (
                    <article
                      key={place.id}
                      className="rounded-[22px] border border-[#E2E8E4] bg-white p-4"
                    >
                      <div className="flex justify-between gap-2">
                        <button
                          onClick={() => navigate(`/place/${place.id}`)}
                          className="text-left text-[16px] font-extrabold"
                        >
                          {place.name}
                        </button>
                        <button
                          onClick={() => removeFavorite(place.id)}
                          aria-label={`${place.name} 찜 해제`}
                          className="text-[#4F705E]"
                        >
                          ♥
                        </button>
                      </div>
                      <p className="mt-1 text-[12px] text-[#5D6B63]">
                        {place.address}
                      </p>
                    </article>
                  ))}
                  {favorites.length === 0 && (
                    <p className="text-sm text-[#65736B]">저장한 장소가 없습니다.</p>
                  )}
                </div>
              </section>

              <section className="mt-10 grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className="rounded-[22px] border border-[#E2E8E4] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-[#E2E8E4] pb-4">
                    <h2 className="text-[19px] font-extrabold">최근 작성한 리뷰</h2>
                    <button
                      onClick={() => navigate("/my-reviews")}
                      className="text-[12px] font-bold text-[#4F705E]"
                    >
                      전체 보기
                    </button>
                  </div>
                  {reviews.slice(0, 3).map((review) => (
                    <article
                      key={review.id}
                      className="border-b border-[#E2E8E4] py-4 last:border-0"
                    >
                      <div className="flex justify-between gap-3">
                        <h3 className="text-[14px] font-bold">{review.placeName}</h3>
                        <span className="shrink-0 text-[12px] font-bold text-[#EAA850]">
                          ★ {Number(review.rating).toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] leading-6 text-[#5D6B63]">
                        {review.content}
                      </p>
                      <time className="mt-1 block text-[11px] text-[#8E9B93]">
                        {new Date(review.createdAt).toLocaleDateString("ko-KR")}
                      </time>
                    </article>
                  ))}
                  {reviews.length === 0 && (
                    <p className="py-5 text-sm text-[#65736B]">작성한 리뷰가 없습니다.</p>
                  )}
                </div>

                <div className="rounded-[22px] border border-[#E4D9C5] bg-[#F1E7D4] p-5 sm:p-6">
                  <div className="flex items-center justify-between border-b border-[#E4D9C5] pb-4">
                    <h2 className="text-[19px] font-extrabold">내 제보</h2>
                    <button
                      onClick={() => navigate("/reports")}
                      className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#29483B]"
                    >
                      전체 보기
                    </button>
                  </div>
                  {reports.slice(0, 3).map((report) => (
                    <article
                      key={report.id}
                      className="flex justify-between gap-3 border-b border-[#E4D9C5] py-4 last:border-0"
                    >
                      <div>
                        <h3 className="text-[12px] font-bold">
                          {report.placeName || report.reportType}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[12px] text-[#5D6B63]">
                          {report.content || report.recommendationReason}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-[#5D6B63]">
                        {reportStatusNames[report.status] || report.status}
                      </span>
                    </article>
                  ))}
                  {reports.length === 0 && (
                    <p className="py-5 text-sm text-[#65736B]">제보 내역이 없습니다.</p>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
