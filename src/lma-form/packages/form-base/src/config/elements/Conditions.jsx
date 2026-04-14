import { Icon } from "../../components/Icon";

/**
 * ConditionsEditor - Reusable component for editing conditions
 * Can be used in any config component that needs conditions support
 */
export function ConditionsEditor({ conditions = [], onChange }) {
  const handleAddCondition = () => {
    onChange([...conditions, { variable: "", operator: "==", value: "" }]);
  };

  const handleRemoveCondition = (index) => {
    onChange(conditions.filter((_, i) => i !== index));
  };

  const handleConditionChange = (index, field, value) => {
    const updatedConditions = [...conditions];
    updatedConditions[index] = {
      ...updatedConditions[index],
      [field]: value,
    };
    onChange(updatedConditions);
  };

  return (
    <div>
      <div className="conditions-list">
        {conditions.map((condition, index) => (
          <div key={index} className="condition-row">
            <input
              type="text"
              placeholder="Variable"
              value={condition.variable || ""}
              onChange={(e) =>
                handleConditionChange(index, "variable", e.target.value)
              }
            />
            <select
              value={condition.operator || "=="}
              onChange={(e) =>
                handleConditionChange(index, "operator", e.target.value)
              }
            >
              <option value="==">==</option>
              <option value="!=">!=</option>
              <option value="<">&lt;</option>
              <option value="<=">&lt;=</option>
              <option value=">">&gt;</option>
              <option value=">=">&gt;=</option>
              <option value="true">Is TRUE</option>
              <option value="false">Is FALSE</option>
              <option value="not-empty">Is not Empty</option>
              <option value="empty">Is Empty</option>
            </select>
            <input
              type="text"
              placeholder="Valor"
              value={condition.value || ""}
              onChange={(e) =>
                handleConditionChange(index, "value", e.target.value)
              }
            />
            <button
              type="button"
              onClick={() => handleRemoveCondition(index)}
              aria-label="Eliminar condició"
            >
              <Icon name="trash" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAddCondition}>
        Afegir condició
      </button>
    </div>
  );
}

export function Conditions({ conditions = [], onChange }) {
  const handleAddCondition = () => {
    onChange({
      conditions: [...conditions, { variable: "", operator: "==", value: "" }],
    });
  };

  const handleRemoveCondition = (index) => {
    onChange({
      conditions: conditions.filter((_, i) => i !== index),
    });
  };

  const handleConditionChange = (index, field, value) => {
    const updatedConditions = [...conditions];
    updatedConditions[index] = {
      ...updatedConditions[index],
      [field]: value,
    };
    onChange({ conditions: updatedConditions });
  };

  return (
    <div>
      <div className="conditions-list">
        {conditions.map((condition, index) => (
          <div key={index} className="condition-row">
            <input
              type="text"
              placeholder="Variable"
              value={condition.variable || ""}
              onChange={(e) =>
                handleConditionChange(index, "variable", e.target.value)
              }
            />
            <select
              value={condition.operator || "=="}
              onChange={(e) =>
                handleConditionChange(index, "operator", e.target.value)
              }
            >
              <option value="==">==</option>
              <option value="!=">!=</option>
              <option value="<">&lt;</option>
              <option value="<=">&lt;=</option>
              <option value=">">&gt;</option>
              <option value=">=">&gt;=</option>
              <option value="true">Is TRUE</option>
              <option value="false">Is FALSE</option>
              <option value="not-empty">Is not Empty</option>
              <option value="empty">Is Empty</option>
            </select>
            <input
              type="text"
              placeholder="Valor"
              value={condition.value || ""}
              onChange={(e) =>
                handleConditionChange(index, "value", e.target.value)
              }
            />
            <button
              type="button"
              onClick={() => handleRemoveCondition(index)}
              aria-label="Eliminar condició"
            >
              <Icon name="trash" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAddCondition}>
        Afegir condició
      </button>
    </div>
  );
}
