import { useSearchParams } from "react-router-dom";
import { isLocalhost } from "utils/localhost";

export const useFlagEnabled = (flag) => {
  const [searchParams] = useSearchParams();
  return isLocalhost() || searchParams.get(flag) === "true";
};
