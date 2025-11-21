import { PageConfig } from "./config/PageConfig";
import { ConfigContainer } from "./config/ConfigContainer";
import { useNavigation } from "./hooks/navigation";
import { useForm } from "./hooks/form";

export function ConfigPanel() {
  const { currentConfig } = useNavigation();
  const { getPageByIndex } = useForm();

  if (!currentConfig) return <></>;

  let configObject = null;
  if (currentConfig.type === "page") {
    const page = getPageByIndex(currentConfig.index);
    configObject = <PageConfig page={page} />;
  }

  return <ConfigContainer>{configObject}</ConfigContainer>;
}
