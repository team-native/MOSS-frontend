import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest } from "../../api/client";

const issueTypes = [
  ["PRICE", "가격"],
  ["AGE_RESTRICTION", "연령 제한"],
  ["OPERATING_HOURS", "운영 시간"],
  ["NOISE", "소음 정보"],
  ["FACILITIES", "시설"],
  ["OTHER", "기타"],
];

const placeTypes = [
  ["STUDY_CAFE", "스터디카페"],
  ["CAFE", "카페"],
  ["LIBRARY", "도서관"],
  ["OTHER", "기타"],
];

const statusNames = {
  RECEIVED: "접수",
  UNDER_REVIEW: "검토 중",
  ACCEPTED: "승인",
  COMPLETED: "처리 완료",
  REJECTED: "반려",
};

const reportTypeNames = {
  STUDY_SPOT: "새 스팟 제보",
  INFO_ERROR: "정보 오류 제보",
  REVIEW: "리뷰 신고",
};

export default function ReportPage() {
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [formType, setFormType] = useState("");
  const [placeId, setPlaceId] = useState(searchParams.get("placeId") || "");
  const [issueType, setIssueType] = useState("OPERATING_HOURS");
  const [placeName, setPlaceName] = useState("");
  const [address, setAddress] = useState("");
  const [placeType, setPlaceType] = useState("STUDY_CAFE");
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest("/reports/my")
      .then((response) => {
        if (!cancelled) setReports(response);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error instanceof Error ? error.message : "제보 내역을 불러오지 못했습니다.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function openReport(reportId) {
    setErrorMessage("");
    try {
      const report = await apiRequest(`/reports/my/${encodeURIComponent(reportId)}`);
      setSelectedReport(report);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "제보 상세를 불러오지 못했습니다.",
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const requestBody =
        formType === "INFO_ERROR"
          ? {
              placeId: Number(placeId),
              issueType,
              content: content.trim(),
              photoUrls: [],
            }
          : {
              placeName: placeName.trim(),
              address: address.trim(),
              placeType,
              recommendationReason: content.trim(),
              photoUrls: [],
            };
      const submittedReport = await apiRequest(
        formType === "INFO_ERROR"
          ? "/reports/info-errors"
          : "/reports/study-spots",
        { method: "POST", body: requestBody },
      );
      setContent("");
      setFormType("");
      setSuccessMessage(
        formType === "STUDY_SPOT" && submittedReport.alreadyRegistered
          ? "장소가 이미 등록되어 있습니다."
          : "제보가 접수되었습니다.",
      );
      try {
        const refreshedReports = await apiRequest("/reports/my");
        setReports(refreshedReports);
      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? `제보는 접수됐지만 목록을 새로고침하지 못했습니다: ${error.message}`
            : "제보는 접수됐지만 목록을 새로고침하지 못했습니다.",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "제보를 등록하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const processingCount = reports.filter((report) =>
    ["RECEIVED", "UNDER_REVIEW"].includes(report.status),
  ).length;
  const completedCount = reports.filter(
    (report) => ["ACCEPTED", "COMPLETED"].includes(report.status),
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF9F5] px-6 py-10 text-[#1A2920] sm:px-10 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-[11px] font-bold tracking-widest text-[#4F705E]">
              MY REPORTS
            </span>
            <h1 className="mt-2 text-[32px] font-black tracking-tight sm:text-[38px]">
              내 제보
            </h1>
            <p className="mt-1 text-[14px] text-[#5D6B63]">
              장소 정보 오류를 알리거나 새로운 스팟을 제보할 수 있어요.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedReport(null);
                setFormType("INFO_ERROR");
              }}
              className="rounded-full border border-[#E2E8E4] bg-white px-4 py-3 text-[13px] font-bold text-[#29483B]"
            >
              정보 오류 제보
            </button>
            <button
              onClick={() => {
                setSelectedReport(null);
                setFormType("STUDY_SPOT");
              }}
              className="rounded-full bg-[#29483B] px-5 py-3 text-[13px] font-bold text-white"
            >
              새 스팟 제보
            </button>
          </div>
        </section>

        {errorMessage && (
          <p role="alert" className="mb-4 text-sm text-[#9B493F]">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p role="status" className="mb-4 text-sm text-[#29483B]">
            {successMessage}
          </p>
        )}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["전체 제보", reports.length],
            ["검토 중", processingCount],
            ["정보 반영", completedCount],
          ].map(([label, count]) => (
            <div
              key={label}
              className="rounded-[22px] border border-[#E2E8E4] bg-white p-5"
            >
              <div className="flex items-baseline gap-2">
                <span className="text-[28px] font-black">{count}</span>
                <span className="text-[14px] font-bold">{label}</span>
              </div>
            </div>
          ))}
        </section>

        {formType && (
          <form
            onSubmit={handleSubmit}
            className="mb-8 rounded-[22px] border border-[#E2E8E4] bg-white p-5 sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {formType === "INFO_ERROR" ? "정보 오류 제보" : "새 스팟 제보"}
              </h2>
              <button
                type="button"
                onClick={() => setFormType("")}
                className="text-sm text-[#65736B]"
              >
                닫기
              </button>
            </div>

            {formType === "INFO_ERROR" ? (
              <>
                <label className="mb-4 block text-sm font-bold">
                  장소 ID
                  <input
                    type="number"
                    min="1"
                    required
                    value={placeId}
                    onChange={(event) => setPlaceId(event.target.value)}
                    placeholder="장소 상세 화면에서 정보 오류 제보를 선택하면 자동 입력됩니다."
                    className="mt-2 h-11 w-full rounded-xl border border-[#DCE5DD] px-3 font-normal"
                  />
                </label>
                <label className="mb-4 block text-sm font-bold">
                  오류 항목
                  <select
                    value={issueType}
                    onChange={(event) => setIssueType(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-[#DCE5DD] bg-white px-3 font-normal"
                  >
                    {issueTypes.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="mb-4 block text-sm font-bold">
                  장소명
                  <input
                    required
                    maxLength={150}
                    value={placeName}
                    onChange={(event) => setPlaceName(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-[#DCE5DD] px-3 font-normal"
                  />
                </label>
                <label className="mb-4 block text-sm font-bold">
                  주소
                  <input
                    required
                    maxLength={500}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-[#DCE5DD] px-3 font-normal"
                  />
                </label>
                <label className="mb-4 block text-sm font-bold">
                  장소 유형
                  <select
                    value={placeType}
                    onChange={(event) => setPlaceType(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-[#DCE5DD] bg-white px-3 font-normal"
                  >
                    {placeTypes.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}

            <label className="mb-4 block text-sm font-bold">
              {formType === "INFO_ERROR" ? "오류 내용" : "추천 이유 (선택)"}
              <textarea
                required={formType === "INFO_ERROR"}
                minLength={formType === "INFO_ERROR" ? 10 : undefined}
                maxLength={500}
                rows={4}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[#DCE5DD] p-3 font-normal"
              />
            </label>
            <p className="mb-4 text-xs text-[#8E9B93]">
              사진 URL 목록을 받는 API만 제공되어 사진 첨부는 생략합니다.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[#29483B] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {isSubmitting ? "등록 중..." : "제보 접수"}
            </button>
          </form>
        )}

        {selectedReport && (
          <section className="mb-6 rounded-[22px] border border-[#E2E8E4] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold">
                제보 상세 · {selectedReport.reportNumber}
              </h2>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-sm text-[#65736B]"
              >
                닫기
              </button>
            </div>
            <p className="mt-3 text-sm font-bold">
              {selectedReport.placeName || reportTypeNames[selectedReport.reportType]}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-[#5D6B63]">
              {selectedReport.content || selectedReport.recommendationReason}
            </p>
            {selectedReport.resultReason && (
              <p className="mt-3 text-sm text-[#65736B]">
                처리 결과: {selectedReport.resultReason}
              </p>
            )}
          </section>
        )}

        <section>
          <h2 className="mb-4 text-[20px] font-black">제보 내역</h2>
          {isLoading ? (
            <p className="py-6 text-sm text-[#65736B]">제보 내역을 불러오는 중입니다.</p>
          ) : reports.length === 0 ? (
            <p className="rounded-[22px] bg-white p-6 text-sm text-[#65736B]">
              제보 내역이 없습니다.
            </p>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <article
                  key={report.id}
                  className="flex items-start justify-between gap-4 rounded-[22px] border border-[#E2E8E4] bg-white p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-[14px] font-bold">
                        {report.placeName || reportTypeNames[report.reportType]}
                      </strong>
                      <span className="rounded-full bg-[#EDF2EE] px-2 py-1 text-[11px] font-semibold text-[#29483B]">
                        {statusNames[report.status] || report.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#8E9B93]">
                      {reportTypeNames[report.reportType]} · {report.issueType}
                    </p>
                    <p className="mt-1 text-[13px] text-[#5D6B63]">
                      {report.content || report.recommendationReason}
                    </p>
                    <time className="mt-2 block text-[11px] text-[#8E9B93]">
                      {new Date(report.createdAt).toLocaleDateString("ko-KR")}
                    </time>
                  </div>
                  <button
                    onClick={() => openReport(report.id)}
                    className="shrink-0 rounded-lg border border-[#E2E8E4] px-3 py-1.5 text-[12px] font-bold text-[#29483B]"
                  >
                    상세 보기
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
