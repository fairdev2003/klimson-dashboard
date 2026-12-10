import type { TerminalNaming } from '$lib/components/dashboard/dev/console/terminal.svelte';
import type {
	SidebarItems,
	SidebarItemType
} from '$lib/components/dashboard/sidebar/sidebar.types';

class Constants {
	public TerminalNaming: TerminalNaming = { name: 'dashboard', path: '/main' };
	public SidebarContents: SidebarItems = contents;

	public retrieveSidebarSlugs(): string[] {
		let array: string[] = [];
		this.SidebarContents.forEach((e) => {
			array.push(e.slug);
		});

		return array;
	}

	public retrieveSidebarRoutes(): string[] {
		let array: string[] = [];
		this.SidebarContents.forEach((e) => {
			array.push(e.route);
		});

		return array;
	}

	public findSidebarItem(route: string): SidebarItemType | undefined {
		return this.SidebarContents.find((e) => e.route === route);
	}
}

export default Constants;

const contents: SidebarItems = [
	{
		icon: 'withicons-plush:home',
		href: '/dashboard',
		route: '/',
		name: 'Hub',
		disabled: false,
		slug: 'hub',
		category: 'General'
	},
	{
		icon: 'withicons-plush:database',
		href: '/dashboard/database',
		route: 'database',
		name: 'Database Editor',
		disabled: false,
		slug: 'db-database',
		category: 'General'
	},
	{
		icon: 'devicon:redis',
		href: '/dashboard/redis',
		route: 'redis',
		name: 'Redis',
		disabled: false,
		slug: 'redis',
		category: 'General'
	},

	{
		icon: 'withicons-plush:app-window',
		href: '/dashboard/cms',
		route: 'cms',
		name: 'Klimson.dev',
		disabled: false,
		slug: 'users-access',
		category: 'General',
		child: [
			{
				icon: 'thesvg:craft-cms',
				href: 'cms/stories',
				route: 'users',
				name: 'Stories',
				disabled: false,
				slug: 'users-access',
				category: 'General'
			},
			{
				icon: 'thesvg:craft-cms',
				href: 'cms/docs',
				route: 'users',
				name: 'Job Documents',
				disabled: false,
				slug: 'users-access',
				category: 'General'
			},
			{
				icon: 'thesvg:craft-cms',
				href: 'cms/blog',
				route: 'users',
				name: 'Blog',
				disabled: false,
				slug: 'users-access',
				category: 'General'
			},
			{
				icon: 'thesvg:craft-cms',
				href: 'cms/server',
				route: 'users',
				name: 'Server Settings',
				disabled: false,
				slug: 'users-access',
				category: 'General'
			},
			{
				icon: 'thesvg:craft-cms',
				href: 'cms/diary',
				route: 'diary',
				name: 'Diary',
				disabled: false,
				slug: 'diary',
				category: 'General'
			}
		]
	},
	{
		icon: 'withicons-plush:file',
		href: '/dashboard/storage',
		route: 'storage',
		name: 'File Storage',
		disabled: false,
		slug: 'file-storage',
		category: 'General'
	},
	{
		icon: 'withicons-plush:cloud',
		href: '/dashboard/v2/storage',
		route: 'v2/storage',
		name: 'V2 Storage',
		disabled: false,
		slug: 'file-storage-2',
		category: 'General'
	},
	{
		icon: 'withicons-plush:wrench',
		href: '/dashboard/tools',
		route: 'tools',
		name: 'Tools',
		disabled: false,
		slug: 'tools',
		category: 'General'
	},

	{
		icon: 'withicons-plush:list-todo',
		href: '/dashboard/todo',
		route: 'todo',
		name: 'Todo List',
		disabled: false,
		slug: 'todo',
		category: 'General'
	},
	{
		icon: 'withicons-plush:link',
		href: '/dashboard/routes',
		route: 'routes',
		name: 'API Routes',
		disabled: false,
		slug: 'api-routes',
		category: 'General'
	},
	{
		icon: 'withicons-plush:user-pen',
		href: '/dashboard/users?label=acc',
		route: 'users',
		name: 'CMS Access',
		disabled: false,
		slug: 'users-access',
		category: 'General'
	}
	,
	{
		icon: 'withicons-plush:shield-check',
		href: '/dashboard/security',
		route: 'security',
		name: 'Security',
		disabled: false,
		slug: 'security',
		category: 'General'
	},
	{
		icon: 'withicons-skeuo:settings',
		href: '/dashboard/settings',
		route: 'settings',
		name: 'Settings',
		disabled: false,
		slug: 'security',
		category: 'General',
		child: [
			{
				icon: 'withicons-skeuo:settings-2',
				href: '/dashboard/settings',
				route: '/dashboard/settings',
				name: 'General',
				disabled: false,
				slug: 'settings',
				category: 'Settings'
			},
			{
				icon: 'withicons-skeuo:palette',
				href: '/dashboard/settings/appearence',
				route: '/dashboard/settings/appearence',
				name: 'Appearence',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-skeuo:monitor',
				href: '/dashboard/settings/session',
				route: '/dashboard/settings/session',
				name: 'Current Session',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-skeuo:server',
				href: '/dashboard/settings/server',
				route: '/dashboard/settings/server',
				name: 'Server',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-skeuo:user',
				href: '/dashboard/settings/user',
				route: '/dashboard/settings/user',
				name: 'Account',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-skeuo:help-circle',
				href: '/dashboard/settings/info',
				route: '/dashboard/settings/info',
				name: 'About this dashboard',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
		]
	},
];
