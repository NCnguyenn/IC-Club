import { googleLogin } from "../../server/auth/oauth";

export const config = {
  path: ["/api/auth-google", "/api/auth-google/callback"],
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

export default googleLogin;
