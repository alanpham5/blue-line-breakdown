import { useFlagEnabled } from "hooks/useFlagEnabled";
export const LINES_FLAG = "linesEnabled";
export const linesPath = (path) => `${path}?${LINES_FLAG}=true`;
export const useLinesEnabled = () => useFlagEnabled(LINES_FLAG);
