import InputText from "../icons/inputtext.svg?raw";
import InputNumber from "../icons/inputnumber.svg?raw";
import Text from "../icons/text.svg?raw";
import Title from "../icons/title.svg?raw";
import Trash from "../icons/trash.svg?raw";
import Gear from "../icons/gear.svg?raw";
import Search from "../icons/search.svg?raw";
import Pencil from "../icons/pencil.svg?raw";
import Group from "../icons/group.svg?raw";
import Separator from "../icons/separator.svg?raw";
import Help from "../icons/help.svg?raw";
import Select from "../icons/select.svg?raw";

// Some icons are from https://lucide.dev/ project

const filenames = {
  gear: Gear,
  input: InputText,
  inputnumber: InputNumber,
  text: Text,
  title: Title,
  trash: Trash,
  search: Search,
  pencil: Pencil,
  group: Group,
  separator: Separator,
  help: Help,
  select: Select,
};

/**
 * Escriu el codi SVG directament al HTML.
 */
export const RawSvg = ({ raw }) => (
  <div className="raw-svg" dangerouslySetInnerHTML={{ __html: raw }} />
);

/**
 * A partir d'un nom d'icona, injecta el seu SVG al codi renderitzat.
 */
export const Icon = ({ name }) => <RawSvg raw={filenames[name]} />;
