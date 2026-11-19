import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import LoginHeader from "./LoginHeader";
import LoginFooter from "./LoginFooter";

const inputStyle =
  "h-[50px] w-full rounded-xl border border-[#DCE5DD] bg-white px-4 text-sm outline-none transition focus:border-[#29483B]";

export default function AccountHelpPage() {
  const [activeTab, setActiveTab] = useState("id");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetExpiresAt, setResetExpiresAt] = useState("");
  const [foundAccount, setFoundAccount] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isIdTab = activeTab === "id";

  function changeTab(tab) {
    setActiveTab(tab);
    setMessage("");
    setErrorMessage("");
    setFoundAccount(null);
    setResetToken("");
    setResetExpiresAt("");
  }

  async function handleSendCode() {
    setMessage("");
    setErrorMessage("");
    try {
      await apiRequest("/auth/send-email", {
        method: "POST",
        body: { email: email.trim() },
      });
      setMessage("인증번호를 이메일로 발송했습니다. 유효 시간은 2분입니다.");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "인증번호를 발송하지 못했습니다.",
      );
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      if (isIdTab) {
        const account = await apiRequest("/auth/find-id", {
          method: "POST",
          body: {
            name: name.trim(),
            number: phone.replace(/[\s-]/g, ""),
          },
        });
        setFoundAccount(account);
      } else if (!resetToken) {
        const verification = await apiRequest("/auth/verify-email", {
          method: "POST",
          body: { email: email.trim(), code },
        });
        setResetToken(verification.resetToken);
        setResetExpiresAt(verification.expiresAt);
        setMessage("이메일 인증이 완료되었습니다. 새 비밀번호를 설정해 주세요.");
      } else {
        await apiRequest("/auth/reset-password", {
          method: "PATCH",
          body: { resetToken, password, passwordConfirm },
        });
        setMessage("비밀번호가 변경되었습니다. 새 비밀번호로 로그인해 주세요.");
        setResetToken("");
        setResetExpiresAt("");
        setPassword("");
        setPasswordConfirm("");
        setCode("");
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "요청을 처리하지 못했습니다.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5EE] text-[#18271F]">
      <LoginHeader />
      <main className="w-full flex-1 px-5 py-[52px] sm:px-8 lg:px-[250px]">
        <div className="mx-auto flex w-full max-w-[940px] flex-col gap-[26px]">
          <section>
            <p className="mb-3 text-xs font-bold tracking-wide text-[#4F705E]">
              ACCOUNT HELP
            </p>
            <h1 className="mb-3 text-3xl font-extrabold tracking-tight sm:text-[36px]">
              계정 정보를 찾아드릴게요
            </h1>
            <p className="text-sm leading-6 text-[#718077]">
              가입할 때 사용한 정보를 입력해 주세요.
            </p>
          </section>

          <section className="w-full rounded-[24px] bg-white p-5 shadow-[0_12px_35px_rgba(35,58,45,0.07)] sm:p-8 lg:p-10">
            <div className="mb-8 grid grid-cols-2 rounded-xl bg-[#EDF2EB] p-1.5">
              <button
                type="button"
                onClick={() => changeTab("id")}
                className={`min-h-[48px] rounded-lg px-3 py-3 text-sm font-bold ${
                  isIdTab ? "bg-white text-[#29483B] shadow-sm" : "text-[#65736B]"
                }`}
              >
                아이디 찾기
              </button>
              <button
                type="button"
                onClick={() => changeTab("password")}
                className={`min-h-[48px] rounded-lg px-3 py-3 text-sm font-bold ${
                  !isIdTab ? "bg-white text-[#29483B] shadow-sm" : "text-[#65736B]"
                }`}
              >
                비밀번호 재설정
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.05fr_1fr] lg:gap-9">
              <form onSubmit={handleSubmit} className="min-w-0">
                <h2 className="mb-2 text-xl font-extrabold">
                  {isIdTab ? "연락처로 아이디 찾기" : "비밀번호 재설정"}
                </h2>
                <p className="mb-7 text-sm leading-6 text-[#718077]">
                  {isIdTab
                    ? "가입 시 입력한 이름과 휴대폰 번호를 입력해 주세요."
                    : "가입한 이메일로 인증한 뒤 새 비밀번호를 설정합니다."}
                </p>

                {isIdTab ? (
                  <>
                    <label className="mb-2 block text-sm font-bold" htmlFor="account-name">
                      이름
                    </label>
                    <input
                      id="account-name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="이름을 입력해 주세요"
                      className={`${inputStyle} mb-5`}
                    />
                    <label className="mb-2 block text-sm font-bold" htmlFor="account-phone">
                      휴대폰 번호
                    </label>
                    <input
                      id="account-phone"
                      required
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="010-0000-0000"
                      className={inputStyle}
                    />
                    {foundAccount && (
                      <div role="status" className="mt-5 rounded-xl bg-[#EDF2EB] p-4">
                        <p className="text-xs text-[#65736B]">찾은 아이디</p>
                        <p className="mt-1 font-bold text-[#29483B]">
                          {foundAccount.email}
                        </p>
                        <p className="mt-1 text-xs text-[#829087]">
                          가입일: {foundAccount.createdAt}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <label className="mb-2 block text-sm font-bold" htmlFor="account-email">
                      가입 이메일
                    </label>
                    <div className="mb-5 flex gap-2">
                      <input
                        id="account-email"
                        required
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="가입 시 사용한 이메일"
                        className={inputStyle}
                        disabled={Boolean(resetToken)}
                      />
                      <button
                        type="button"
                        onClick={handleSendCode}
                        disabled={Boolean(resetToken)}
                        className="shrink-0 rounded-xl border border-[#DCE5DD] px-3 text-xs font-bold text-[#4F705E] disabled:opacity-50"
                      >
                        인증번호 받기
                      </button>
                    </div>

                    {!resetToken ? (
                      <>
                        <label className="mb-2 block text-sm font-bold" htmlFor="email-code">
                          이메일 인증번호
                        </label>
                        <input
                          id="email-code"
                          required
                          value={code}
                          onChange={(event) => setCode(event.target.value)}
                          placeholder="인증번호 6자리"
                          maxLength={6}
                          inputMode="numeric"
                          className={inputStyle}
                        />
                      </>
                    ) : (
                      <>
                        <label className="mb-2 block text-sm font-bold" htmlFor="new-password">
                          새 비밀번호
                        </label>
                        <input
                          id="new-password"
                          required
                          type="password"
                          minLength={6}
                          maxLength={15}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          className={`${inputStyle} mb-5`}
                        />
                        <label className="mb-2 block text-sm font-bold" htmlFor="password-confirm">
                          새 비밀번호 확인
                        </label>
                        <input
                          id="password-confirm"
                          required
                          type="password"
                          minLength={6}
                          maxLength={15}
                          value={passwordConfirm}
                          onChange={(event) => setPasswordConfirm(event.target.value)}
                          className={inputStyle}
                        />
                      </>
                    )}
                  </>
                )}

                {message && (
                  <p role="status" className="mt-4 text-sm text-[#29483B]">
                    {message}
                  </p>
                )}
                {errorMessage && (
                  <p role="alert" className="mt-4 text-sm text-[#9B493F]">
                    {errorMessage}
                  </p>
                )}
                {!isIdTab && resetToken && (
                  <p className="mt-3 text-xs text-[#829087]">
                    인증 만료:{" "}
                    {new Date(resetExpiresAt).toLocaleString("ko-KR")}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-7 flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-[#29483B] text-sm font-bold text-white disabled:opacity-50"
                >
                  {isSubmitting
                    ? "처리 중..."
                    : isIdTab
                      ? "아이디 확인하기"
                      : resetToken
                        ? "비밀번호 변경하기"
                        : "인증번호 확인하기"}
                  <span aria-hidden="true">→</span>
                </button>
              </form>

              <div className="flex min-w-0 flex-col gap-5">
                <section className="rounded-[20px] bg-[#EDF2EB] p-5 sm:p-6">
                  <h3 className="text-sm font-extrabold">
                    {isIdTab ? "아이디 찾기" : "안전한 비밀번호 재설정"}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#718077]">
                    {isIdTab
                      ? "가입 시 등록한 이름과 전화번호가 일치하면 이메일 계정을 확인할 수 있습니다."
                      : "이메일 인증번호는 2분간 유효합니다. 인증 후 서버가 발급한 재설정 토큰으로 비밀번호를 변경합니다."}
                  </p>
                </section>
                <section className="flex-1 rounded-[20px] bg-[#F7F3E7] p-5 sm:p-6">
                  <h3 className="text-sm font-extrabold">개인정보 보호 안내</h3>
                  <p className="mt-3 text-sm leading-7 text-[#718077]">
                    입력한 정보가 계정 정보와 일치하지 않으면 요청이 완료되지 않습니다.
                    인증 수단을 사용할 수 없다면 고객센터에 문의해 주세요.
                  </p>
                </section>
              </div>
            </div>

            <div className="mt-7 text-center">
              <Link to="/login" className="text-sm font-bold text-[#29483B] hover:underline">
                ← 로그인으로 돌아가기
              </Link>
            </div>
          </section>
        </div>
      </main>
      <LoginFooter />
    </div>
  );
}
