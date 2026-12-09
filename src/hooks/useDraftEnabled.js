import { useSearchParams } from "react-router-dom";
export const DRAFT_FLAG = "draftEnabled";
export const draftPath = (path) => `${path}?${DRAFT_FLAG}=true`;
export const useDraftEnabled = () => {
  const [searchParams] = useSearchParams();
  return searchParams.get(DRAFT_FLAG) === "true";
};
