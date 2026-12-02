// 로그인 기록 저장 요청 (이메일 로그인·가입 직후 호출)
// 기록 저장에 실패해도 로그인은 그대로 진행

export async function saveLoginLog() {
  try {
    await fetch("/api/auth/login-log", { method: "POST" });
  } catch (error) {
    console.error("login log request error:", error);
  }
}
