import { useContext } from "react";

import ReaderAuthContext from "./readerAuthContext.js";

export function useReaderAuth() {
  const context = useContext(ReaderAuthContext);

  if (!context) {
    throw new Error("useReaderAuth must be used within a ReaderAuthProvider.");
  }

  return context;
}
