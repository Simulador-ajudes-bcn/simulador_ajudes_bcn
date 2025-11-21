import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";

function PageTab({ page, activate, isActive }) {
  const className = isActive ? "active" : "";
  return (
    <li className={className} onClick={activate}>
      {page.name}
    </li>
  );
}

function AddPageButton({ onClick }) {
  return (
    <li className="add-page-button" onClick={onClick}>
      +
    </li>
  );
}

export function PagesList() {
  const { pages, addPage, changeActivePage, activePage } = usePages();
  const { currentPageIdx } = useNavigation();
  return (
    <ul className="pages-list">
      {pages.map((page, idx) => (
        <PageTab
          key={`page-${idx}`}
          page={page}
          activate={() => changeActivePage(idx)}
          isActive={currentPageIdx === idx}
        />
      ))}
      <AddPageButton onClick={addPage} />
    </ul>
  );
}
