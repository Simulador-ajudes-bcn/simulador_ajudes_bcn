import InputText from "./icons/inputtext.svg?raw";
import Text from "./icons/text.svg?raw";
import Title from "./icons/title.svg?raw";
import Trash from "./icons/trash.svg?raw";

// Some icons are from https://lucide.dev/ project

const filenames = {
  input: InputText,
  text: Text,
  title: Title,
  trash: Trash,
};

export const RawSvg = ({ raw }) => (
  <div className="raw-svg" dangerouslySetInnerHTML={{ __html: raw }} />
);

export const Icon = ({ name }) => <RawSvg raw={filenames[name]} />;
