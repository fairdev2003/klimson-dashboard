import type { BaseInfo } from '../../routes/dashboard/quizzes/types';

export type Stat = {
	quiz_id: string;
	created_at: string;
	updated_at: string;
	id: string;
};

export type HostMemoryStats = {
	total_bytes: number;
	available_bytes: number;
	used_bytes: number;
	total_formatted: string;
	used_formatted: string;
	used_percent: number;
};

export type KlimsonFetchType = {
	system_os: string;
	hostname: string;
	cpu_model: string;
	go_version: string;
	arch: string;
	num_cpu: number;
	goroutines: number;
	thread_count: number;
	memory_alloc: string;
	memory_total: string;
	memory_sys: string;
	heap_objects: number;
	num_gc: number;
	host_memory: HostMemoryStats;
	load_avg: string;
	uptime: string;
	server_time: string;
	timestamp: string;
};