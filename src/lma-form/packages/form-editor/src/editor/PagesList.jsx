import { useNavigation } from "./hooks/navigation";
import { usePages } from "./hooks/pages";
import { useGlobalState } from "../state/context";
import { ACTIVATE_APP } from "../state/messages";
import { Icon } from "form-base";

/**
 * Una pestanya corresponent a una pàgina del formulari.
 */
function PageTab({ page, activate, isActive }) {
  const className = isActive ? "active" : "";
  // Support legacy pages that only have 'name' field
  const displayName = page.verbose_name || page.name || "";
  return (
    <li className={className} onClick={activate}>
      {displayName}
    </li>
  );
}

/**
 * Botó d'afegir pàgina al formulari.
 */
function AddPageButton({ onClick }) {
  return (
    <li className="add-page-button" onClick={onClick}>
      +
    </li>
  );
}

/**
 * Botó de configuració del formulari
 */
function AppConfigButton({ onClick, isSaving }) {
  return (
    <li
      className={`app-config-button ${isSaving ? "saving" : ""}`}
      onClick={onClick}
    >
      <Icon name="gear" />
    </li>
  );
}

/**
 * Panell de la llista de pàgines
 */
export function PagesList() {
  const { pages, addPage, changeActivePage, activePage } = usePages();
  const { currentPageIdx } = useNavigation();
  const { state, dispatch } = useGlobalState();

  const openAppConfig = () => dispatch({ type: ACTIVATE_APP });
  const isSaving = state?.app?.saving || false;

  return (
    <ul className="pages-list">
      <AppConfigButton onClick={openAppConfig} isSaving={isSaving} />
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
