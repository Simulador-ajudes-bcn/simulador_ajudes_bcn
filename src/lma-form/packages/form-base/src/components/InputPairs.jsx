import { useState, useEffect } from "react";

export function InputPairs({ value = [], onChange }) {
  const [pairs, setPairs] = useState(() => {
    if (value && value.length > 0) {
      return [...value.map((pair) => [...pair]), ["", ""]];
    }
    return [["", ""]];
  });

  useEffect(() => {
    if (value && value.length > 0) {
      const hasEmptyRow = value.some(
        ([key, val]) => !key.trim() && !val.trim(),
      );
      if (!hasEmptyRow) {
        setPairs([...value.map((pair) => [...pair]), ["", ""]]);
      } else {
        setPairs(value.map((pair) => [...pair]));
      }
    } else {
      setPairs([["", ""]]);
    }
  }, [value]);

  const handleChange = (index, column, newValue) => {
    const newPairs = pairs.map((pair) => [...pair]);
    newPairs[index][column] = newValue;

    const trimmedKey = newPairs[index][0].trim();
    const trimmedValue = newPairs[index][1].trim();

    if (!trimmedKey && !trimmedValue && index < newPairs.length - 1) {
      newPairs.splice(index, 1);
    } else if ((trimmedKey || trimmedValue) && index === newPairs.length - 1) {
      newPairs.push(["", ""]);
    }

    setPairs(newPairs);

    const finalPairs = newPairs.filter(
      ([key, val]) => key.trim() !== "" || val.trim() !== "",
    );

    if (onChange) {
      onChange(finalPairs);
    }
  };

  return (
    <div className="input-pairs">
      <table>
        <tbody>
          {pairs.map((pair, index) => (
            <tr key={index}>
              <td>
                <input
                  type="text"
                  value={pair[0]}
                  onChange={(e) => handleChange(index, 0, e.target.value)}
                  placeholder="Clau"
                />
              </td>
              <td>
                <input
                  type="text"
                  value={pair[1]}
                  onChange={(e) => handleChange(index, 1, e.target.value)}
                  placeholder="Valor"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
