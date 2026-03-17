export function Required({ required = false, onChange }) {
  const handleChange = (e) => {
    onChange({ required: e.target.checked });
  };

  return (
    <div>
      <label>
        <input
          type="checkbox"
          checked={required}
          onChange={handleChange}
        />
        <span style={{ marginLeft: "0.5rem" }}>Aquest camp és obligatori</span>
      </label>
    </div>
  );
}
