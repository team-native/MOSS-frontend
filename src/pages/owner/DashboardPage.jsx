import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import { businessPlacePath } from "../../api/business";

function StatCard({ value, label, description }) {
  return (
    <div className="rounded-2xl border border-[#E5EAE4] bg-white p-4">
      <div className="flex items-center gap-2">
        <strong className="text-2xl font-extrabold text-[#263A30]">{value}</strong>
        <span className="text-xs text-[#53665A]">{label}</span>
      </div>
      <p className="mt-1 text-xs text-[#829087]">{description}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadDashboard() {
      try {
        const response = await apiRequest(businessPlacePath("/dashboard"));
        if (!cancelled) setDashboard(response);
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "대시보드를 불러오지 못했습니다.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#F7F5EE] px-6 py-16 text-sm text-[#829087]">
        대시보드를 불러오는 중입니다.
      </main>
    );
  }

  if (!dashboard) {
    return (
      <main className="min-h-screen bg-[#F7F5EE] px-6 py-16">
        <p role="alert" className="text-sm text-[#9B493F]">
          {errorMessage || "대시보드 정보를 찾을 수 없습니다."}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] bg-[#F7F5EE] px-5 pb-10 pt-[52px] sm:px-8 sm:pb-[72px] lg:px-[72px]">
      <section className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-bold tracking-wide text-[#52745F]">
            BUSINESS DASHBOARD
          </p>
          <h1 className="text-2xl font-extrabold text-[#18271F] sm:text-[32px]">
            {dashboard.placeName}
          </h1>
          <p className="mt-2 text-xs text-[#829087]">
            매장 리뷰와 운영 정보를 확인하세요.
          </p>
        </div>
        <Link
          to="/owner/store"
          className="rounded-xl bg-[#29483B] px-4 py-3 text-xs font-bold text-white"
        >
          매장 정보 수정 ›
        </Link>
      </section>

      {errorMessage && (
        <p role="alert" className="mb-4 text-sm text-[#9B493F]">
          {errorMessage}
        </p>
      )}

      <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#52745F] p-5 text-white">
        <div>
          <span className="rounded-full bg-white px-2 py-1 text-[10px] font-bold text-[#29483B]">
            {dashboard.publiclyVisible ? "공개 중" : "비공개"}
          </span>
          <p className="mt-3 text-xs text-white/80">
            정보 마지막 수정:{" "}
            {dashboard.informationUpdatedAt
              ? new Date(dashboard.informationUpdatedAt).toLocaleString("ko-KR")
              : "기록 없음"}
          </p>
        </div>
        <Link
          to="/owner/review"
          className="rounded-xl bg-white px-4 py-3 text-xs font-bold text-[#29483B]"
        >
          미답변 리뷰 {dashboard.unansweredReviewCount}개
        </Link>
      </section>

      <section className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          value={dashboard.totalReviewCount}
          label="누적 리뷰"
          description="매장에 작성된 리뷰"
        />
        <StatCard
          value={dashboard.recentSevenDayReviewCount}
          label="최근 7일 리뷰"
          description={`이전 7일 ${dashboard.previousSevenDayReviewCount}개`}
        />
        <StatCard
          value={dashboard.unansweredReviewCount}
          label="답글 필요"
          description="아직 답글이 없는 리뷰"
        />
        <StatCard
          value={dashboard.pendingInfoErrorReportCount}
          label="정보 오류 제보"
          description="확인이 필요한 제보"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5EAE4] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#263A30]">최근 리뷰</h2>
            <Link to="/owner/review" className="text-xs font-bold text-[#29483B]">
              리뷰 관리 →
            </Link>
          </div>
          {dashboard.recentReviews.map((review) => (
            <article
              key={review.reviewId}
              className="border-b border-[#EAEFEA] py-3 last:border-0"
            >
              <div className="flex items-center justify-between gap-3">
                <strong className="text-xs text-[#263A30]">
                  ★ {Number(review.rating).toFixed(1)}
                </strong>
                <span className="text-[10px] text-[#829087]">
                  {review.answered ? "답글 완료" : "답글 필요"}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-[#829087]">
                {review.content}
              </p>
            </article>
          ))}
          {dashboard.recentReviews.length === 0 && (
            <p className="py-4 text-xs text-[#829087]">아직 등록된 리뷰가 없습니다.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5EAE4] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#263A30]">
              최근 정보 오류 제보
            </h2>
            <Link to="/owner/store" className="text-xs font-bold text-[#29483B]">
              매장 정보 확인 →
            </Link>
          </div>
          {dashboard.recentInfoErrorReports.map((report) => (
            <article
              key={report.reportId}
              className="border-b border-[#EAEFEA] py-3 last:border-0"
            >
              <div className="flex justify-between gap-3">
                <strong className="text-xs text-[#263A30]">
                  {report.issueType}
                </strong>
                <span className="text-[10px] text-[#829087]">{report.status}</span>
              </div>
              <p className="mt-1 text-xs text-[#829087]">{report.content}</p>
            </article>
          ))}
          {dashboard.recentInfoErrorReports.length === 0 && (
            <p className="py-4 text-xs text-[#829087]">최근 제보가 없습니다.</p>
          )}
        </div>
      </section>
    </main>
  );
}
