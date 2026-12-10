const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "[::1]"];

export const isLocalhost = (hostname = window.location.hostname) =>
  LOCAL_HOSTNAMES.includes(hostname) || hostname.endsWith(".localhost");
