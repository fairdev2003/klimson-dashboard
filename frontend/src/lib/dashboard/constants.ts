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
		icon: 'withicons-soft3d:home',
		href: '/dashboard',
		route: '/',
		name: 'Hub',
		description: 'Main dashboard overview with quick access and status summaries',
		disabled: false,
		slug: 'hub',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:database',
		href: '/dashboard/database',
		route: 'database',
		name: 'Database Editor',
		description: 'Browse, query, and edit database tables and records',
		disabled: false,
		slug: 'db-database',
		category: 'General'
	},
	{
		icon: 'devicon:redis',
		href: '/dashboard/redis',
		route: 'redis',
		name: 'Redis',
		description: 'Inspect and manage Redis keys, cache, and user configurations',
		disabled: false,
		slug: 'redis',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:house-plus',
		href: '/dashboard/cms',
		route: 'cms',
		name: 'CMS',
		description: 'Track daily moods, emotional patterns, and personal reflections',
		disabled: false,
		slug: 'emotion-journal',
		category: 'General',
		child: [
			{
				icon: 'withicons-soft3d:house-plus',
				href: '/dashboard/cms',
				route: 'cms',
				name: 'CMS',
				description: 'Track daily moods, emotional patterns, and personal reflections',
				disabled: false,
				slug: 'emotion-journal',
				category: "General"
			},
			{
				icon: 'withicons-soft3d:house-plus',
				href: '/dashboard/cms/emotion-journal',
				route: 'emotion-journal',
				name: 'Emotion Journal',
				description: 'Manage website content, pages, and public CMS sections',
				disabled: false,
				slug: 'emotion-journal',
				category: 'General'
			}
		],
	},

	{
		icon: 'withicons-soft3d:file',
		href: '/dashboard/storage',
		route: 'storage',
		name: 'File Storage',
		description: 'Upload, organize, and manage stored files and buckets',
		disabled: false,
		slug: 'file-storage',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:folder-minus',
		href: '/dashboard/v2/storage',
		route: 'v2/storage',
		name: 'V2 Storage',
		description: 'Next-generation file storage manager with updated workflows',
		disabled: false,
		slug: 'file-storage-2',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:toolbox',
		href: '/dashboard/tools',
		route: 'tools',
		name: 'Tools',
		description: 'Built-in developer utilities and helper tools',
		disabled: false,
		slug: 'tools',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:list-todo',
		href: '/dashboard/todo',
		route: 'todo',
		name: 'Todo List',
		description: 'Track tasks, notes, and upcoming work items',
		disabled: false,
		slug: 'todo',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:api',
		href: '/dashboard/routes',
		route: 'routes',
		name: 'API Routes',
		description: 'View and manage backend API endpoints and routing',
		disabled: false,
		slug: 'api-routes',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:user-pen',
		href: '/dashboard/users?label=acc',
		route: 'users',
		name: 'CMS Access',
		description: 'Control user accounts, roles, and CMS permissions',
		disabled: false,
		slug: 'users-access',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:shield-check',
		href: '/dashboard/security',
		route: 'security',
		name: 'Security',
		description: 'Monitor security settings, access logs, and protection rules',
		disabled: true,
		slug: 'security',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:playground',
		href: '/dashboard/sandbox',
		route: 'sandbox',
		name: 'Sandbox',
		description: 'You can do everything here!',
		disabled: false,
		slug: 'sandbox',
		category: 'General'
	},
	{
		icon: 'withicons-soft3d:settings',
		href: '/dashboard/settings',
		route: 'settings',
		name: 'Settings',
		description: 'Configure dashboard preferences, account, and server options',
		disabled: true,
		slug: 'security',
		category: 'General',
		child: [
			{
				icon: 'withicons-soft3d:settings',
				href: '/dashboard/settings',
				route: '/dashboard/settings',
				name: 'General',
				description: 'Core dashboard configuration and default behavior',
				disabled: false,
				slug: 'settings',
				category: 'Settings'
			},
			{
				icon: 'withicons-soft3d:palette',
				href: '/dashboard/settings/appearence',
				route: '/dashboard/settings/appearence',
				name: 'Appearence',
				description: 'Customize theme, colors, and visual interface options',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-soft3d:cookie',
				href: '/dashboard/settings/session',
				route: '/dashboard/settings/session',
				name: 'Current Session',
				description: 'View active login session details and device info',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-soft3d:server',
				href: '/dashboard/settings/server',
				route: '/dashboard/settings/server',
				name: 'Server',
				description: 'Manage server connection settings and runtime status',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-soft3d:user',
				href: '/dashboard/settings/user',
				route: '/dashboard/settings/user',
				name: 'Account',
				description: 'Update profile details, credentials, and account preferences',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			},
			{
				icon: 'withicons-soft3d:landmark',
				href: '/dashboard/settings/info',
				route: '/dashboard/settings/info',
				name: 'About this dashboard',
				description: 'Version details, system information, and documentation links',
				disabled: false,
				slug: 'dashboard-info',
				category: 'Settings'
			}
		]
	}
];
