import { RenderedText } from "../../components/RenderedText";
import { getFieldProps } from "../fieldUtils";

export function FieldInputMoney({ field, onEditor = false }) {
  const helpConfig = field.config?.find((el) => el.type === "help");
  const fieldProps = getFieldProps(field);

  return (
    <>
      <div>
        <label>
          <RenderedText
            text={field.label?.text}
            mode={field.label?.mode}
            fallback="Etiqueta"
          />
        </label>
        <input type="number" placeholder="Quantitat en euros" step="0.01" name={field.name} {...fieldProps} />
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
