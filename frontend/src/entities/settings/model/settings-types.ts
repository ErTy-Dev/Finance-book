export interface UserProfile {
	id: string;
	email: string;
	name: string;
	createdAt: string;
}

export interface UserSettings {
	id: string;
	emailNotifications: boolean;
	pushNotifications: boolean;
	language: string;
	theme: string;
}

export interface SettingsData {
	profile: UserProfile;
	settings: UserSettings;
}

export interface UpdateProfileData {
	name: string;
	email: string;
}

export interface UpdateSettingsData {
	emailNotifications?: boolean;
	pushNotifications?: boolean;
	language?: string;
	theme?: string;
}

export interface ChangePasswordData {
	currentPassword: string;
	newPassword: string;
}

export interface SettingsResponse {
	success: boolean;
	data: SettingsData;
}

export interface UpdateProfileResponse {
	success: boolean;
	data: UserProfile;
	message: string;
}

export interface UpdateSettingsResponse {
	success: boolean;
	data: UserSettings;
	message: string;
}

export interface ChangePasswordResponse {
	success: boolean;
	message: string;
}
