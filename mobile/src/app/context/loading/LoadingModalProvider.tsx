import React, { useMemo, useState } from "react";

import { LoadingModal } from "@/app/context/loading/LoadingModal";
import { LoadingModalContext } from "@/app/context/loading/LoadingModalContext";

export const LoadingModalProvider = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const [loading, setLoading] = useState(false);
  const value = useMemo(() => ({ setLoading }), []);

  return (
    <LoadingModalContext.Provider value={value}>
      {children}
      <LoadingModal visible={loading} />
    </LoadingModalContext.Provider>
  );
};
