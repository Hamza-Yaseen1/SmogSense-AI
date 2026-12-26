"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../components/providers/AppProvider";

/** Legacy /urdu URL: switch the language in place and return to the same app. */
export default function UrduPage() {
  const router = useRouter();
  const { setLang } = useApp();

  useEffect(() => {
    setLang("ur");
    router.replace("/");
  }, [router, setLang]);

  return null;
}
