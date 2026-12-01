import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../api/client";
import LoginHeader from "./LoginHeader";
import LoginFooter from "./LoginFooter";
import checkCircleIcon from "../../assets/check-circle.svg";
import checkIcon from "../../assets/check.svg";
import keyRoundIcon from "../../assets/key-round.svg";
import messageQuestionIcon from "../../assets/message-circle-question.svg";
import searchIcon from "../../assets/search.svg";

const inputStyle =
  "h-[50px] w-full rounded-xl border border-[#DCE5DD] bg-white px-4 text-sm outline-none transition focus:border-[#29483B]";

function EyeIcon({ visible }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      {visible ? (
        <>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a15 15 0 0 1-3.1 3.8" />
          <path d="M6.2 6.2C3.5 8.1 2 12 2 12s3.6 7 10 7c1.2 0 2.3-.2 3.3-.6" />
        </>
      )}
    </svg>
  );
}

export default function AccountHelpPage() {
  const [activeTab, setActiveTab] = useState("id");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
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
            <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wide text-[#4F705E]">
              <img src={searchIcon} alt="" className="h-4 w-4" />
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
                <span className="inline-flex items-center gap-2">
                  <img src={searchIcon} alt="" className="h-4 w-4" />
                  아이디 찾기
                </span>
              </button>
              <button
                type="button"
                onClick={() => changeTab("password")}
                className={`min-h-[48px] rounded-lg px-3 py-3 text-sm font-bold ${
                  !isIdTab ? "bg-white text-[#29483B] shadow-sm" : "text-[#65736B]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <img src={keyRoundIcon} alt="" className="h-4 w-4" />
                  비밀번호 재설정
                </span>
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
                        <div className="relative mb-5">
                          <input
                            id="new-password"
                            required
                            type={showPassword ? "text" : "password"}
                            minLength={6}
                            maxLength={15}
                            value={password}
                            onChange={(event) =>
                              setPassword(event.target.value)
                            }
                            className={`${inputStyle} pr-12`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPassword((visible) => !visible)
                            }
                            aria-label={
                              showPassword
                                ? "비밀번호 숨기기"
                                : "비밀번호 표시"
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7D887F]"
                          >
                            <EyeIcon visible={showPassword} />
                          </button>
                        </div>
                        <label className="mb-2 block text-sm font-bold" htmlFor="password-confirm">
                          새 비밀번호 확인
                        </label>
                        <div className="relative">
                          <input
                            id="password-confirm"
                            required
                            type={showPasswordConfirm ? "text" : "password"}
                            minLength={6}
                            maxLength={15}
                            value={passwordConfirm}
                            onChange={(event) =>
                              setPasswordConfirm(event.target.value)
                            }
                            className={`${inputStyle} pr-12`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswordConfirm((visible) => !visible)
                            }
                            aria-label={
                              showPasswordConfirm
                                ? "비밀번호 숨기기"
                                : "비밀번호 표시"
                            }
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7D887F]"
                          >
                            <EyeIcon visible={showPasswordConfirm} />
                          </button>
                        </div>
                      </>
                    )}
                  </>
                )}

                {message && (
                  <p
                    role="status"
                    className="mt-4 flex items-center gap-2 text-sm text-[#29483B]"
                  >
                    {resetToken && (
                      <img src={checkIcon} alt="" className="h-4 w-4" />
                    )}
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
                  {isIdTab && (
                    <img
                      src={searchIcon}
                      alt=""
                      className="h-[17px] w-[17px] brightness-0 invert"
                    />
                  )}
                  {!isIdTab && resetToken && (
                    <img src={checkIcon} alt="" className="h-4 w-4" />
                  )}
                </button>
              </form>

              <div className="flex min-w-0 flex-col gap-5">
                <section
                  className={`rounded-[20px] p-5 transition-colors sm:p-6 ${
                    foundAccount || resetToken
                      ? "bg-[#EDF2EB]"
                      : "bg-[#F7F3E7]"
                  }`}
                >
                  <div className="mb-5 flex items-center gap-3">
                    {(foundAccount || resetToken) && (
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#29483B]">
                        <img src={checkIcon} alt="" className="h-4 w-4" />
                      </span>
                    )}
                    <div>
                      <h3 className="text-sm font-extrabold">
                        {isIdTab
                          ? foundAccount
                            ? "계정을 찾았습니다."
                            : "아이디 찾기"
                          : resetToken
                            ? "이메일 인증이 완료되었습니다."
                            : "비밀번호 재설정"}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#718077]">
                        {isIdTab
                          ? foundAccount
                            ? "입력한 정보와 일치하는 계정을 확인했습니다."
                            : "이름과 휴대폰 번호를 입력해 계정을 조회해 주세요."
                          : resetToken
                            ? "인증이 완료되었습니다. 새 비밀번호를 설정해 주세요."
                            : "가입한 이메일로 인증한 뒤 새 비밀번호를 설정합니다."}
                      </p>
                    </div>
                  </div>
                  {isIdTab ? (
                    <div role={foundAccount ? "status" : undefined} className="rounded-xl bg-white p-4">
                      <p className="mb-2 flex items-center gap-2 text-xs text-[#89938C]">
                        <img
                          src={checkCircleIcon}
                          alt=""
                          className="h-[18px] w-[18px]"
                        />
                        가입된 아이디
                      </p>
                      <p className="break-all text-base font-extrabold text-[#29483B]">
                        {foundAccount?.email ||
                          "본인 정보를 확인한 뒤 아이디가 표시됩니다."}
                      </p>
                      {foundAccount?.createdAt && (
                        <p className="mt-2 text-xs text-[#A0AAA2]">
                          가입일:{" "}
                          {new Date(foundAccount.createdAt).toLocaleDateString(
                            "ko-KR",
                          )}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs leading-6 text-[#718077]">
                      {resetToken
                        ? `인증 만료: ${new Date(resetExpiresAt).toLocaleString("ko-KR")}`
                        : "이메일 인증번호는 2분간 유효합니다."}
                    </p>
                  )}
                </section>
                <section className="flex-1 rounded-[20px] bg-[#F7F3E7] p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <img
                      src={isIdTab ? messageQuestionIcon : keyRoundIcon}
                      alt=""
                      className="h-[18px] w-[18px]"
                    />
                    <h3 className="text-sm font-extrabold">
                      {isIdTab ? "개인정보 보호 안내" : "안전한 비밀번호 변경"}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-[#718077]">
                    {isIdTab
                      ? "입력한 정보가 계정 정보와 일치하지 않으면 요청이 완료되지 않습니다. 인증 수단을 사용할 수 없다면 고객센터에 문의해 주세요."
                      : "이메일 인증 후 서버에서 발급한 재설정 토큰으로 비밀번호를 변경합니다. 인증 토큰은 만료 시 다시 발급받아 주세요."}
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
