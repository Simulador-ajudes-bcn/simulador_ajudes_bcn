import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";
import { useGlobalState } from "../state/context";
import { ACTIVATE_APP } from "../state/messages";
import { Icon } from "../shared/icons";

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

function AppConfigButton({ onClick }) {
  return (
    <li className="app-config-button" onClick={onClick}>
      <Icon name="gear" />
    </li>
  );
}

export function PagesList() {
  const { pages, addPage, changeActivePage, activePage } = usePages();
  const { currentPageIdx } = useNavigation();
  const { dispatch } = useGlobalState();

  const openAppConfig = () => dispatch({ type: ACTIVATE_APP });

  return (
    <ul className="pages-list">
      <AppConfigButton onClick={openAppConfig} />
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
