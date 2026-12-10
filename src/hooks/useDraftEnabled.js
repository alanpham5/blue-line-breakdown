import { useFlagEnabled } from "hooks/useFlagEnabled";
export const DRAFT_FLAG = "draftEnabled";
export const draftPath = (path) => `${path}?${DRAFT_FLAG}=true`;
export const useDraftEnabled = () => useFlagEnabled(DRAFT_FLAG);
