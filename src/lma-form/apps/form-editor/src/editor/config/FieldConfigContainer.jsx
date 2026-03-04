import { useState } from "react";
import { Icon } from "../../shared/icons";
import { HelpIcon } from "./elements/HelpIcon";

/**
 * El chooser és un diccionari que conté els següents valors, en una llista, per una key:
 * - Nom de la icona que li correspón.
 * - Nom llegible de l'element
 * - Component a renderitzar
 * */
export const configElementChoosers = {
  help: ["help", "Ajuda", HelpIcon],
};

function getConfigElementButton(name, onClickFunc, index) {
  const chooser = configElementChoosers[name];
  let [icon, verboseName] = chooser;
  return (
    <li key={index} onClick={onClickFunc(name)}>
      <Icon name={icon} />
      {verboseName}
    </li>
  );
}

export function ConfigElementChooser({ onSelectElement }) {
  const handleSelect = (elementType) => () => {
    onSelectElement(elementType);
  };

  return (
    <ul className="config-element-chooser">
      {Object.keys(configElementChoosers).map((key, index) =>
        getConfigElementButton(key, handleSelect, index),
      )}
    </ul>
  );
}

function ConfigElement({ element, index, onRemove }) {
  const [icon, verboseName, Component] = configElementChoosers[element.type];
  return (
    <div className="config-element">
      <div className="config-element-header">
        <div className="config-element-title">
          <Icon name={icon} />
          {verboseName}
        </div>
        <button
          className="config-element-remove"
          onClick={() => onRemove(index)}
          aria-label="Eliminar element"
        >
          <Icon name="trash" />
        </button>
      </div>
      <div className="config-element-content">
        <Component {...element.props} />
      </div>
    </div>
  );
}

export function ConfigElementContainer() {
  const [elements, setElements] = useState([]);
  const [showChooser, setShowChooser] = useState(false);

  const handleSelectElement = (elementType) => {
    const newElement = {
      type: elementType,
      props: {},
    };
    setElements([...elements, newElement]);
    setShowChooser(false);
  };

  const handleRemove = (index) => {
    setElements(elements.filter((_, i) => i !== index));
  };

  return (
    <div className="config-elements-container">
      <div className="config-elements-list">
        {elements.map((element, index) => (
          <ConfigElement key={index} element={element} index={index} onRemove={handleRemove} />
        ))}
      </div>
      {showChooser ? (
        <ConfigElementChooser onSelectElement={handleSelectElement} />
      ) : (
        <button className="add-config-element" onClick={() => setShowChooser(true)}>
          Afegir configuració
        </button>
      )}
    </div>
  );
}

export function FieldConfigContainer({ children }) {
  return (
    <div className="field-config-container">
      <div className="field-config-main">
        {children}
      </div>
      <ConfigElementContainer />
    </div>
  );
}
