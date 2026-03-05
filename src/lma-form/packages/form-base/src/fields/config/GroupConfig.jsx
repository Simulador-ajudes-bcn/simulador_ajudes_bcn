import { Icon } from "../../components/Icon";

export function GroupConfig({ field, fieldIndex, onFieldChange }) {
  return (
    <div className="config-field-group">
      <h3>
        <Icon name="group" /> Configuració del grup
      </h3>
    </div>
  );
}
