import { usePages } from "../hooks/pages";

export function PageConfig({ page }) {
  const { removeCurrentPage } = usePages();

  if (!page) return <></>;

  return (
    <div>
      <h2>{page.name}</h2>
      <button onClick={removeCurrentPage}>ABC</button>
    </div>
  );
}
