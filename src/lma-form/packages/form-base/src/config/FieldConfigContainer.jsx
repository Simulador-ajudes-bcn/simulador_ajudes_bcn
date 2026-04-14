import { useState } from "react";
import { Icon } from "../components/Icon";
import { HelpIcon } from "./elements/HelpIcon";
import { Required } from "./elements/Required";
import { Conditions } from "./elements/Conditions";

/**
 * El chooser és un diccionari que conté els següents valors, en una llista, per una key:
 * - Nom de la icona que li correspón.
 * - Nom llegible de l'element
 * - Component a renderitzar
 * */
export const configElementChoosers = {
  help: ["help", "Ajuda", HelpIcon],
  required: ["magnet", "Obligatori", Required],
  conditions: ["condition", "Condicions", Conditions],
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

function ConfigElement({ element, index, onRemove, onUpdate }) {
  const [icon, verboseName, Component] = configElementChoosers[element.type];

  const handlePropsChange = (newProps) => {
    onUpdate(index, { ...element, props: newProps });
  };

  return (
    <details className="config-element">
      <summary>
        <div className="config-element-title">
          <Icon name={icon} />
          {verboseName}
        </div>
        <button
          className="config-element-remove"
          onClick={(e) => {
            e.preventDefault();
            onRemove(index);
          }}
          aria-label="Eliminar element"
        >
          <Icon name="trash" />
        </button>
      </summary>
      <div className="config-element-content">
        <Component {...element.props} onChange={handlePropsChange} />
      </div>
    </details>
  );
}

/**
 * ConfigElementContainer - Manages config elements for a field
 * @param {Object} field - The field being configured
 * @param {number} fieldIndex - Index of the field
 * @param {Function} onFieldChange - Callback when field changes
 */
export function ConfigElementContainer({ field, fieldIndex, onFieldChange }) {
  const [showChooser, setShowChooser] = useState(false);

  const config = field.config || [];

  const handleSelectElement = (elementType) => {
    const newElement = {
      type: elementType,
      props: {},
    };
    onFieldChange(fieldIndex, {
      ...field,
      config: [...config, newElement],
    });
    setShowChooser(false);
  };

  const handleRemove = (index) => {
    onFieldChange(fieldIndex, {
      ...field,
      config: config.filter((_, i) => i !== index),
    });
  };

  const handleUpdate = (index, updatedElement) => {
    const newConfig = [...config];
    newConfig[index] = updatedElement;
    onFieldChange(fieldIndex, {
      ...field,
      config: newConfig,
    });
  };

  return (
    <div className="config-elements-container">
      <div className="config-elements-list">
        {config.map((element, index) => (
          <ConfigElement
            key={index}
            element={element}
            index={index}
            onRemove={handleRemove}
            onUpdate={handleUpdate}
          />
        ))}
      </div>
      {showChooser ? (
        <ConfigElementChooser onSelectElement={handleSelectElement} />
      ) : (
        <button
          className="add-config-element"
          onClick={() => setShowChooser(true)}
        >
          Afegir configuració
        </button>
      )}
    </div>
  );
}

/**
 * FieldConfigContainer - Container for field configuration panel
 * @param {ReactNode} children - Main config content
 * @param {Object} field - The field being configured
 * @param {number} fieldIndex - Index of the field
 * @param {Function} onFieldChange - Callback when field changes
 */
export function FieldConfigContainer({
  children,
  field,
  fieldIndex,
  onFieldChange,
}) {
  return (
    <div className="field-config-container">
      <div className="field-config-main">{children}</div>
      <ConfigElementContainer
        field={field}
        fieldIndex={fieldIndex}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
