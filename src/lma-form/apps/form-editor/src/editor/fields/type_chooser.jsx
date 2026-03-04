import { useFormFields } from "../hooks/fields";
import { Icon } from "../../shared/icons";

/**
 * El chooser és un diccionari que conté els següents valors, en una llista, per una key:
 * - Nom de la icona que li correspón.
 * - Nom llegible del camp
 * */
export const choosers = {
  title: ["title", "Títol"],
  text: ["text", "Text"],
  "input-text": ["input", "Camp de text"],
  "input-number": ["inputnumber", "Camp de número"],
  select: ["select", "Selector"],
  separator: ["separator", "Separador"],
  group: ["group", "Grup"],
};

function getChooserButton(name, exchangeFunc, index) {
  const chooser = choosers[name];
  let [icon, verboseName] = chooser;
  return (
    <li key={index} onClick={exchangeFunc(name)}>
      <Icon name={icon} />
      {verboseName}
    </li>
  );
}

export function FieldTypeChooser({ index }) {
  const { exchangeField } = useFormFields();
  const exchangeTo = (type) => () => {
    const baseField = { type, config: [] };
    // Initialize fields array for group type
    if (type === "group") {
      baseField.fields = [];
    }
    exchangeField(index, baseField);
  };
  return (
    <ul>
      {Object.keys(choosers).map((key, index) =>
        getChooserButton(key, exchangeTo, index),
      )}
    </ul>
  );
}
