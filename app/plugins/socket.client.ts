import { io } from "socket.io-client";

function resolveSocketOrigin(apiUrl?: string): string {
  const raw = apiUrl || "";
  try {
    return new URL(raw).origin;
  } catch {
    return raw.replace(/\/api\/v\d+\/?$/, "");
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const socketUrl = resolveSocketOrigin(
    config.public.API_URL as string | undefined,
  );

  // Token the server rejected (expired); fall back to a guest connection so
  // public live data keeps working until the token is refreshed.
  let rejectedToken: string | null = null;

  const socket = io(socketUrl, {
    autoConnect: false,
    transports: ["websocket"],
    auth: (cb) => {
      const token = useCookie<string | null>("token").value;
      cb(token && token !== rejectedToken ? { token } : {});
    },
  });

  socket.on("connect_error", (err) => {
    if (err?.message === "UNAUTHORIZED") {
      const token = useCookie<string | null>("token").value ?? null;
      if (token && token !== rejectedToken) {
        rejectedToken = token;
        setTimeout(() => socket.connect(), 0);
      }
    }
  });

  return {
    provide: {
      socket,
    },
  };
});
