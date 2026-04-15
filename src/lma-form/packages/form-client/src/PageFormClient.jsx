import { getPageRenderer } from "form-base";
import { StandardPageClient } from "./StandardPageClient";

/**
 * PageFormClient - Renders a single page from a form
 * Uses the page registry from form-base to determine which renderer to use.
 * Falls back to StandardPageClient if no custom renderer is registered.
 */
export function PageFormClient({ page, pageIndex }) {
  const pageType = page.type || "standard";

  // Get the custom renderer for this page type
  const CustomRenderer = getPageRenderer(pageType);

  // Use custom renderer if available, otherwise use StandardPageClient
  const PageRenderer = CustomRenderer || StandardPageClient;

  return <PageRenderer page={page} pageIndex={pageIndex} />;
}
