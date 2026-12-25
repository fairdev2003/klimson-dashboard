export type DropdownItem = {
    id?: string;
    label: string;
    icon?: string;
    shortcut?: string;
    disabled?: boolean;
    separator?: boolean;
    cmd?: string;
    href?: string;
    action?: () => void;
    children?: DropdownItem[];
};