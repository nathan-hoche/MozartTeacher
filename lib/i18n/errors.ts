import type { TFunction } from "i18next";
import type { MicErrorCode } from "@/lib/engine";

export function micErrorText(code: MicErrorCode, t: TFunction): string | null {
  switch (code) {
    case "denied":
      return t("mic.errorDenied");
    case "notFound":
      return t("mic.errorNotFound");
    case "unsupported":
      return t("mic.errorUnsupported");
    case "generic":
      return t("mic.errorGeneric");
    default:
      return null;
  }
}
