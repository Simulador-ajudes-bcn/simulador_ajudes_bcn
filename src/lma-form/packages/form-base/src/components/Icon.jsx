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
import YesNo from "../icons/yesno.svg?raw";
import Magnet from "../icons/magnet.svg?raw";
import X from "../icons/x.svg?raw";
import Euro from "../icons/euro.svg?raw";
import CircleCheck from "../icons/circle-check.svg?raw";
import Condition from "../icons/condition.svg?raw";

// Some icons are from https://lucide.dev/ project

/**
 * Mutable icon registry
 * Initialized with built-in icons, but can be extended via registerIcon()
 */
const iconRegistry = {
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
  radio: CircleCheck,
  yesno: YesNo,
  magnet: Magnet,
  x: X,
  euro: Euro,
  condition: Condition
};

/**
 * Register a custom icon
 * @param {string} name - Unique icon name
 * @param {string} svgContent - SVG content as string
 */
export const registerIcon = (name, svgContent) => {
  if (!name || typeof name !== "string") {
    throw new Error("Icon name must be a non-empty string");
  }
  if (!svgContent || typeof svgContent !== "string") {
    throw new Error("Icon SVG content must be a non-empty string");
  }
  iconRegistry[name] = svgContent;
};

/**
 * Check if an icon is registered
 * @param {string} name - Icon name
 * @returns {boolean} True if icon exists
 */
export const isIconRegistered = (name) => {
  return !!iconRegistry[name];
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
export const Icon = ({ name }) => {
  const svg = iconRegistry[name];
  if (!svg) {
    console.warn(`Icon "${name}" not found in registry`);
    return <span className="icon-missing">?</span>;
  }
  return <RawSvg raw={svg} />;
};
