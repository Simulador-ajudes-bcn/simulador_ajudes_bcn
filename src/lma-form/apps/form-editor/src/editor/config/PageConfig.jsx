import { usePages } from "../hooks/pages";
import { Icon } from "../../shared/icons";

export function PageConfig({ page }) {
  const { removeCurrentPage } = usePages();

  if (!page) return <></>;

  return (
    <div className="config-page-header">
      <h2>{page.name}</h2>
      <button onClick={removeCurrentPage}><Icon name="trash" /></button>
    </div>
  );
}
