export const extractAuthPayload = (payload) => ({
  token: payload?.token || null,
  user: payload?.user || payload || null,
});
