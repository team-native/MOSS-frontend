import { useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";
import { apiRequest } from "../../api/client";
import { saveAccountRole } from "../../auth/session";

export default function SignupPage() {
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    if (formData.get("password") !== formData.get("passwordConfirm")) {
      setMessage("비밀번호가 일치하지 않습니다.");
      setIsSuccess(false);
      return;
    }

    setMessage("");
    setIsSubmitting(true);

    try {
      const name = String(formData.get("name")).trim();
      const email = String(formData.get("email")).trim();
      const enteredNumber = String(formData.get("number")).trim();
      const number = enteredNumber.replace(/[\s-]/g, "");

      if (!name) {
        setMessage("이름을 입력해 주세요.");
        setIsSuccess(false);
        return;
      }

      if (!/^\+?\d{10,15}$/.test(number)) {
        setMessage("휴대폰 번호를 10~15자리 숫자로 입력해 주세요.");
        setIsSuccess(false);
        return;
      }

      await apiRequest("/auth/signup/student", {
        method: "POST",
        body: {
          role: "STUDENT",
          name,
          email,
          number,
          password: formData.get("password"),
          passwordConfirm: formData.get("passwordConfirm"),
          grade: formData.get("grade"),
        },
      });
      saveAccountRole(email, "STUDENT");
      setMessage("회원가입이 완료되었습니다. 로그인해 주세요.");
      setIsSuccess(true);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "회원가입에 실패했습니다.",
      );
      setIsSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf9f5] px-4 py-10 text-[#18271f]">
      <section className="w-full max-w-[500px] rounded-[28px] bg-white p-7 shadow-[0_12px_40px_rgba(24,39,31,0.07)] sm:p-10">
        <Link
          to="/login"
          className="mb-9 inline-flex items-center gap-3 no-underline"
        >
          <img src={logo} alt="" className="h-9 w-9 object-contain" />
          <span className="text-xl font-extrabold text-[#29483b]">MoSS</span>
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-extrabold tracking-wide text-[#4f705e]">
            JOIN MOSS
          </p>
          <h1 className="mb-2 text-3xl font-extrabold">회원가입</h1>
          <p className="text-sm leading-6 text-[#5d6b63]">
            MoSS와 함께 나에게 맞는 공간을 발견해 보세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="signup-name"
              className="mb-2 block text-sm font-bold"
            >
              이름
            </label>
            <input
              id="signup-name"
              name="name"
              autoComplete="name"
              required
              placeholder="이름을 입력해 주세요"
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] px-4 text-sm outline-none transition focus:border-[#29483b]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="mb-2 block text-sm font-bold"
            >
              이메일
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="이메일 주소를 입력해 주세요"
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] px-4 text-sm outline-none transition focus:border-[#29483b]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-number"
              className="mb-2 block text-sm font-bold"
            >
              휴대폰 번호
            </label>
            <input
              id="signup-number"
              name="number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              pattern="[+]?[0-9][0-9 -]{8,18}[0-9]"
              maxLength={20}
              required
              placeholder="예: 010-1234-5678"
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] px-4 text-sm outline-none transition focus:border-[#29483b]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-grade"
              className="mb-2 block text-sm font-bold"
            >
              학년 구분
            </label>
            <select
              id="signup-grade"
              name="grade"
              required
              defaultValue=""
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] bg-white px-4 text-sm outline-none transition focus:border-[#29483b]"
            >
              <option value="" disabled>
                학년 구분을 선택해 주세요
              </option>
              <option value="MIDDLE">중학생</option>
              <option value="HIGH">고등학생</option>
              <option value="UNIV">대학생</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="mb-2 block text-sm font-bold"
            >
              비밀번호
            </label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              maxLength={15}
              required
              placeholder="6자 이상 15자 이하로 입력해 주세요"
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] px-4 text-sm outline-none transition focus:border-[#29483b]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password-confirm"
              className="mb-2 block text-sm font-bold"
            >
              비밀번호 확인
            </label>
            <input
              id="signup-password-confirm"
              name="passwordConfirm"
              type="password"
              autoComplete="new-password"
              minLength={6}
              maxLength={15}
              required
              placeholder="비밀번호를 다시 입력해 주세요"
              className="h-[50px] w-full rounded-xl border border-[#dce5dd] px-4 text-sm outline-none transition focus:border-[#29483b]"
            />
          </div>

          <label className="flex items-start gap-2 text-sm leading-5 text-[#5d6b63]">
            <input
              name="terms"
              type="checkbox"
              required
              className="mt-0.5 h-4 w-4 accent-[#29483b]"
            />
            <span>서비스 이용을 위한 약관에 동의합니다.</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="h-[52px] rounded-xl border-0 bg-[#29483b] text-sm font-bold text-white transition hover:bg-[#203a30]"
          >
            {isSubmitting ? "가입 중..." : "가입하기"}
          </button>

          <p
            aria-live="polite"
            className={`min-h-5 text-center text-sm ${isSuccess ? "text-[#29483b]" : "text-[#9b493f]"}`}
          >
            {message}
          </p>
        </form>

        <p className="mt-3 text-center text-sm text-[#5d6b63]">
          이미 계정이 있으신가요?{" "}
          <Link
            to="/login"
            className="font-bold text-[#29483b] underline underline-offset-2"
          >
            로그인
          </Link>
        </p>
        <p className="mt-3 text-center text-sm text-[#5d6b63]">
          사장님이신가요?{" "}
          <Link
            to="/signup/business"
            className="font-bold text-[#29483b] underline underline-offset-2"
          >
            사업자 회원가입
          </Link>
        </p>
      </section>
    </main>
  );
}
