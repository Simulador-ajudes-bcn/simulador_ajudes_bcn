import { AppConfig } from "./config/AppConfig";
import { PageConfig } from "./config/PageConfig";
import { FieldConfig, FieldConfigContainer, ConfigContainer } from "form-base";
import { useNavigation } from "./hooks/navigation";
import { useForm } from "./hooks/form";
import { useFormFields } from "./hooks/fields";

/**
 * Panell de configuració. Mostrarà el component de configuració actual,
 * obtingut a partir de les dades del useNavigation. Aquest component es
 * carregarà segons el tipus d'aquestes dades.
 */
export function ConfigPanel() {
  const { currentConfig } = useNavigation();
  const { getPageByIndex } = useForm();
  const { currentPageFields, exchangeField } = useFormFields();

  if (!currentConfig) return <></>;

  let configObject = null;
  if (currentConfig.type === "app") {
    configObject = <AppConfig />;
  } else if (currentConfig.type === "page") {
    const page = getPageByIndex(currentConfig.index);
    configObject = <PageConfig page={page} />;
  } else if (currentConfig.type === "field") {
    const field = currentPageFields[currentConfig.index];
    if (field) {
      configObject = (
        <FieldConfigContainer
          field={field}
          fieldIndex={currentConfig.index}
          onFieldChange={exchangeField}
        >
          <FieldConfig
            field={field}
            fieldIndex={currentConfig.index}
            onFieldChange={exchangeField}
          />
        </FieldConfigContainer>
      );
    }
  }

  return <ConfigContainer>{configObject}</ConfigContainer>;
}
