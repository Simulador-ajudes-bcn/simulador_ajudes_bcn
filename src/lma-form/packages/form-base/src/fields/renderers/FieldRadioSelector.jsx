import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldRadioSelector({ field, onEditor = false }) {
  const items = field.items || [];
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  return (
    <>
      <div className={onEditor ? "" : "radio-selector"}>
        <fieldset>
          <legend>
            <RenderedText
              text={field.label?.text}
              mode={field.label?.mode}
              fallback="Etiqueta"
            />
          </legend>
          <div className="radio-selector-options">
            {items.map((item, index) => (
              <div key={index} className="radio-option">
                <input
                  type="radio"
                  id={`${field.name}-${index}`}
                  name={field.name}
                  value={item.value}
                  {...fieldProps}
                />
                <label htmlFor={`${field.name}-${index}`}>
                  <RenderedText
                    text={item.label?.text}
                    mode={item.label?.mode}
                    fallback={item.value}
                  />
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      {helpConfig && !onEditor && (
        <>
        <span className="field-help-icon">?</span>
        <div className="field-help">
          {helpConfig.props?.title && (
            <div className="help-title">
              <RenderedText
                text={helpConfig.props.title}
                mode={helpConfig.props.titleMode}
              />
            </div>
          )}
          {helpConfig.props?.body && (
            <div className="help-body">
              <RenderedText
                text={helpConfig.props.body}
                mode={helpConfig.props.bodyMode}
              />
            </div>
          )}
        </div>
        </>
      )}
    </>
  );
}
