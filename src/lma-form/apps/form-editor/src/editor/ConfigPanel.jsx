import { AppConfig } from "./config/AppConfig";
import { PageConfig } from "./config/PageConfig";
import { FieldConfig } from "./config/FieldConfig";
import { ConfigContainer } from "./config/ConfigContainer";
import { useNavigation } from "./hooks/navigation";
import { useForm } from "./hooks/form";
import { useFormFields } from "./hooks/fields";

export function ConfigPanel() {
  const { currentConfig } = useNavigation();
  const { getPageByIndex } = useForm();
  const { currentPageFields } = useFormFields();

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
        <FieldConfig field={field} fieldIndex={currentConfig.index} />
      );
    }
  }

  return <ConfigContainer>{configObject}</ConfigContainer>;
}
