const MOCK_TOKEN_PREFIX = "mock-jwt";

const baseUser = {
  _id: "mock-user-001",
  name: "Nguyễn An",
  email: "demo@petzy.test",
  role: "user",
  avatarUrl: "/uploads/default-avatar.png",
  isEmailVerified: true,
  isActive: true,
  reliabilityScore: 5,
  successfulAdoptions: 2,
  averageFeedbackRating: 4.8,
  totalFeedbacks: 12,
  createdAt: "2026-01-10T08:30:00.000Z",
  updatedAt: "2026-06-20T10:15:00.000Z",
};

const adminUser = {
  ...baseUser,
  _id: "mock-admin-001",
  name: "Quản trị viên Petzy",
  email: "admin@example.com",
  role: "admin",
};

export function isMockToken(token) {
  return typeof token === "string" && token.startsWith(MOCK_TOKEN_PREFIX);
}

export function createMockAuthResponse(email = "", password = "") {
  const normalizedEmail = (email || "").trim().toLowerCase();
  const normalizedPassword = (password || "").trim();

  if (normalizedEmail === "admin@example.com" && normalizedPassword) {
    return {
      token: `${MOCK_TOKEN_PREFIX}:${adminUser.email}`,
      user: adminUser,
    };
  }

  if (normalizedEmail && normalizedPassword) {
    return {
      token: `${MOCK_TOKEN_PREFIX}:${normalizedEmail}`,
      user: {
        ...baseUser,
        email: normalizedEmail,
        name: normalizedEmail.split("@")[0] || "Demo User",
      },
    };
  }

  return null;
}

export function getMockAuthUser(token) {
  if (!isMockToken(token)) return null;

  if (token.includes("admin@example.com")) {
    return adminUser;
  }

  return {
    ...baseUser,
    email: token.replace(`${MOCK_TOKEN_PREFIX}:`, ""),
    name: token.replace(`${MOCK_TOKEN_PREFIX}:`, "").split("@")[0] || "Demo User",
  };
}
